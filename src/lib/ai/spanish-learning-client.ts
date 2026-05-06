import type { ExtensionSettings, StudyResult } from "../types";
import { parseAiResponse } from "./parse-ai-response";

type ChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

export function createSpanishLearningClient(settings: ExtensionSettings) {
  return {
    async translate(sourceText: string): Promise<StudyResult> {
      const response = await fetch(settings.apiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${settings.apiKey}`
        },
        body: JSON.stringify({
          model: settings.model,
          messages: [
            {
              role: "system",
              content:
                "Return valid JSON only with sourceLanguage, spanishTranslation, grammarExplanation, and ttsText. Translate Chinese or English into natural Spanish and explain the grammar for a learner."
            },
            {
              role: "user",
              content: sourceText
            }
          ]
        })
      });

      if (!response.ok) {
        throw new Error("AI request failed");
      }

      const payload = (await response.json()) as ChatCompletionResponse;
      const content = payload.choices?.[0]?.message?.content;

      if (typeof content !== "string") {
        throw new Error("AI response content missing");
      }

      return parseAiResponse(content);
    }
  };
}
