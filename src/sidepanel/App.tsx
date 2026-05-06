import { useState } from "react";
import type { StudyRecord, StudyResult } from "../lib/types";

type SidePanelAppProps = {
  records: StudyRecord[];
  onTranslate: (sourceText: string) => Promise<StudyResult>;
  onSave: (sourceText: string, result: StudyResult) => Promise<StudyRecord>;
  onUpdateStatus: (
    id: string,
    status: StudyRecord["status"]
  ) => Promise<StudyRecord[]>;
  onSpeak: (text: string) => void;
};

export function SidePanelApp({
  records,
  onTranslate,
  onSave,
  onUpdateStatus,
  onSpeak
}: SidePanelAppProps) {
  const [sourceText, setSourceText] = useState("");
  const [result, setResult] = useState<StudyResult | null>(null);
  const [history, setHistory] = useState(records);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleTranslate() {
    if (!sourceText.trim()) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const nextResult = await onTranslate(sourceText);
      setResult(nextResult);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Unable to translate");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!result) {
      return;
    }

    const savedRecord = await onSave(sourceText, result);
    setHistory((current) => [savedRecord, ...current]);
  }

  async function handleToggleStatus(record: StudyRecord) {
    const nextStatus = record.status === "review" ? "mastered" : "review";
    const nextHistory = await onUpdateStatus(record.id, nextStatus);
    setHistory(nextHistory);
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: 20,
        background:
          "linear-gradient(180deg, rgba(255,247,231,1) 0%, rgba(245,233,213,1) 100%)",
        color: "#342416",
        fontFamily: "Georgia, serif"
      }}
    >
      <section style={{ marginBottom: 24 }}>
        <h1 style={{ marginBottom: 8 }}>Spanish Study Desk</h1>
        <p style={{ marginTop: 0 }}>Translate, explain, listen, and keep the phrases you want to review.</p>
      </section>

      <section
        style={{
          marginBottom: 24,
          padding: 16,
          borderRadius: 16,
          background: "rgba(255,255,255,0.65)",
          boxShadow: "0 10px 24px rgba(52, 36, 22, 0.08)"
        }}
      >
        <label
          style={{
            display: "block",
            marginBottom: 12,
            fontWeight: 600
          }}
        >
          Study input
          <textarea
            value={sourceText}
            onChange={(event) => setSourceText(event.target.value)}
            rows={5}
            style={{
              width: "100%",
              marginTop: 8,
              padding: 12,
              borderRadius: 12,
              border: "1px solid #d9c4a1",
              resize: "vertical",
              font: "inherit"
            }}
          />
        </label>

        <button onClick={handleTranslate} disabled={loading}>
          {loading ? "Translating..." : "Translate and explain"}
        </button>

        {error ? <p>{error}</p> : null}
      </section>

      {result ? (
        <section
          style={{
            marginBottom: 24,
            padding: 16,
            borderRadius: 16,
            background: "#fffdf8",
            border: "1px solid #eadac0"
          }}
        >
          <h2 style={{ marginTop: 0 }}>Spanish</h2>
          <p>{result.spanishTranslation}</p>
          <h3>Grammar</h3>
          <p>{result.grammarExplanation}</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button onClick={() => onSpeak(result.ttsText)}>Play pronunciation</button>
            <button onClick={handleSave}>Save to history</button>
          </div>
        </section>
      ) : null}

      <section>
        <h2>Study history</h2>
        <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 12 }}>
          {history.map((record) => (
            <li
              key={record.id}
              style={{
                padding: 14,
                borderRadius: 14,
                background: "rgba(255,255,255,0.7)",
                border: "1px solid #eadac0"
              }}
            >
              <strong>{record.sourceText}</strong>
              <p>{record.spanishTranslation}</p>
              <p>{record.status}</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button onClick={() => onSpeak(record.ttsText)}>Play</button>
                <button onClick={() => handleToggleStatus(record)}>
                  Mark as {record.status === "review" ? "mastered" : "review"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
