import cases from "./cases/normalizer-cases.js";
import { normalizeMessages } from "../src/core/normalizer.js";

const normalized = normalizeMessages(cases);

const tests = [
  {
    name: "Conserva la cantidad de mensajes",
    run: () => normalized.length === cases.length,
  },

  {
    name: "Concatena correctamente las partes del mensaje",
    run: () => normalized[0].text === "Hola\nMundo",
  },

  {
    name: "Conserva el timestamp",
    run: () => normalized[0].timestamp === 123456789,
  },

  {
    name: "Genera texto vacío cuando no existen partes",
    run: () => normalized[2].text === "",
  },

  {
    name: "Conserva la estructura del mensaje",
    run: () =>
      normalized.every(
        (m) =>
          "id" in m &&
          "parent" in m &&
          "children" in m &&
          "role" in m &&
          "text" in m &&
          "timestamp" in m
      ),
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

console.log("\n✔ normalizer.test.js OK");

// ------------------------------------------------------------------
// Caso adicional: sanitizer, attachments, sources
// ------------------------------------------------------------------
{
  const newCases = [
    // 1. attachments extraídos de parts con objetos
    {
      name: "attachments extraídos de parts con objetos",
      messages: [
        {
          id: "u1",
          parent: null,
          children: [],
          role: "user",
          createTime: 1000,
          rawContent: {
            content_type: "multimodal_text",
            parts: [
              "texto",
              {
                content_type: "image_asset_pointer",
                asset_pointer: "sediment://file1",
                width: 500,
                height: 743,
                size_bytes: 116008,
              },
            ],
          },
          metadata: {},
        },
      ],
      assertions: (result) => [
        result[0].text === "texto",
        result[0].attachments.length === 1,
        result[0].attachments[0].type === "image_asset_pointer",
        result[0].attachments[0].pointer === "sediment://file1",
        result[0].attachments[0].width === 500,
        result[0].attachments[0].height === 743,
        result[0].attachments[0].sizeBytes === 116008,
      ],
    },
    // 2. attachments es [] cuando no hay objetos
    {
      name: "attachments es [] sin objetos en parts",
      messages: [
        {
          id: "u1",
          parent: null,
          children: [],
          role: "user",
          createTime: 1000,
          rawContent: { content_type: "text", parts: ["Hola"] },
          metadata: {},
        },
      ],
      assertions: (result) => [
        result[0].attachments.length === 0,
      ],
    },
    // 3. sources extraídos de metadata
    {
      name: "sources extraídos de metadata.search_result_groups",
      messages: [
        {
          id: "a1",
          parent: null,
          children: [],
          role: "assistant",
          createTime: 1000,
          rawContent: { content_type: "text", parts: ["Respuesta"] },
          metadata: {
            search_result_groups: [
              {
                domain: "example.com",
                entries: [
                  { url: "https://example.com/a", title: "A", attribution: "example.com" },
                ],
              },
            ],
          },
        },
      ],
      assertions: (result) => [
        result[0].sources.length === 1,
        result[0].sources[0].url === "https://example.com/a",
        result[0].sources[0].title === "A",
        result[0].sources[0].label === "example.com",
      ],
    },
    // 4. sources es [] cuando no hay metadata relevante
    {
      name: "sources es [] sin metadata relevante",
      messages: [
        {
          id: "u1",
          parent: null,
          children: [],
          role: "user",
          createTime: 1000,
          rawContent: { content_type: "text", parts: ["Hola"] },
          metadata: {},
        },
      ],
      assertions: (result) => [
        result[0].sources.length === 0,
      ],
    },
    // 5. text se sanitiza (Cite JSX → link)
    {
      name: "text se sanitiza (Cite JSX se resuelve a link)",
      messages: [
        {
          id: "a1",
          parent: null,
          children: [],
          role: "assistant",
          createTime: 1000,
          rawContent: {
            content_type: "text",
            parts: ['Ver <Cite refs={["turn1search0"]}/> en el texto.'],
          },
          metadata: {
            genui_components: [
              {
                type: "cite",
                entities: [{ ref: "turn1search0" }],
                safe_urls: [{ url: "https://example.com/fuente" }],
              },
            ],
            search_result_groups: [
              {
                domain: "example.com",
                entries: [
                  { url: "https://example.com/fuente", attribution: "example.com" },
                ],
              },
            ],
          },
        },
      ],
      assertions: (result) => [
        !result[0].text.includes("<Cite"),
        result[0].text.includes("[example.com](https://example.com/fuente)"),
      ],
    },
    // 6. text vacío permanece vacío (sanitizer no rompe)
    {
      name: "text vacío con parts:[\"\"] permanece vacío tras sanitize",
      messages: [
        {
          id: "a1",
          parent: null,
          children: [],
          role: "assistant",
          createTime: 1000,
          rawContent: { content_type: "text", parts: [""] },
          metadata: {},
        },
      ],
      assertions: (result) => [
        result[0].text === "",
      ],
    },
  ];

  let newCasesPassed = 0;
  for (const testCase of newCases) {
    try {
      const result = normalizeMessages(testCase.messages);
      const results = testCase.assertions(result);
      if (results.every((r) => r === true)) {
        console.log(`✔ ${testCase.name}`);
        newCasesPassed++;
      } else {
        console.log(`✖ ${testCase.name}`);
        results.forEach((r, i) => {
          if (!r) console.log(`  assertion[${i}] falló`);
        });
      }
    } catch (e) {
      console.log(`✖ ${testCase.name}`);
      console.log(`  ${e.message}`);
    }
  }

  console.log(`\n${newCasesPassed}/${newCases.length} tests de sanitizer/attachments/sources superados.`);
  if (newCasesPassed !== newCases.length) process.exit(1);
  console.log("\n✔ normalizer.test.js (sanitizer/attachments/sources) OK");
}