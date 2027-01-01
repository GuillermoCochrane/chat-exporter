import { extractMessages as parseChatGpt } from "./chatgpt.js";
import { extractMessages as parseJoi } from "./joi.js";

// Registro declarativo de proveedores.
// matches recibe la primera página con mensajes y su primer mensaje.
const REGISTRY = [
  {
    provider: "chatgpt",
    parse: parseChatGpt,
    matches: (page, msg) => Boolean(msg?.author && msg?.content),
  },
  {
    provider: "joi",
    parse: parseJoi,
    matches: (page, msg) => Boolean(page?.data?.bots && msg?.senderId),
  },
];

export const SUPPORTED_PROVIDERS = REGISTRY.map((entry) => entry.provider);

// Selecciona el parser por proveedor explícito o por estructura del JSON.
export function selectParser(conversation, provider = null, onWarning = null) {
  const pages = Array.isArray(conversation) ? conversation : [];
  const page = pages.find((p) => p?.data?.messages?.length);
  const msg = page?.data?.messages?.[0];

  if (provider) {
    const entry = REGISTRY.find((e) => e.provider === provider);
    if (!entry) throw new Error(`Proveedor no soportado: ${provider}`);

    // El override manda, pero se avisa si la estructura no coincide.
    if (msg && !entry.matches(page, msg)) {
      const detected = REGISTRY.find((e) => e.matches(page, msg));
      onWarning?.(
        detected
          ? `El proveedor forzado (${provider}) no coincide con la estructura; parece ${detected.provider}.`
          : `La estructura no coincide con el proveedor forzado (${provider}).`,
      );
    }
    return entry.parse;
  }

  // Conversación vacía: comportamiento previo (parser por defecto).
  if (!msg) return parseChatGpt;

  const entry = REGISTRY.find((e) => e.matches(page, msg));
  if (!entry) throw new Error("Formato de conversación no reconocido");
  return entry.parse;
}