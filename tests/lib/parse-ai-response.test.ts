import { describe, expect, it } from "vitest";
import { parseAiResponse } from "../../src/lib/ai/parse-ai-response";

describe("parseAiResponse", () => {
  it("returns a validated study result", () => {
    const result = parseAiResponse(
      JSON.stringify({
        sourceLanguage: "en",
        spanishTranslation: "Necesito practicar espanol todos los dias.",
        grammarExplanation: "Necesito is first person singular present tense.",
        ttsText: "Necesito practicar espanol todos los dias."
      })
    );

    expect(result.sourceLanguage).toBe("en");
    expect(result.spanishTranslation).toContain("Necesito");
  });

  it("throws when required fields are missing", () => {
    expect(() => parseAiResponse(JSON.stringify({ sourceLanguage: "en" }))).toThrow(
      "Incomplete AI response"
    );
  });
});
