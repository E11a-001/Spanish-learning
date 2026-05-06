import { beforeEach, describe, expect, it, vi } from "vitest";
import { canSpeakSpanish, speakSpanish } from "../../src/lib/speech/speak-spanish";

const speak = vi.fn();
const getVoices = vi.fn();

beforeEach(() => {
  vi.stubGlobal("speechSynthesis", { speak, getVoices });
  speak.mockReset();
  getVoices.mockReset();
});

describe("speakSpanish", () => {
  it("returns true when a Spanish voice is available", () => {
    getVoices.mockReturnValue([{ lang: "es-ES", name: "Spanish Voice" }]);
    expect(canSpeakSpanish()).toBe(true);
  });

  it("speaks with a Spanish locale", () => {
    getVoices.mockReturnValue([{ lang: "es-ES", name: "Spanish Voice" }]);
    vi.stubGlobal(
      "SpeechSynthesisUtterance",
      class {
        lang = "";
        text = "";

        constructor(text: string) {
          this.text = text;
        }
      }
    );

    speakSpanish("Hola");

    expect(speak).toHaveBeenCalledTimes(1);
  });
});
