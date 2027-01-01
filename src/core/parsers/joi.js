// Extrae los mensajes de una conversación de Joi.
//
// Forma esperada:
//   [{ url, capturedAt, data: { messages: [...], bots: {...}, users: {...} } }]
//
// Traduce cada mensaje al modelo interno que consume el resto del pipeline
// (filter → normalizer → markdown), sin que esos módulos conozcan Joi.
export function extractMessages(conversation) {
  const pages = Array.isArray(conversation) ? conversation : [];

  const messages = [];

  for (const page of pages) {
    const pageMessages = page.data?.messages ?? [];
    const bots = page.data?.bots ?? {};

    for (const message of pageMessages) {
      const type = message.type ?? "text";

      // Si el senderId está en el diccionario de bots, es el asistente.
      // En cualquier otro caso, es el usuario.
      const isBot = Object.prototype.hasOwnProperty.call(bots, message.senderId);

      // createdAt viene en ISO 8601 (con nanosegundos).
      // Date.parse los trunca; se pasa a segundos Unix para el formatter.
      const parsedMs = message.createdAt ? Date.parse(message.createdAt) : NaN;
      const createTime = Number.isFinite(parsedMs)
        ? Math.floor(parsedMs / 1000)
        : null;

      messages.push({
        id: message.id,
        parent: null,
        children: [],

        role: isBot ? "assistant" : "user",

        createTime,
        updateTime: null,
        status: message.status ?? null,

        // El pipeline espera rawContent.content_type y rawContent.parts.
        // El filter descarta todo lo que no sea "text", por eso las imágenes
        // quedan con parts vacío (no llegan al markdown).
        rawContent: {
          content_type: type,
          parts: type === "text" && message.text ? [message.text] : [],
        },

        metadata: {},
      });
    }
  }

  return messages;
}