import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { speakSpanish } from "../lib/speech/speak-spanish";
import type { StudyResult } from "../lib/types";
import { SelectionCard } from "./components/SelectionCard";
import { injectRoot } from "./inject-root";
import { getSelectionRect, getSelectedText } from "./selection";

type RuntimeResponse<T> =
  | {
      ok: true;
      data: T;
    }
  | {
      ok: false;
      error: string;
    };

function ContentApp() {
  const [sourceText, setSourceText] = useState("");
  const [result, setResult] = useState<StudyResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [position, setPosition] = useState({ top: 0, left: 0, visible: false });

  useEffect(() => {
    function handleMouseUp() {
      const selection = window.getSelection();
      const selectedText = getSelectedText(selection);
      const rect = getSelectionRect(selection);

      if (!selectedText || !rect) {
        return;
      }

      setSourceText(selectedText);
      setResult(null);
      setError(null);
      setPosition({
        top: rect.bottom + 8,
        left: rect.left,
        visible: true
      });
    }

    document.addEventListener("mouseup", handleMouseUp);
    return () => document.removeEventListener("mouseup", handleMouseUp);
  }, []);

  async function handleTranslate() {
    setLoading(true);
    setError(null);

    const response = (await chrome.runtime.sendMessage({
      type: "translate-selection",
      payload: { sourceText, contextUrl: window.location.href }
    })) as RuntimeResponse<StudyResult>;

    setLoading(false);

    if (!response.ok) {
      setError(response.error);
      return;
    }

    setResult(response.data);
  }

  async function handleSave() {
    if (!result) {
      return;
    }

    await chrome.runtime.sendMessage({
      type: "save-study-record",
      payload: { sourceText, result, contextUrl: window.location.href }
    });
  }

  if (!position.visible) {
    return null;
  }

  return (
    <SelectionCard
      sourceText={sourceText}
      result={result}
      loading={loading}
      error={error}
      top={position.top}
      left={position.left}
      onTranslate={handleTranslate}
      onSave={handleSave}
      onSpeak={() => {
        if (result) {
          speakSpanish(result.ttsText);
        }
      }}
      onClose={() => setPosition((current) => ({ ...current, visible: false }))}
    />
  );
}

ReactDOM.createRoot(injectRoot()).render(
  <React.StrictMode>
    <ContentApp />
  </React.StrictMode>
);
