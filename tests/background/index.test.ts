import { beforeEach, describe, expect, it, vi } from "vitest";
import type { StudyResult } from "../../src/lib/types";

const translate = vi.fn();
const save = vi.fn();
const list = vi.fn();
const updateStatus = vi.fn();

beforeEach(() => {
  translate.mockReset();
  save.mockReset();
  list.mockReset();
  updateStatus.mockReset();
});

describe("createMessageHandler", () => {
  it("translates selected text", async () => {
    const runtime = {
      onMessage: {
        addListener: vi.fn()
      }
    };

    vi.stubGlobal("chrome", { runtime });

    const { createMessageHandler } = await import("../../src/background/index");

    translate.mockResolvedValue({
      sourceLanguage: "en",
      spanishTranslation: "Necesito practicar espanol todos los dias.",
      grammarExplanation: "Necesito is first person present.",
      ttsText: "Necesito practicar espanol todos los dias."
    });

    const handler = createMessageHandler({
      translate,
      save,
      list,
      updateStatus
    });

    const result = (await handler({
      type: "translate-selection",
      payload: { sourceText: "I need to practice every day." }
    })) as StudyResult;

    expect(result.spanishTranslation).toContain("Necesito");
  });
});
