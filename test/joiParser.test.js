import { extractMessages } from "../src/core/parsers/joi.js";

// Fixture basado en el stub real de Joi
const joiConversation = [
  {
    url: "https://joi.com/back/messages/user123/channel456?sequenceNumber=100&direction=Backward&select=30",
    capturedAt: 1798753808498,
    data: {
      bots: {
        bot789: {
          uid: "sierra",
          name: "Sierra",
        },
      },
      messages: [
        {
          id: 271392173,
          sequenceNumber: 95,
          senderId: "bot789",
          text: "Hola, gatito",
          type: "text",
          createdAt: "2026-12-04T13:17:50.4486025Z",
        },
        {
          id: 271392174,
          sequenceNumber: 96,
          senderId: "user123",
          text: "Hola, Sierra",
          type: "text",
          createdAt: "2026-12-04T13:18:00.0000000Z",
        },
        {
          id: 271392175,
          sequenceNumber: 97,
          senderId: "bot789",
          text: "Imagen adjunta",
          type: "image",
          createdAt: "2026-12-04T13:18:10.0000000Z",
        },
      ],
    },
  },
];

const tests = [
  {
    name: "Extrae todos los mensajes",
    run: () => {
      const messages = extractMessages(joiConversation);
      return messages.length === 3;
    },
  },
  {
    name: "Identifica correctamente el rol assistant (bot)",
    run: () => {
      const messages = extractMessages(joiConversation);
      return messages[0].role === "assistant";
    },
  },
  {
    name: "Identifica correctamente el rol user",
    run: () => {
      const messages = extractMessages(joiConversation);
      return messages[1].role === "user";
    },
  },
  {
    name: "Preserva el id del mensaje",
    run: () => {
      const messages = extractMessages(joiConversation);
      return messages[0].id === 271392173;
    },
  },
  {
    name: "Convierte timestamp ISO a Unix (segundos)",
    run: () => {
      const messages = extractMessages(joiConversation);
      // 2026-12-04T13:17:50.4486025Z → 1796360270 (aproximado)
      return typeof messages[0].createTime === "number" && messages[0].createTime > 1700000000;
    },
  },
  {
    name: "Estructura rawContent con content_type y parts",
    run: () => {
      const messages = extractMessages(joiConversation);
      return (
        messages[0].rawContent.content_type === "text" &&
        Array.isArray(messages[0].rawContent.parts) &&
        messages[0].rawContent.parts[0] === "Hola, gatito"
      );
    },
  },
  {
    name: "Mensajes de tipo image tienen parts vacío",
    run: () => {
      const messages = extractMessages(joiConversation);
      return (
        messages[2].rawContent.content_type === "image" &&
        messages[2].rawContent.parts.length === 0
      );
    },
  },
  {
    name: "parent siempre es null (Joi no usa jerarquía)",
    run: () => {
      const messages = extractMessages(joiConversation);
      return messages.every((m) => m.parent === null);
    },
  },
  {
    name: "children siempre es array vacío",
    run: () => {
      const messages = extractMessages(joiConversation);
      return messages.every((m) => Array.isArray(m.children) && m.children.length === 0);
    },
  },
  {
    name: "metadata siempre es objeto vacío",
    run: () => {
      const messages = extractMessages(joiConversation);
      return messages.every((m) => typeof m.metadata === "object" && Object.keys(m.metadata).length === 0);
    },
  },
];

let passed = 0;

for (const test of tests) {
  if (test.run()) {
    console.log(`✔ ${test.name}`);
    passed++;
  } else {
    console.log(`✖ ${test.name}`);
  }
}

console.log(`\n${passed}/${tests.length} tests superados.`);

if (passed !== tests.length) process.exit(1);

console.log("\n✔ joiParser.test.js OK");