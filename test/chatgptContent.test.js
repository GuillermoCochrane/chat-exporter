import assert from "node:assert/strict";

import { sanitizeChatGptContent } from "../src/core/sanitizers/chatgptContent.js";

// 1. GenUI básico: botones, títulos, divisores, badges e íconos
const buttonText = `<box border><title size="lg">Acceso</title><divider/><button block onClick={() => GenUI.openUrl("https://ejemplo.test/acceso")}>Abrir portal <icon name="external-link"/></button><badge color="success">OK</badge></box>`;
const cleanedButton = sanitizeChatGptContent(buttonText);

assert.match(cleanedButton, /### Acceso/);
assert.match(cleanedButton, /---/);
assert.match(cleanedButton, /\[Abrir portal\]\(https:\/\/ejemplo\.test\/acceso\)/);
assert.match(cleanedButton, /`OK`/);
assert.doesNotMatch(cleanedButton, /<box|<button|<icon|<title|<divider|<badge/);

// 2. AsyncImage y Cite resueltos desde metadata.genui_components
const richText = `<AsyncImage query="Logo nube" aspectRatio="1:1"/>\nTexto con cita. <Cite refs={["turn1search0"]}/> <MemoryCite /> <FileCite ref_id="f1"/>`;
const richMetadata = {
  genui_components: [
    {
      type: "async_image",
      safe_urls: [{ url: "https://images.openai.com/static-rsc-4/demo?purpose=inline" }],
    },
    {
      type: "cite",
      entities: [{ ref: "turn1search0" }],
      safe_urls: [{ url: "https://www.unc.edu.ar/demo" }],
    },
  ],
  search_result_groups: [
    {
      domain: "unc.edu.ar",
      entries: [{ url: "https://www.unc.edu.ar/demo", attribution: "unc.edu.ar", title: "Demo UNC" }],
    },
  ],
};

const cleanedRich = sanitizeChatGptContent(richText, richMetadata);
assert.match(cleanedRich, /!\[Logo nube\]\(https:\/\/images\.openai\.com\/static-rsc-4\/demo\?purpose=inline\)/);
assert.match(cleanedRich, /\(\[unc\.edu\.ar\]\(https:\/\/www\.unc\.edu\.ar\/demo\)\)/);
assert.doesNotMatch(cleanedRich, /<AsyncImage|<Cite|<MemoryCite|<FileCite/);

// 3. WritingBlock de correo
const emailBlock = `<WritingBlock id="1" variant="email" recipient="a@test.com" cc="b@test.com" subject="Hola">Cuerpo del mail</WritingBlock>`;
const cleanedEmail = sanitizeChatGptContent(emailBlock);
assert.match(cleanedEmail, /\*\*Para:\*\* a@test\.com/);
assert.match(cleanedEmail, /\*\*CC:\*\* b@test\.com/);
assert.match(cleanedEmail, /\*\*Asunto:\*\* Hola/);
assert.match(cleanedEmail, /Cuerpo del mail/);

// 4. Directivas DIL {#each} y preservación de bloques de código
const dilAndCode = `{#each ["JS","Node"] as tag}<badge>{tag}</badge>{/each}\n\n\`\`\`jsx\n<box><button>Literal</button></box>\n\`\`\`\n\nCita vieja \ue200cite\ue202turn0search1\ue201.`;
const cleanedDilAndCode = sanitizeChatGptContent(dilAndCode);
assert.match(cleanedDilAndCode, /`JS`\n`Node`/);
assert.match(cleanedDilAndCode, /<box><button>Literal<\/button><\/box>/);
assert.doesNotMatch(cleanedDilAndCode, /\ue200/);

// ============================================================
// FIX 1: <Entity>
// ============================================================

// 5. Entity con URL resuelta desde metadata
const entityText = `Ver <Entity value="Revolut" category="company"/> en la nota.`;
const entityMetadata = {
  genui_components: [
    {
      type: "entity",
      safe_urls: [{ url: "https://revolut.com/" }],
      entities: [{ entity_type: "company", ref: "turn1entity0" }],
    },
  ],
};
const cleanedEntity = sanitizeChatGptContent(entityText, entityMetadata);
assert.match(cleanedEntity, /\[Revolut\]\(https:\/\/revolut\.com\/\)/);
assert.doesNotMatch(cleanedEntity, /<Entity/);

// 6. Entity sin URL en metadata → fallback a label plano
const entityNoUrl = `Ver <Entity value="Revolut" category="company"/> en la nota.`;
const cleanedEntityNoUrl = sanitizeChatGptContent(entityNoUrl, { genui_components: [] });
assert.match(cleanedEntityNoUrl, /Ver Revolut en la nota\./);
assert.doesNotMatch(cleanedEntityNoUrl, /<Entity/);
assert.doesNotMatch(cleanedEntityNoUrl, /\[Revolut\]/);

// 7. Múltiples Entity en el mismo mensaje → cada uno con su URL en orden
const multiEntity = `<Entity value="Uno" category="x"/> y <Entity value="Dos" category="x"/>`;
const multiEntityMetadata = {
  genui_components: [
    { type: "entity", safe_urls: [{ url: "https://uno.test/" }], entities: [] },
    { type: "entity", safe_urls: [{ url: "https://dos.test/" }], entities: [] },
  ],
};
const cleanedMultiEntity = sanitizeChatGptContent(multiEntity, multiEntityMetadata);
assert.match(cleanedMultiEntity, /\[Uno\]\(https:\/\/uno\.test\/\)/);
assert.match(cleanedMultiEntity, /\[Dos\]\(https:\/\/dos\.test\/\)/);
assert.doesNotMatch(cleanedMultiEntity, /<Entity/);

// ============================================================
// FIX 2: <AsyncImageGroup>
// ============================================================

// 8. AsyncImageGroup se resuelve desde componentResults con alt desde query
const groupText = `Galería: <AsyncImageGroup query={["auto","moto","camion"]} aspectRatio="5:4" layout="bento"/>`;
const groupMetadata = {
  genui_components: [
    {
      type: "async_image_group",
      component_resolution_id: "c8e367b0-97a6-51dd-a826-8a6881acf55d",
      safe_urls: [{ url: "https://example.com/page" }],
    },
  ],
  model_dil_v2: {
    appData: {
      opGenui: {
        componentResults: {
          "c8e367b0-97a6-51dd-a826-8a6881acf55d": {
            componentName: "AsyncImageGroup",
            state: {
              images: [
                { image_search_query: "auto", thumbnail_url: "https://images.openai.com/1", content_url: "https://images.openai.com/1-full", url: "https://example.com/a" },
                { image_search_query: "moto", thumbnail_url: "https://images.openai.com/2", content_url: "https://images.openai.com/2-full", url: "https://example.com/b" },
                { image_search_query: "camion", thumbnail_url: "https://images.openai.com/3", content_url: "https://images.openai.com/3-full", url: "https://example.com/c" },
                { image_search_query: "auto", thumbnail_url: "https://images.openai.com/4", content_url: "https://images.openai.com/4-full", url: "https://example.com/d" },
                { image_search_query: "moto", thumbnail_url: "https://images.openai.com/5", content_url: "https://images.openai.com/5-full", url: "https://example.com/e" },
                { image_search_query: "camion", thumbnail_url: "https://images.openai.com/6", content_url: "https://images.openai.com/6-full", url: "https://example.com/f" },
              ],
            },
          },
        },
      },
    },
  },
};
const cleanedGroup = sanitizeChatGptContent(groupText, groupMetadata);
assert.match(cleanedGroup, /!\[auto\]\(https:\/\/images\.openai\.com\/1\)/);
assert.match(cleanedGroup, /!\[moto\]\(https:\/\/images\.openai\.com\/2\)/);
assert.match(cleanedGroup, /!\[camion\]\(https:\/\/images\.openai\.com\/3\)/);
assert.doesNotMatch(cleanedGroup, /images\.openai\.com\/4/);
assert.doesNotMatch(cleanedGroup, /<AsyncImageGroup/);
assert.doesNotMatch(cleanedGroup, /example\.com/);

// 9. AsyncImageGroup sin componentResults → fallback
const groupEmpty = `Galería: <AsyncImageGroup query={["a"]}/>`;
const cleanedGroupEmpty = sanitizeChatGptContent(groupEmpty, { genui_components: [] });
assert.match(cleanedGroupEmpty, /\*\[Galería de imágenes\]\*/);
assert.doesNotMatch(cleanedGroupEmpty, /<AsyncImageGroup/);

// ============================================================
// FIX 3: cursores de AsyncImage persisten entre segmentos
// ============================================================

// 10. AsyncImage en segmentos distintos (divididos por code blocks) no colisionan
const segmentedText = `Antes \`\`\`code\`\`\` <AsyncImage query="A"/> medio \`\`\`more\`\`\` <AsyncImage query="B"/>`;
const segmentedMetadata = {
  genui_components: [
    { type: "async_image", safe_urls: [{ url: "https://images.openai.com/A" }] },
    { type: "async_image", safe_urls: [{ url: "https://images.openai.com/B" }] },
  ],
};
const cleanedSegmented = sanitizeChatGptContent(segmentedText, segmentedMetadata);
assert.match(cleanedSegmented, /!\[A\]\(https:\/\/images\.openai\.com\/A\)/);
assert.match(cleanedSegmented, /!\[B\]\(https:\/\/images\.openai\.com\/B\)/);

// ============================================================
// Regresión: sin JSX crudo en output final con casos combinados
// ============================================================

// 11. Mensaje mixto con todos los tipos de marcadores
const mixedText = `Intro <Entity value="X"/> y <Cite refs={["turn1search0"]}/>. <AsyncImageGroup query={["a"]}/> y <AsyncImage query="Y"/>.`;
const mixedMetadata = {
  genui_components: [
    { type: "entity", safe_urls: [{ url: "https://x.test/" }], entities: [] },
    { type: "cite", entities: [{ ref: "turn1search0" }], safe_urls: [{ url: "https://cite.test/" }] },
    { type: "async_image_group", component_resolution_id: "g-1", safe_urls: [{ url: "https://images.openai.com/g1" }] },
    { type: "async_image", safe_urls: [{ url: "https://images.openai.com/solo" }] },
  ],
  model_dil_v2: {
    appData: {
      opGenui: {
        componentResults: {
          "g-1": {
            componentName: "AsyncImageGroup",
            state: {
              images: [
                { image_search_query: "g1-query", thumbnail_url: "https://images.openai.com/g1", content_url: "https://images.openai.com/g1-full", url: "https://example.com/g1" },
              ],
            },
          },
        },
      },
    },
  },
  search_result_groups: [
    { domain: "cite.test", entries: [{ url: "https://cite.test/", attribution: "cite.test" }] },
  ],
};
const cleanedMixed = sanitizeChatGptContent(mixedText, mixedMetadata);
assert.doesNotMatch(cleanedMixed, /<Entity|<Cite|<AsyncImage/);
assert.match(cleanedMixed, /\[X\]\(https:\/\/x\.test\/\)/);
assert.match(cleanedMixed, /\[cite\.test\]\(https:\/\/cite\.test\/\)/);
assert.match(cleanedMixed, /!\[g1-query\]\(https:\/\/images\.openai\.com\/g1\)/);
assert.match(cleanedMixed, /!\[Y\]\(https:\/\/images\.openai\.com\/solo\)/);

// ============================================================
// FIX: Cite view y Link desde search_result_groups y componentResults
// ============================================================

// 12. Cite con ref_id "view" (turnXXXviewY) resuelto desde search_result_groups
{
  const citeViewText = `Texto con cita. <Cite refs={["turn270385view0"]}/>`;
  const citeViewMetadata = {
    search_result_groups: [
      {
        domain: "community.openai.com",
        entries: [
          {
            url: "https://community.openai.com/t/why-is-chatgpt-showing-chat-memory-full/1403842",
            attribution: "community.openai.com",
            title: "Hilo",
            ref_id: { turn_index: 270385, ref_type: "view", ref_index: 0 },
          },
        ],
      },
    ],
  };
  const cleaned = sanitizeChatGptContent(citeViewText, citeViewMetadata);
  assert.match(
    cleaned,
    /\[community\.openai\.com\]\(https:\/\/community\.openai\.com\/t\/why-is-chatgpt-showing-chat-memory-full\/1403842\)/,
  );
  assert.doesNotMatch(cleaned, /<Cite/);
}

// 13. Link con ref_id "view" resuelto desde search_result_groups
{
  const linkViewText = `Ver <Link ref="turn270385view0" title="Hilo original"/> acá.`;
  const linkViewMetadata = {
    search_result_groups: [
      {
        domain: "community.openai.com",
        entries: [
          {
            url: "https://community.openai.com/t/why-is-chatgpt-showing-chat-memory-full/1403842",
            attribution: "community.openai.com",
            ref_id: { turn_index: 270385, ref_type: "view", ref_index: 0 },
          },
        ],
      },
    ],
  };
  const cleaned = sanitizeChatGptContent(linkViewText, linkViewMetadata);
  assert.match(
    cleaned,
    /\[Hilo original\]\(https:\/\/community\.openai\.com\/t\/why-is-chatgpt-showing-chat-memory-full\/1403842\)/,
  );
  assert.doesNotMatch(cleaned, /<Link/);
}

// 14. Cite desde componentResults (cuando search_result_groups no lo tiene)
{
  const citeCrText = `Cita. <Cite refs={["turn999search1"]}/>`;
  const citeCrMetadata = {
    model_dil_v2: {
      appData: {
        opGenui: {
          componentResults: {
            "res-1": {
              componentName: "Cite",
              state: {
                items: [
                  { ref_id: "turn999search1", url: "https://example.com/fuente" },
                ],
              },
            },
          },
        },
      },
    },
  };
  const cleaned = sanitizeChatGptContent(citeCrText, citeCrMetadata);
  assert.match(cleaned, /\[example\.com\]\(https:\/\/example\.com\/fuente\)/);
}

// 15. Link desde componentResults
{
  const linkCrText = `Ver <Link ref="turn999view0" title="Fuente"/> acá.`;
  const linkCrMetadata = {
    model_dil_v2: {
      appData: {
        opGenui: {
          componentResults: {
            "res-2": {
              componentName: "Link",
              state: {
                refid: "turn999view0",
                url: "https://example.com/link",
              },
            },
          },
        },
      },
    },
  };
  const cleaned = sanitizeChatGptContent(linkCrText, linkCrMetadata);
  assert.match(cleaned, /\[Fuente\]\(https:\/\/example\.com\/link\)/);
}

// 16. Regresión: Cite view sin URL en ningún lado → fallback sin crashear
{
  const citeNoUrlText = `Cita sin URL. <Cite refs={["turn000view0"]}/>`;
  const cleaned = sanitizeChatGptContent(citeNoUrlText, {});
  assert.doesNotMatch(cleaned, /<Cite/);
  assert.match(cleaned, /Cita sin URL\./);
}

// 17. Cite view con 2 entries (sin/con UTM) → 1 link (sin duplicado)
{
  const citeDupText = `<Cite refs={["turn111view0"]}/>`;
  const citeDupMetadata = {
    search_result_groups: [
      {
        domain: "example.com",
        entries: [
          {
            url: "https://example.com/a",
            attribution: "example.com",
            ref_id: { turn_index: 111, ref_type: "view", ref_index: 0 },
          },
          {
            url: "https://example.com/a?utm_source=chatgpt.com",
            attribution: "example.com",
            ref_id: { turn_index: 111, ref_type: "view", ref_index: 0 },
          },
        ],
      },
    ],
  };
  const cleaned = sanitizeChatGptContent(citeDupText, citeDupMetadata);
  const links = cleaned.match(/https:\/\/example\.com\/a[^\s)]*/g) ?? [];
  assert.equal(links.length, 1, `Esperado 1 link, obtenidos ${links.length}: ${links.join(", ")}`);
  assert.equal(links[0], "https://example.com/a");
}

// 18. {#each Array(N)} se descarta (no evaluable, decorativo)
{
  const arrayText = `Intro {#each Array(6) as _,i}<box><text>{i+1}</text></box>{/each} fin.`;
  const cleaned = sanitizeChatGptContent(arrayText);
  assert.doesNotMatch(cleaned, /#each|Array\(6\)|{i\+1}|<\/?box|<text/);
  assert.match(cleaned, /Intro/);
  assert.match(cleaned, /fin\./);
}

// 19. Regresión: {#each [json]} sigue funcionando
{
  const jsonText = `{#each ["A","B"] as x}<badge>{x}</badge>{/each}`;
  const cleaned = sanitizeChatGptContent(jsonText);
  assert.match(cleaned, /`A`/);
  assert.match(cleaned, /`B`/);
  assert.doesNotMatch(cleaned, /#each/);
}

console.log("✔ chatgptContent.test.js OK");