import { selectParser } from "../src/core/parsers/index.js";

// Datos de prueba inline para evitar dependencias de fixtures
const chatgptConversation = [
  {
    data: {
      messages: [
        {
          id: "msg1",
          author: { role: "user" },
          content: { content_type: "text", parts: ["Hola"] },
        },
      ],
    },
  },
];

const joiConversation = [
  {
    data: {
      bots: { bot123: { name: "Sierra" } },
      messages: [
        {
          id: 12345,
          senderId: "bot123",
          text: "Hola",
          type: "text",
        },
      ],
    },
  },
];

const emptyConversation = [];

const tests = [
  {
    name: "Detecta ChatGPT por estructura (author + content)",
    run: () => {
      const parser = selectParser(chatgptConversation);
      const messages = parser(chatgptConversation);
      return messages.length === 1 && messages[0].role === "user";
    },
  },
  {
    name: "Detecta Joi por estructura (bots + senderId)",
    run: () => {
      const parser = selectParser(joiConversation);
      const messages = parser(joiConversation);
      return messages.length === 1 && messages[0].role === "assistant";
    },
  },
  {
    name: "Conversación vacía usa ChatGPT por defecto",
    run: () => {
      const parser = selectParser(emptyConversation);
      const messages = parser(emptyConversation);
      return Array.isArray(messages) && messages.length === 0;
    },
  },
  {
    name: "Override --provider chatgpt fuerza parser ChatGPT",
    run: () => {
      const parser = selectParser(joiConversation, "chatgpt");
      const messages = parser(joiConversation);
      // El parser de ChatGPT no reconoce la estructura de Joi, devuelve array vacío o con roles null
      return Array.isArray(messages);
    },
  },
  {
    name: "Override --provider joi fuerza parser Joi",
    run: () => {
      const parser = selectParser(chatgptConversation, "joi");
      const messages = parser(chatgptConversation);
      return Array.isArray(messages);
    },
  },
  {
    name: "Proveedor no soportado lanza error",
    run: () => {
      try {
        selectParser(chatgptConversation, "deepseek");
        return false; // No debería llegar acá
      } catch (error) {
        return error.message.includes("Proveedor no soportado");
      }
    },
  },
  {
    name: "Formato no reconocido lanza error",
    run: () => {
      const unknownFormat = [{ data: { messages: [{ id: 1, unknown: true }] } }];
      try {
        selectParser(unknownFormat);
        return false;
      } catch (error) {
        return error.message.includes("Formato de conversación no reconocido");
      }
    },
  },
  {
    name: "onWarning se invoca cuando hay mismatch",
    run: () => {
      let warningCalled = false;
      const onWarning = (msg) => {
        warningCalled = true;
      };
      selectParser(joiConversation, "chatgpt", onWarning);
      return warningCalled;
    },
  },
  {
    name: "onWarning no se invoca cuando no hay mismatch",
    run: () => {
      let warningCalled = false;
      const onWarning = (msg) => {
        warningCalled = true;
      };
      selectParser(chatgptConversation, "chatgpt", onWarning);
      return !warningCalled;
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

console.log("\n✔ parserSelector.test.js OK");