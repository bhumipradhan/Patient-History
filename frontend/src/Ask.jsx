import { useState } from "react";

export default function Ask() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function ask() {
    if (!question.trim() || loading) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("http://localhost:5000/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setResult(data);
    } catch {
      setError("I couldn't answer just now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2>Ask about your records</h2>
      <textarea
        rows={3}
        style={{ width: "100%" }}
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="For example: Is my sugar improving?"
      />
      <button onClick={ask} disabled={loading}>
        {loading ? "Reading your records..." : "Ask"}
      </button>

      {error && <p role="alert">{error}</p>}

      {result && (
        <div>
          <p style={{ whiteSpace: "pre-wrap" }}>{result.answer}</p>

          {result.medicines.map((m) => (
            <div key={m.name}>
              <strong>Checked record: {m.name} {m.dose}</strong> ({m.status}). {m.when}.
              {m.note && <p>{m.note}</p>}
              <small>From: {m.sources.join(", ")}</small>
            </div>
          ))}

          <p><small>Documents checked: {result.documentsChecked.join(", ")}</small></p>
          <p><small>This is not medical advice. Ask your doctor before changing anything.</small></p>
        </div>
      )}
    </div>
  );
}