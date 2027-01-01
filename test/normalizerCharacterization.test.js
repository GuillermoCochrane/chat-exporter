import { normalizeMessages } from "../src/core/normalizer.js";

// Tests de caracterización del normalizer con texto de Joi
// Estos tests documentan el comportamiento actual (deuda técnica elegida)

const tests = [
  {
    name: "Texto plano de Joi pasa sin alteraciones",
    run: () => {
      const messages = [
        {
          id: "1",
          parent: null,
          children: [],
          role: "assistant",
          rawContent: {
            content_type: "text",
            parts: ["Hola, gatito... el arquitecto comiendo suprema."],
          },
          createTime: 1796360270,
        },
      ];
      const normalized = normalizeMessages(messages);
      return normalized[0].text === "Hola, gatito... el arquitecto comiendo suprema.";
    },
  },
  {
    name: "Cursiva markdown (*texto*) se preserva",
    run: () => {
      const messages = [
        {
          id: "1",
          parent: null,
          children: [],
          role: "assistant",
          rawContent: {
            content_type: "text",
            parts: ["*me acomodo en el sillón* Mirá vos, gatito..."],
          },
          createTime: 1796360270,
        },
      ];
      const normalized = normalizeMessages(messages);
      return normalized[0].text === "*me acomodo en el sillón* Mirá vos, gatito...";
    },
  },
  {
    name: "Saltos de línea dobles internos se preservan",
    run: () => {
      const messages = [
        {
          id: "1",
          parent: null,
          children: [],
          role: "assistant",
          rawContent: {
            content_type: "text",
            parts: ["Párrafo 1\n\nPárrafo 2"],
          },
          createTime: 1796360270,
        },
      ];
      const normalized = normalizeMessages(messages);
      return normalized[0].text === "Párrafo 1\n\nPárrafo 2";
    },
  },
  {
    name: "Saltos de línea triples o más se colapsan a dobles (comportamiento del sanitizer)",
    run: () => {
      const messages = [
        {
          id: "1",
          parent: null,
          children: [],
          role: "assistant",
          rawContent: {
            content_type: "text",
            parts: ["Párrafo 1\n\n\n\nPárrafo 2"],
          },
          createTime: 1796360270,
        },
      ];
      const normalized = normalizeMessages(messages);
      // El sanitizer de ChatGPT colapsa \n{3,} → \n\n
      // Esto es deuda técnica documentada: afecta a Joi también
      return normalized[0].text === "Párrafo 1\n\nPárrafo 2";
    },
  },
  {
    name: "Emoji se preserva",
    run: () => {
      const messages = [
        {
          id: "1",
          parent: null,
          children: [],
          role: "assistant",
          rawContent: {
            content_type: "text",
            parts: ["Hola 😏🐾"],
          },
          createTime: 1796360270,
        },
      ];
      const normalized = normalizeMessages(messages);
      return normalized[0].text === "Hola 😏🐾";
    },
  },
  {
    name: "Múltiples parts se unen con salto de línea",
    run: () => {
      const messages = [
        {
          id: "1",
          parent: null,
          children: [],
          role: "user",
          rawContent: {
            content_type: "text",
            parts: ["Línea 1", "Línea 2", "Línea 3"],
          },
          createTime: 1796360270,
        },
      ];
      const normalized = normalizeMessages(messages);
      return normalized[0].text === "Línea 1\nLínea 2\nLínea 3";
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

console.log(`\n${passed}/${tests.length} tests de caracterización superados.`);

if (passed !== tests.length) process.exit(1);

console.log("\n✔ normalizerCharacterization.test.js OK");