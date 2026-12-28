import {
  extractSourcesFromMetadata,
  sanitizeChatGptContent,
} from "./sanitizers/chatgptContent.js";

function extractRawText(parts) {
  if (!Array.isArray(parts)) return "";

  return parts.filter((part) => typeof part === "string").join("\n");
}

function extractAttachments(parts) {
  if (!Array.isArray(parts)) return [];

  return parts
    .filter((part) => part !== null && typeof part === "object")
    .map((part) => ({
      type: part.content_type ?? "attachment",
      pointer: part.asset_pointer ?? null,
      width: part.width ?? null,
      height: part.height ?? null,
      sizeBytes: part.size_bytes ?? null,
    }));
}

// Transforma los mensajes filtrados al modelo interno del proyecto.
// Elimina la dependencia del formato original de ChatGPT.
export function normalizeMessages(messages) {
  return messages.map((message) => {
    const parts = message.rawContent?.parts;
    const rawText = extractRawText(parts);

    return {
      id: message.id,
      parent: message.parent,
      children: message.children,

      role: message.role,

      text: sanitizeChatGptContent(rawText, message.metadata),
      attachments: extractAttachments(parts),
      sources: extractSourcesFromMetadata(message.metadata),

      timestamp: message.createTime,
    };
  });
}
