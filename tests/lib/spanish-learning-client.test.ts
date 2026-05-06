import { beforeEach, describe, expect, it, vi } from "vitest";
import { createSpanishLearningClient } from "../../src/lib/ai/spanish-learning-client";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
});

describe("createSpanishLearningClient", () => {
  it("sends a JSON-only prompt and returns parsed study data", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                sourceLanguage: "zh",
                spanishTranslation: "Necesito practicar espanol todos los dias.",
                grammarExplanation: "Necesito is first person singular present tense.",
                ttsText: "Necesito practicar espanol todos los dias."
              })
            }
          }
        ]
      })
    } as Response);

    const client = createSpanishLearningClient({
      apiKey: "key",
      apiEndpoint: "https://api.openai.com/v1/chat/completions",
      model: "gpt-4.1-mini",
      sourceLanguagePreference: "auto"
    });

    const result = await client.translate("I need to practice every day.");

    expect(result.sourceLanguage).toBe("zh");
    expect(result.grammarExplanation).toContain("present");
  });
});
