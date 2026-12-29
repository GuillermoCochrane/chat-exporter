// Transforma contenido específico de ChatGPT (GenUI, DIL, citas privadas)
// en Markdown estándar preservando bloques de código intactos.

// ============================================================
// Helpers compartidos (usados por varias funciones)
// ============================================================

const JSX_ATTRS = `(?:[^>{}"']|"[^"]*"|'[^']*'|\\{[^{}]*(?:\\{[^{}]*\\}[^{}]*)*\\})*`;
const CODE_SEGMENT_REGEX = /(```[\s\S]*?```|(?<!\{)`[^`\n]+`(?!\}))/g;
const ATTR_REGEX = /([a-zA-Z_][\w-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([^}]*)\})/g;

function jsxTagRegex(tagName, bodyPattern = null, flags = "g") {
  if (bodyPattern === null) {
    return new RegExp(`<${tagName}\\b(${JSX_ATTRS})\\/?>`, flags);
  }
  return new RegExp(`<${tagName}\\b(${JSX_ATTRS})>(${bodyPattern})<\\/${tagName}>`, flags);
}

function parseAttributes(rawAttrs = "") {
  const attrs = {};
  for (const match of rawAttrs.matchAll(ATTR_REGEX)) {
    const [, key, dq, sq, expr] = match;
    attrs[key] = dq ?? sq ?? expr ?? "";
  }
  return attrs;
}

function getHostnameLabel(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "fuente";
  }
}

function tryParseJson(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// ============================================================
// Reference index — extrae URLs de metadata (search + genui)
// ============================================================

function indexSearchResults(metadata = {}) {
  const urlInfo = new Map();
  for (const group of metadata.search_result_groups ?? []) {
    for (const entry of group.entries ?? []) {
      if (entry?.url) {
        urlInfo.set(entry.url, {
          url: entry.url,
          title: entry.title ?? null,
          attribution: entry.attribution ?? group.domain ?? getHostnameLabel(entry.url),
        });
      }
    }
  }
  return { urlInfo };
}

function indexGenUiComponents(metadata = {}) {
  const citeUrlsByRef = new Map();
  const linkUrlsByRef = new Map();
  const asyncImageUrls = [];
  const entityUrlsList = [];
  const asyncImageGroups = [];

  const pickAsyncImageUrl = (urls) =>
    urls.find((u) => u.includes("images.openai.com") && u.includes("purpose=inline")) ??
    urls.find((u) => u.includes("images.openai.com")) ??
    urls[0] ??
    null;

  const componentResults = metadata.model_dil_v2?.appData?.opGenui?.componentResults ?? {};

  for (const component of metadata.genui_components ?? []) {
    const urls = (component.safe_urls ?? []).map((item) => item?.url).filter(Boolean);

    if (component.type === "async_image") {
      asyncImageUrls.push(pickAsyncImageUrl(urls));
    }

    if (component.type === "async_image_group") {
      const resId = component.component_resolution_id;
      const entry = resId
        ? Object.entries(componentResults).find(([k]) => k.startsWith(resId))
        : null;
      const images = entry?.[1]?.state?.images ?? [];

      asyncImageGroups.push(
        images.map((img) => ({
          query: img.image_search_query ?? "",
          url: img.thumbnail_url ?? img.content_url ?? img.url ?? null,
        }))
      );
    }

    if (component.type === "entity") {
      entityUrlsList.push(urls[0] ?? null);
    }

    if (component.type === "cite") {
      for (const entity of component.entities ?? []) {
        if (!entity?.ref) continue;
        const existing = citeUrlsByRef.get(entity.ref) ?? [];
        for (const url of urls) {
          if (!existing.includes(url)) existing.push(url);
        }
        citeUrlsByRef.set(entity.ref, existing);
      }
    }

    if (component.type === "link" && urls[0]) {
      for (const entity of component.entities ?? []) {
        if (entity?.ref) linkUrlsByRef.set(entity.ref, urls[0]);
      }
    }
  }

  return { citeUrlsByRef, linkUrlsByRef, asyncImageUrls, entityUrlsList, asyncImageGroups };
}

// Normaliza ref_id a string con formato "turn{turn_index}{ref_type}{ref_index}"
// (consistente con las refs del JSX: turn270385view0, turn825693search6, etc.).
function normalizeRefId(refId) {
  if (typeof refId === "string") return refId;
  if (refId && typeof refId === "object") {
    const { turn_index, ref_type, ref_index } = refId;
    if (turn_index != null && ref_type != null && ref_index != null) {
      return `turn${turn_index}${ref_type}${ref_index}`;
    }
  }
  return null;
}

// Indexa refs desde search_result_groups (ref_id objeto -> URL).
function indexSearchResultRefs(metadata = {}) {
  const searchUrlsByRef = new Map();
  for (const group of metadata.search_result_groups ?? []) {
    for (const entry of group.entries ?? []) {
      const refId = normalizeRefId(entry?.ref_id);
      if (refId && entry?.url && !searchUrlsByRef.has(refId)) {
        searchUrlsByRef.set(refId, entry.url);
      }
    }
  }
  return searchUrlsByRef;
}

// Indexa refs desde model_dil_v2.componentResults (Cite.items[].ref_id y Link.state.refid).
function indexComponentResultsRefs(metadata = {}) {
  const citeRefs = new Map();
  const linkRefs = new Map();
  const results = metadata.model_dil_v2?.appData?.opGenui?.componentResults ?? {};

  for (const result of Object.values(results)) {
    if (result?.componentName === "Cite") {
      for (const item of result.state?.items ?? []) {
        if (item?.ref_id && item?.url) citeRefs.set(item.ref_id, item.url);
      }
    } else if (result?.componentName === "Link") {
      const refId = result.state?.refid;
      const url = result.state?.url;
      if (refId && url) linkRefs.set(refId, url);
    }
  }

  return { citeRefs, linkRefs };
}

function buildReferenceIndex(metadata = {}) {
  const { urlInfo } = indexSearchResults(metadata);

  const citeUrlsByRef = new Map();
  const linkUrlsByRef = new Map();

  // Fuente 1: search_result_groups (URLs sin UTM, mapeo explícito).
  const searchUrlsByRef = indexSearchResultRefs(metadata);
  for (const [refId, url] of searchUrlsByRef) {
    if (!citeUrlsByRef.has(refId)) citeUrlsByRef.set(refId, [url]);
    if (!linkUrlsByRef.has(refId)) linkUrlsByRef.set(refId, url);
  }

  // Fuente 2: componentResults (URLs con UTM, mapeo explícito ref_id → URL).
  const { citeRefs, linkRefs } = indexComponentResultsRefs(metadata);
  for (const [refId, url] of citeRefs) {
    if (!citeUrlsByRef.has(refId)) citeUrlsByRef.set(refId, [url]);
  }
  for (const [refId, url] of linkRefs) {
    if (!linkUrlsByRef.has(refId)) linkUrlsByRef.set(refId, url);
  }

  // Fuente 3: genui_components (fallback; safe_urls compartidos, menos fiable).
  const genUi = indexGenUiComponents(metadata);
  for (const [refId, urls] of genUi.citeUrlsByRef) {
    if (!citeUrlsByRef.has(refId)) citeUrlsByRef.set(refId, urls);
  }
  for (const [refId, url] of genUi.linkUrlsByRef) {
    if (!linkUrlsByRef.has(refId)) linkUrlsByRef.set(refId, url);
  }

  return {
    urlInfo,
    citeUrlsByRef,
    linkUrlsByRef,
    asyncImageUrls: genUi.asyncImageUrls,
    entityUrlsList: genUi.entityUrlsList,
    asyncImageGroups: genUi.asyncImageGroups,
  };
}

// ============================================================
// Sources — extrae lista de fuentes únicas (para uso futuro)
// ============================================================

function extractSourcesFromSearch(metadata = {}) {
  const seen = new Set();
  const sources = [];
  for (const group of metadata.search_result_groups ?? []) {
    for (const entry of group.entries ?? []) {
      const url = entry?.url;
      if (!url || seen.has(url)) continue;
      seen.add(url);
      sources.push({
        url,
        title: entry?.title ?? null,
        label: entry?.attribution ?? group.domain ?? getHostnameLabel(url),
      });
    }
  }
  return sources;
}

function extractSourcesFromGenui(metadata = {}) {
  const seen = new Set();
  const sources = [];
  for (const component of metadata.genui_components ?? []) {
    if (component.type !== "cite" && component.type !== "link") continue;
    for (const item of component.safe_urls ?? []) {
      const url = item?.url;
      if (!url || seen.has(url)) continue;
      seen.add(url);
      sources.push({ url, title: null, label: getHostnameLabel(url) });
    }
  }
  return sources;
}

// Extrae las fuentes únicas referenciadas en los metadatos del mensaje.
export function extractSourcesFromMetadata(metadata = {}) {
  const seen = new Set();
  const merged = [];

  for (const source of [...extractSourcesFromSearch(metadata), ...extractSourcesFromGenui(metadata)]) {
    if (seen.has(source.url)) continue;
    seen.add(source.url);
    merged.push(source);
  }

  return merged;
}

// ============================================================
// DIL directives — expandir {@body}, {#each}, etc.
// ============================================================

const BODY_CONST_REGEX = /^\s*\{@body\s+const\s+([a-zA-Z_]\w*)\s*=\s*(\[[\s\S]*?\])\s*\}\s*$/gm;
const BODY_DIRECTIVE_REGEX = /^\s*\{@[^}\n]+\}\s*$/gm;
const EACH_REGEX = /\{#each\s+(\[[^\]]+\]|[a-zA-Z_]\w*)\s+as\s+([a-zA-Z_]\w*)(?:\s*,\s*[a-zA-Z_]\w*)?\}([\s\S]*?)\{\/each\}/g;
const TEXT_WITH_EXPR_REGEX = /<text\b[^>]*>[^<\n]*\{[^}\n]+\}[^<\n]*<\/text>/g;
const JS_OBJECT_KEY_REGEX = /([{,]\s*)([a-zA-Z_]\w*)\s*:/g;
const EACH_ARRAY_REGEX = /\{#each\s+Array\(\d+\)\s+as\s+[^}]+\}([\s\S]*?)\{\/each\}/g;

function parseSimpleJsObjectsArray(raw) {
  // Convierte objetos simples estilo `{t:"...",d:"..."}` a JSON válido sin usar eval.
  return tryParseJson(raw.replace(JS_OBJECT_KEY_REGEX, '$1"$2":'));
}

function expandDilDirectives(text) {
  const bindings = new Map();

  // Captura declaraciones `{@body const tasks = [...]}` cuando sean arreglos serializables.
  text = text.replace(BODY_CONST_REGEX, (_, name, rawArr) => {
    const parsed = parseSimpleJsObjectsArray(rawArr);
    if (Array.isArray(parsed)) bindings.set(name, parsed);
    return "";
  });

  // Descarta otras directivas `{@body ...}` de estado reactivo.
  text = text.replace(BODY_DIRECTIVE_REGEX, "");

    // Descarta bloques `{#each Array(N)}` (no evaluables, contenido decorativo).
  text = text.replace(EACH_ARRAY_REGEX, "");

  // Expande `{#each fuente as item(, idx)?} ... {/each}`.
  text = text.replace(EACH_REGEX, (_, sourceExpr, itemName, body) => {
    const items = sourceExpr.startsWith("[")
      ? tryParseJson(sourceExpr)
      : bindings.get(sourceExpr) ?? null;

    if (!Array.isArray(items)) return "";

    return items
      .map((item) => {
        let rendered = body;
        if (item !== null && typeof item === "object") {
          for (const [prop, val] of Object.entries(item)) {
            rendered = rendered.replaceAll(`{${itemName}.${prop}}`, String(val ?? ""));
          }
        } else {
          rendered = rendered.replaceAll(`{${itemName}}`, String(item ?? ""));
        }
        return rendered.trim();
      })
      .filter(Boolean)
      .join("\n");
  });

  // Elimina expresiones sueltas de estado UI como `{checked.length} de {tasks.length}`.
  return text.replace(TEXT_WITH_EXPR_REGEX, "");
}

// ============================================================
// Writing block — <WritingBlock recipient=... cc=... subject=...>
// ============================================================

function formatWritingBlock(rawAttrs, innerBody) {
  const attrs = parseAttributes(rawAttrs);
  const headerLines = [];

  if (attrs.recipient) headerLines.push(`**Para:** ${attrs.recipient}`);
  if (attrs.cc) headerLines.push(`**CC:** ${attrs.cc}`);
  if (attrs.subject) headerLines.push(`**Asunto:** ${attrs.subject}`);

  const cleanBody = innerBody.trim();
  const parts = ["---"];

  if (headerLines.length > 0) parts.push(headerLines.join("\n"));
  if (cleanBody) parts.push(cleanBody);
  parts.push("---");

  return `\n${parts.join("\n\n")}\n`;
}

// ============================================================
// GenUI transformers — una función por transformación
// ============================================================

const PUA_MARKER_REGEX = /[ \t]*\ue200[^\ue201]*\ue201/g;
function removePuaMarkers(text) {
  return text.replace(PUA_MARKER_REGEX, "");
}

function removeIconsAndSpacers(text) {
  return text
    .replace(jsxTagRegex("icon"), "")
    .replace(jsxTagRegex("spacer"), "")
    .replace(jsxTagRegex("MemoryCite"), "")
    .replace(jsxTagRegex("FileCite"), "");
}

const OPEN_URL_ATTR_REGEX = /openUrl\(\s*(["'])(.*?)\1\s*\)/;
function transformButtons(text) {
  return text.replace(jsxTagRegex("button", "[\\s\\S]*?"), (_, rawAttrs, inner) => {
    const label = inner.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    const urlMatch = rawAttrs.match(OPEN_URL_ATTR_REGEX);
    if (urlMatch?.[2] && label) return `[${label}](${urlMatch[2]})`;
    return label;
  });
}

function transformLinks(text, refs) {
  const resolveUrl = (attrs) =>
    attrs.url ?? (attrs.ref ? refs.linkUrlsByRef.get(attrs.ref) : null);

  text = text.replace(jsxTagRegex("Link", "[\\s\\S]*?"), (_, rawAttrs, inner) => {
    const attrs = parseAttributes(rawAttrs);
    const label = inner.trim() || attrs.title || "";
    const url = resolveUrl(attrs);
    return url ? `[${label}](${url})` : label;
  });

  return text.replace(jsxTagRegex("Link"), (_, rawAttrs) => {
    const attrs = parseAttributes(rawAttrs);
    const url = resolveUrl(attrs);
    const label = attrs.title || url || "";
    return url ? `[${label}](${url})` : label;
  });
}

function transformAsyncImages(text, refs) {
  return text.replace(jsxTagRegex("AsyncImage"), (_, rawAttrs) => {
    const attrs = parseAttributes(rawAttrs);
    const url = refs.asyncImageUrls[refs.asyncImageCursor++] ?? null;
    if (!url) return "";
    const alt = attrs.query?.trim() || "Imagen";
    return `![${alt}](${url})`;
  });
}

const ASYNC_IMAGE_GROUP_MAX = 3;
function transformAsyncImageGroups(text, refs) {
  return text.replace(jsxTagRegex("AsyncImageGroup"), () => {
    const images = refs.asyncImageGroups?.[refs.asyncImageGroupCursor++] ?? [];
    if (images.length === 0) return "*[Galería de imágenes]*";
    return images
      .slice(0, ASYNC_IMAGE_GROUP_MAX)
      .map(({ query, url }) => (url ? `![${query || "Imagen"}](${url})` : ""))
      .filter(Boolean)
      .join("\n");
  });
}

function transformEntities(text, refs) {
  const resolve = (attrs, inner) => {
    const label = inner?.trim() || attrs.value || attrs.name || attrs.category || "";
    const url = refs.entityUrlsList[refs.entityCursor++] ?? null;
    if (!label && !url) return "";
    return url ? `[${label}](${url})` : label;
  };

  text = text.replace(jsxTagRegex("Entity"), (_, rawAttrs) =>
    resolve(parseAttributes(rawAttrs), null),
  );

  return text.replace(jsxTagRegex("Entity", "[\\s\\S]*?"), (_, rawAttrs, inner) =>
    resolve(parseAttributes(rawAttrs), inner),
  );
}

const CITE_REFS_ATTR_REGEX = /refs\s*=\s*\{(\[[^\]]*\])\}/;
function transformCites(text, refs) {
  return text.replace(new RegExp(`[ \\t]*<Cite\\b(${JSX_ATTRS})\\/?>`, "g"), (_, rawAttrs) => {
    const refsMatch = rawAttrs.match(CITE_REFS_ATTR_REGEX);
    if (!refsMatch) return "";

    const refIds = tryParseJson(refsMatch[1]);
    if (!Array.isArray(refIds)) return "";

    const seenUrls = new Set();
    const links = [];
    for (const refId of refIds) {
      for (const url of refs.citeUrlsByRef.get(refId) ?? []) {
        if (seenUrls.has(url)) continue;
        seenUrls.add(url);
        const info = refs.urlInfo.get(url);
        const label = info?.attribution ?? getHostnameLabel(url);
        links.push(`[${label}](${url})`);
      }
    }
    return links.length > 0 ? ` (${links.join(", ")})` : "";
  });
}

function transformWritingBlocks(text) {
  return text.replace(jsxTagRegex("WritingBlock", "[\\s\\S]*?"), (_, rawAttrs, inner) =>
    formatWritingBlock(rawAttrs, inner),
  );
}

function transformTitles(text) {
  return text.replace(jsxTagRegex("title", "[\\s\\S]*?"), (_, _a, inner) => `\n### ${inner.trim()}\n`);
}

function transformDividers(text) {
  return text.replace(jsxTagRegex("divider"), "\n---\n");
}

function transformBadges(text) {
  return text.replace(jsxTagRegex("badge", "[\\s\\S]*?"), (_, _a, inner) => `\`${inner.trim()}\``);
}

const CHECKED_ATTR_REGEX = /checked\s*=\s*\{?\s*true\s*\}?/;
const INNER_BOX_REMOVE_REGEX = /<\/?(?:box|row|col|text)\b[^>]*>/g;
function transformCheckboxes(text) {
  return text.replace(jsxTagRegex("checkbox", "[\\s\\S]*?"), (_, rawAttrs, inner) => {
    const marker = CHECKED_ATTR_REGEX.test(rawAttrs) ? "[x]" : "[ ]";
    const lines = inner
      .replace(INNER_BOX_REMOVE_REGEX, "")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return "";
    const [first, ...rest] = lines;
    return [`- ${marker} ${first}`, ...rest.map((l) => `  ${l}`)].join("\n");
  });
}

const BLOCKQUOTE_REGEX = /<blockquote>([\s\S]*?)<\/blockquote>/g;
function transformBlockquotes(text) {
  return text.replace(BLOCKQUOTE_REGEX, (_, inner) =>
    inner
      .split("\n")
      .map((l) => l.trim())
      .map((l) => (l ? `> ${l}` : ">"))
      .join("\n"),
  );
}

function transformListItems(text) {
  return text.replace(jsxTagRegex("list-item", "[\\s\\S]*?"), (_, _a, inner) => {
    const lines = inner.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return "";
    const [first, ...rest] = lines;
    return [`- ${first}`, ...rest.map((l) => `  ${l}`)].join("\n");
  });
}

const WRAPPER_TAG_PATTERN = `</?(?:box|row|col|grid|grid-item|list|text|caption)\\b${JSX_ATTRS}\\/?>`;
const WRAPPER_TAG_REGEX = new RegExp(WRAPPER_TAG_PATTERN, "g");
const WRAPPER_TAG_DETECT_REGEX = /<\/?(?:box|row|col|grid|grid-item|list|text|caption)\b/;
const LIST_LINE_REGEX = /^\s*[-*] /;
const ORDERED_LIST_LINE_REGEX = /^\s*\d+\. /;
const FOUR_SPACES_REGEX = /^[ \t]{4,}/;
const LEADING_WS_REGEX = /^[ \t]+/;

function stripWrapperTags(text) {
  const hasWrappers = WRAPPER_TAG_DETECT_REGEX.test(text);
  let out = text.replace(WRAPPER_TAG_REGEX, "");

  if (hasWrappers) {
    out = out
      .split("\n")
      .map((line) => {
        if (LIST_LINE_REGEX.test(line) || ORDERED_LIST_LINE_REGEX.test(line)) {
          return line.replace(FOUR_SPACES_REGEX, "  ");
        }
        return line.replace(LEADING_WS_REGEX, "");
      })
      .join("\n");
  }

  return out;
}

// ============================================================
// Pipeline de transformaciones
// ============================================================

const GENUI_TRANSFORMERS = [
  removePuaMarkers,
  expandDilDirectives,
  removeIconsAndSpacers,
  transformButtons,
  transformLinks,
  transformAsyncImages,
  transformAsyncImageGroups,
  transformEntities,
  transformCites,
  transformWritingBlocks,
  transformTitles,
  transformDividers,
  transformBadges,
  transformCheckboxes,
  transformBlockquotes,
  transformListItems,
  stripWrapperTags,
];

function transformGenUiSegment(segment, refs) {
  let out = segment;
  for (const transform of GENUI_TRANSFORMERS) {
    out = transform(out, refs);
  }
  return out;
}

// ============================================================
// Punto de entrada
// ============================================================

export function sanitizeChatGptContent(text = "", metadata = {}) {
  if (!text) return "";

  const refs = buildReferenceIndex(metadata);
  // Cursores compartidos entre segmentos (persisten si code blocks dividen el texto).
  refs.asyncImageCursor = 0;
  refs.entityCursor = 0;
  refs.asyncImageGroupCursor = 0;

  const segments = text.split(CODE_SEGMENT_REGEX);
  const transformed = segments
    .map((segment, index) => (index % 2 === 1 ? segment : transformGenUiSegment(segment, refs)))
    .join("");

  return transformed.replace(/\n{3,}/g, "\n\n").trim();
}