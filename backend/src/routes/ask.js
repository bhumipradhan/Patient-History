const express = require("express");
const fs = require("fs");
const path = require("path");
const { PDFParse } = require("pdf-parse");
const db = require("../database/db");
const medicines = require("../../data/medicine.json");

const router = express.Router();
const MODEL = process.env.OLLAMA_MODEL || "qwen2.5:7b-instruct";
const DOCS = path.join(__dirname, "..", "..", "documents");

// Which documents (by number) matter for which topic
const TOPICS = [
  [/\b(sugar|hba1c|diabet|glucose|cholesterol|ldl|kidney|potassium)/i, ["10", "06", "02"]],
  [/\b(pressure|bp)\b/i, ["10", "05", "01"]],
  [/\b(medicine|tablet|pill|strip|dose|metformin|losartan|atorvastatin|amlodipine)/i, ["10", "05", "07"]],
  [/\b(eye|vision)/i, ["08"]],
  [/\b(vaccin|flu|pneumonia)/i, ["09", "10"]],
  [/\b(hospital|cough|chest|infection)/i, ["07"]],
  [/\b(food|eat|diet|walk|exercise|foot|feet)/i, ["04"]],
  [/\ballerg|penicillin/i, ["01"]],
];

async function readDocuments(question) {
  const wanted = new Set(
    TOPICS.filter(([pattern]) => pattern.test(question)).flatMap(([, ids]) => ids)
  );
  if (wanted.size === 0) wanted.add("10"); // latest visit note

  const files = fs.readdirSync(DOCS).filter((f) => wanted.has(f.slice(0, 2))).sort();

  return Promise.all(
    files.map(async (file) => {
      const parser = new PDFParse({ data: fs.readFileSync(path.join(DOCS, file)) });
      try {
        const { text } = await parser.getText();
        return { file, text };
      } finally {
        await parser.destroy();
      }
    })
  );
}

router.post("/", async (req, res) => {
  const question = req.body.question?.trim();
  if (!question) {
    return res.status(400).json({ success: false, message: "Please type a question." });
  }

  try {
    const documents = await readDocuments(question);
    const history = db
      .prepare("SELECT record_type, value, details FROM health_history WHERE patient_id = ?")
      .all(1);

    const system = `You help Maya understand her health records. Today is 2026-12-28.
- Use only the information below. If the answer is not there, say you don't know.
- Use simple English.
- The CHECKED MEDICINE LIST overrides older documents.
- Give the date of each fact. Say "your history" for things Maya entered.
- If records disagree, say so.
- Never tell her to start, stop or change a medicine. Tell her to ask her doctor.
- Do not write filenames. The app shows sources separately.`;

    const context = [
      `CHECKED MEDICINE LIST:\n${JSON.stringify(medicines)}`,
      `MAYA'S HISTORY:\n${JSON.stringify(history)}`,
      ...documents.map((d) => `DOCUMENT ${d.file}:\n${d.text}`),
    ].join("\n\n");

    const response = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        stream: false,
        options: { temperature: 0, num_ctx: 8192 },
        messages: [
          { role: "system", content: system },
          { role: "user", content: `${context}\n\nQUESTION: ${question}` },
        ],
      }),
    });
    if (!response.ok) throw new Error(await response.text());

    const data = await response.json();

    // Added by code, so checked facts never depend on the model
    const mentioned = medicines.filter((m) =>
      question.toLowerCase().includes(m.name.toLowerCase())
    );

    res.json({
      success: true,
      answer: data.message.content,
      medicines: mentioned,
      documentsChecked: documents.map((d) => d.file),
    });
  } catch (error) {
    console.error("Ask failed:", error);
    res.status(500).json({ success: false, message: "I couldn't answer just now." });
  }
});

module.exports = router;