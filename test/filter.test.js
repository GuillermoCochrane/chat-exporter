import { filterConversationMessages } from "../src/core/filter.js";
import testCases from "./cases/filter-cases.js";

// ------------------------------------------------------------------
// Batería 1 – targetRole = "all" (comportamiento por defecto)
// ------------------------------------------------------------------
const resultAll = filterConversationMessages(testCases, "all");

const assertionsAll = [
  {
    description: "Solo conserva dos mensajes",
    test: (result) => result.length === 2,
  },
  {
    description: "Todos los mensajes son user o assistant",
    test: (result) =>
      result.every((m) => ["user", "assistant"].includes(m.role)),
  },
  {
    description: "Todo el contenido es de tipo text",
    test: (result) => result.every((m) => m.rawContent.content_type === "text"),
  },
];

// ------------------------------------------------------------------
// Batería 2 – targetRole = "user"
// ------------------------------------------------------------------
const resultUser = filterConversationMessages(testCases, "user");

const assertionsUser = [
  {
    description: "[user] Solo hay mensajes del usuario",
    test: (result) =>
      result.length > 0 && result.every((m) => m.role === "user"),
  },
];

// ------------------------------------------------------------------
// Batería 3 – targetRole = "assistant"
// ------------------------------------------------------------------
const resultAssistant = filterConversationMessages(testCases, "assistant");

const assertionsAssistant = [
  {
    description: "[assistant] Solo hay mensajes del asistente",
    test: (result) =>
      result.length > 0 && result.every((m) => m.role === "assistant"),
  },
];

// ------------------------------------------------------------------
// Ejecución
// ------------------------------------------------------------------
let passed = 0;
const totalAssertions =
  assertionsAll.length + assertionsUser.length + assertionsAssistant.length;

for (const assertion of assertionsAll) {
  if (assertion.test(resultAll)) {
    console.log(`✔ ${assertion.description}`);
    passed++;
  } else {
    console.log(`✖ ${assertion.description}`);
  }
}

for (const assertion of assertionsUser) {
  if (assertion.test(resultUser)) {
    console.log(`✔ ${assertion.description}`);
    passed++;
  } else {
    console.log(`✖ ${assertion.description}`);
  }
}

for (const assertion of assertionsAssistant) {
  if (assertion.test(resultAssistant)) {
    console.log(`✔ ${assertion.description}`);
    passed++;
  } else {
    console.log(`✖ ${assertion.description}`);
  }
}

console.log(`\n${passed}/${totalAssertions} tests superados.`);

if (passed !== totalAssertions) {
  process.exit(1);
}

console.log("\n✔ filter.test.js OK");

// ------------------------------------------------------------------
// Caso adicional: recipient, isHidden, multimodal_text, parts vacíos
// ------------------------------------------------------------------
{
  // Mensaje "visible" reutilizable (user con texto real).
  const visibleUser = {
    id: "u1",
    role: "user",
    recipient: "all",
    isHidden: false,
    rawContent: { content_type: "text", parts: ["Hola"] },
  };

  // Assistant con texto real (visible).
  const visibleAssistant = {
    id: "a1",
    role: "assistant",
    recipient: "all",
    isHidden: false,
    rawContent: { content_type: "text", parts: ["Respuesta"] },
  };

  const filterCases = [
    {
      name: 'Assistant con parts:[""] es filtrado',
      input: [
        visibleUser,
        {
          id: "a-empty",
          role: "assistant",
          recipient: "all",
          isHidden: false,
          rawContent: { content_type: "text", parts: [""] },
        },
      ],
      expected: 1,
    },
    {
      name: "recipient 'web.run' es filtrado (aunque el texto sea real)",
      input: [
        visibleUser,
        {
          id: "a-tool",
          role: "assistant",
          recipient: "web.run",
          isHidden: false,
          rawContent: { content_type: "text", parts: ["texto real"] },
        },
      ],
      expected: 1,
    },
    {
      name: "isHidden:true es filtrado",
      input: [
        visibleUser,
        {
          id: "a-hidden",
          role: "assistant",
          recipient: "all",
          isHidden: true,
          rawContent: { content_type: "text", parts: ["texto real"] },
        },
      ],
      expected: 1,
    },
    {
      name: "multimodal_text con string y objeto es aceptado",
      input: [
        visibleUser,
        {
          id: "a-mm",
          role: "assistant",
          recipient: "all",
          isHidden: false,
          rawContent: {
            content_type: "multimodal_text",
            parts: [
              "texto",
              { content_type: "image_asset_pointer", asset_pointer: "x" },
            ],
          },
        },
      ],
      expected: 2,
    },
    {
      name: "multimodal_text con parts:[] es filtrado",
      input: [
        visibleUser,
        {
          id: "a-mm-empty",
          role: "assistant",
          recipient: "all",
          isHidden: false,
          rawContent: { content_type: "multimodal_text", parts: [] },
        },
      ],
      expected: 1,
    },
    {
      name: 'text con parts:[""] y recipient:all es filtrado',
      input: [
        visibleUser,
        {
          id: "a-empty-text",
          role: "assistant",
          recipient: "all",
          isHidden: false,
          rawContent: { content_type: "text", parts: [""] },
        },
      ],
      expected: 1,
    },
    {
      name: "text con parts:[\"texto\"] y recipient:'web.run' es filtrado",
      input: [
        visibleUser,
        {
          id: "a-text-tool",
          role: "assistant",
          recipient: "web.run",
          isHidden: false,
          rawContent: { content_type: "text", parts: ["texto"] },
        },
      ],
      expected: 1,
    },
    {
      name: 'text con parts:["texto"] y isHidden:true es filtrado',
      input: [
        visibleUser,
        {
          id: "a-text-hidden",
          role: "assistant",
          recipient: "all",
          isHidden: true,
          rawContent: { content_type: "text", parts: ["texto"] },
        },
      ],
      expected: 1,
    },
    {
      name: "user y assistant visibles pasan ambos",
      input: [visibleUser, visibleAssistant],
      expected: 2,
    },
    {
      name: "recipient null es tratado como visible",
      input: [
        {
          id: "u-null",
          role: "user",
          recipient: null,
          isHidden: false,
          rawContent: { content_type: "text", parts: ["Hola"] },
        },
      ],
      expected: 1,
    },
    {
      name: "isHidden undefined es tratado como false (visible)",
      input: [
        {
          id: "u-undef",
          role: "user",
          recipient: "all",
          isHidden: undefined,
          rawContent: { content_type: "text", parts: ["Hola"] },
        },
      ],
      expected: 1,
    },
  ];

  let filterPassed = 0;

  for (const t of filterCases) {
    const result = filterConversationMessages(t.input, "all");
    if (result.length === t.expected) {
      console.log(`✔ ${t.name}`);
      filterPassed++;
    } else {
      console.log(
        `✖ ${t.name} (esperado ${t.expected}, obtenido ${result.length})`,
      );
    }
  }

  console.log(
    `\n${filterPassed}/${filterCases.length} tests de filtrado avanzado superados.`,
  );

  if (filterPassed !== filterCases.length) process.exit(1);

  console.log("\n✔ filter.test.js (recipient/isHidden/multimodal) OK");
}
