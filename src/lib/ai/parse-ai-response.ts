import type { SourceLanguage, StudyResult } from "../types";

const VALID_SOURCE_LANGUAGES: SourceLanguage[] = ["auto", "zh", "en"];

export function parseAiResponse(raw: string): StudyResult {
  const parsed = JSON.parse(raw) as Partial<StudyResult>;

  if (!parsed.sourceLanguage || !VALID_SOURCE_LANGUAGES.includes(parsed.sourceLanguage)) {
    throw new Error("Invalid source language");
  }

  if (!parsed.spanishTranslation || !parsed.grammarExplanation || !parsed.ttsText) {
    throw new Error("Incomplete AI response");
  }

  return {
    sourceLanguage: parsed.sourceLanguage,
    spanishTranslation: parsed.spanishTranslation,
    grammarExplanation: parsed.grammarExplanation,
    ttsText: parsed.ttsText
  };
}
