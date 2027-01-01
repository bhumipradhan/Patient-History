const fs = require("fs");
const path = require("path");
const { PDFParse } = require("pdf-parse");

async function main() {
  // 1. Read one document
  const file = path.join(__dirname, "..", "documents", "02_lab_report_2026-02-10.pdf");
  const parser = new PDFParse({ data: fs.readFileSync(file) });
  const { text } = await parser.getText();
  await parser.destroy();

  // 2. Send it to the local model with rules and a question
  const response = await fetch("http://localhost:11434/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "qwen2.5:7b-instruct",
      stream: false,
      options: { temperature: 0, num_ctx: 8192 },
      messages: [
        {
          role: "system",
          content:
            "Answer only from the document, in simple English. " +
            "If the answer is not there, say you don't know. " +
            "Do not give medical decisions.",
        },
        { role: "user", content: `Document:\n${text}\n\nQuestion: What is my blood type?` },
      ],
    }),
  });

  if (!response.ok) throw new Error(await response.text());
  const data = await response.json();
  console.log(data.message.content);
}

main().catch(console.error);