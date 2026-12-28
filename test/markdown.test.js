import assert from "node:assert/strict";

import { buildMarkdown } from "../src/core/markdown.js";
import { formatDate } from "../src/utilities/formatter.js";
import cases from "./cases/markdown-cases.js";

const output = buildMarkdown(cases, {
  dateFormat: "locale",
});

const expected = [
  `## Usuario · ${formatDate(cases[0].timestamp, "locale")}`,

  `> Hola
> 
> ¿Cómo va todo?`,

  `## Asistente · ${formatDate(cases[1].timestamp, "locale")}`,

  `> Muy bien.`,
].join("\n\n");

assert.equal(output.trim(), expected.trim());

console.log("✔ Documento Markdown generado correctamente");
console.log("\n1/1 tests superados.");
console.log("\n✔ markdown.test.js OK");

// ------------------------------------------------------------------
// Caso adicional: attachments (placeholders Markdown)
// ------------------------------------------------------------------
{
  // Helper: cada caso evalúa el output con match/doesNotMatch
  const attachmentCases = [
    {
      name: "attachment image_asset_pointer se renderiza como placeholder",
      messages: [
        {
          role: "user",
          timestamp: 1750582900,
          text: "Mirá esta captura",
          attachments: [{ type: "image_asset_pointer" }],
        },
      ],
      match: [/\*\[Imagen adjunta\]\*/, /Mirá esta captura/],
      notMatch: [],
    },
    {
      name: "attachment genérico se renderiza como placeholder",
      messages: [
        {
          role: "user",
          timestamp: 1750582900,
          text: "Te paso el archivo",
          attachments: [{ type: "file" }],
        },
      ],
      match: [/\*\[Archivo adjunto\]\*/, /Te paso el archivo/],
      notMatch: [],
    },
    {
      name: "múltiples attachments se renderizan en líneas separadas",
      messages: [
        {
          role: "user",
          timestamp: 1750582900,
          text: "Ver:",
          attachments: [{ type: "image_asset_pointer" }, { type: "file" }],
        },
      ],
      match: [
        /> \*\[Imagen adjunta\]\*\n> \*\[Archivo adjunto\]\*/,
        /Ver:/,
      ],
      notMatch: [],
    },
    {
      name: "sin attachments el output no contiene placeholders",
      messages: [
        {
          role: "user",
          timestamp: 1750582900,
          text: "Hola",
        },
      ],
      match: [/Hola/],
      notMatch: [/Imagen adjunta/, /Archivo adjunto/],
    },
    {
      name: "attachments: [] no agrega placeholders",
      messages: [
        {
          role: "user",
          timestamp: 1750582900,
          text: "Hola",
          attachments: [],
        },
      ],
      match: [/Hola/],
      notMatch: [/Imagen adjunta/, /Archivo adjunto/],
    },
    {
      name: "attachments + compact: placeholders se compactan con texto",
      messages: [
        {
          role: "user",
          timestamp: 1750582900,
          text: "Hola\n\nMundo",
          attachments: [{ type: "image_asset_pointer" }],
        },
      ],
      options: { compact: true },
      match: [/\*\[Imagen adjunta\]\*/, /Hola/, /Mundo/],
      notMatch: [],
    },
  ];

  let attPassed = 0;
  for (const c of attachmentCases) {
    const output = buildMarkdown(c.messages, c.options ?? {});
    const allMatch = c.match.every((re) => re.test(output));
    const noneNotMatch = c.notMatch.every((re) => !re.test(output));

    if (allMatch && noneNotMatch) {
      console.log(`✔ ${c.name}`);
      attPassed++;
    } else {
      console.log(`✖ ${c.name}`);
      if (!allMatch) {
        c.match.forEach((re) => {
          if (!re.test(output)) console.log(`  expected match: ${re}`);
        });
      }
      if (!noneNotMatch) {
        c.notMatch.forEach((re) => {
          if (re.test(output)) console.log(`  expected NOT match: ${re}`);
        });
      }
    }
  }

  console.log(
    `\n${attPassed}/${attachmentCases.length} tests de attachments superados.`,
  );

  if (attPassed !== attachmentCases.length) process.exit(1);

  console.log("\n✔ markdown.test.js (attachments) OK");
}
