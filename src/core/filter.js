// Roles que representan mensajes visibles de la conversación.
const VALID_ROLES = new Set(["user", "assistant"]);

// Tipos de contenido conversacional admitidos.
const VALID_CONTENT_TYPES = new Set(["text", "multimodal_text"]);

function isVisibleRecipient(recipient) {
  return recipient == null || recipient === "all";
}

function hasRenderableContent(rawContent) {
  if (!rawContent || !VALID_CONTENT_TYPES.has(rawContent.content_type)) {
    return false;
  }

  const { parts } = rawContent;
  if (!Array.isArray(parts)) {
    return true;
  }

  return parts.some(
    (part) =>
      (typeof part === "string" && part.trim() !== "") ||
      (part !== null && typeof part === "object"),
  );
}

// Filtra los mensajes conversacionales.
//
// - Conserva únicamente mensajes visibles con rol user o assistant
//   y contenido de tipo text o multimodal_text con contenido útil.
// - Descarta turnos ocultos o dirigidos a herramientas internas.
// - Si se especifica targetRole ("user" o "assistant"),
//   se descartan los mensajes del otro rol.
//
// Devuelve un nuevo array con los mensajes que cumplen las condiciones.
export function filterConversationMessages(messages, targetRole = "all") {
  const filtered = messages.filter(
    ({ role, recipient, isHidden, rawContent }) =>
      VALID_ROLES.has(role) &&
      !isHidden &&
      isVisibleRecipient(recipient) &&
      hasRenderableContent(rawContent),
  );

  if (targetRole === "all") return filtered;

  return filtered.filter(({ role }) => role === targetRole);
}