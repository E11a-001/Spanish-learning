import type { StudyResult } from "../../lib/types";

type SelectionCardProps = {
  sourceText: string;
  result: StudyResult | null;
  loading: boolean;
  error: string | null;
  top: number;
  left: number;
  onTranslate: () => void;
  onSave: () => void;
  onSpeak: () => void;
  onClose: () => void;
};

export function SelectionCard({
  sourceText,
  result,
  loading,
  error,
  top,
  left,
  onTranslate,
  onSave,
  onSpeak,
  onClose
}: SelectionCardProps) {
  return (
    <section
      style={{
        position: "fixed",
        top,
        left,
        zIndex: 2147483647,
        width: 320,
        padding: 12,
        borderRadius: 12,
        border: "1px solid #d9c4a1",
        background: "#fff8ed",
        color: "#2b2118",
        boxShadow: "0 12px 30px rgba(43, 33, 24, 0.18)",
        fontFamily: "Georgia, serif"
      }}
    >
      <button onClick={onClose} style={{ float: "right" }}>
        Close
      </button>
      <p>{sourceText}</p>
      {!result ? <button onClick={onTranslate}>Translate and explain</button> : null}
      {loading ? <p>Loading...</p> : null}
      {error ? <p>{error}</p> : null}
      {result ? (
        <>
          <h2>Spanish</h2>
          <p>{result.spanishTranslation}</p>
          <h3>Grammar</h3>
          <p>{result.grammarExplanation}</p>
          <button onClick={onSpeak}>Play pronunciation</button>
          <button onClick={onSave}>Save to history</button>
        </>
      ) : null}
    </section>
  );
}
