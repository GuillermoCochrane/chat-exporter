export function extractMessages(conversation) {
  const pages = Array.isArray(conversation) ? conversation : [];

  const messages = [];
  const seenIds = new Set();

  for (const page of pages) {
    const pageMessages = Array.isArray(page?.data?.messages)
      ? page.data.messages
      : [];

    for (const message of pageMessages) {
      const id = message.id;

      if (id != null) {
        if (seenIds.has(id)) continue;
        seenIds.add(id);
      }

      messages.push({
        id,
        parent: message.metadata?.parent_id ?? null,
        children: [],

        role: message.author?.role ?? null,
        recipient: message.recipient ?? null,
        isHidden: message.metadata?.is_visually_hidden_from_conversation === true,

        createTime: message.create_time ?? null,
        updateTime: message.update_time ?? null,
        status: message.status ?? null,

        rawContent: message.content ?? null,

        metadata: message.metadata ?? {},
      });
    }
  }

  return messages;
}