import { beforeEach, describe, expect, it, vi } from "vitest";
import { getSettings, saveSettings, validateSettings } from "../../src/lib/settings";

const storageArea = {
  get: vi.fn(),
  set: vi.fn()
};

beforeEach(() => {
  vi.stubGlobal("chrome", {
    storage: { local: storageArea }
  });
  storageArea.get.mockReset();
  storageArea.set.mockReset();
});

describe("settings", () => {
  it("returns defaults when storage is empty", async () => {
    storageArea.get.mockResolvedValue({});

    const settings = await getSettings();

    expect(settings.apiEndpoint).toBe("https://api.openai.com/v1/chat/completions");
    expect(settings.sourceLanguagePreference).toBe("auto");
  });

  it("persists user configuration", async () => {
    await saveSettings({
      apiKey: "key",
      apiEndpoint: "https://example.com",
      model: "gpt-4.1-mini",
      sourceLanguagePreference: "zh"
    });

    expect(storageArea.set).toHaveBeenCalledWith({
      "extension-settings": {
        apiKey: "key",
        apiEndpoint: "https://example.com",
        model: "gpt-4.1-mini",
        sourceLanguagePreference: "zh"
      }
    });
  });

  it("rejects missing API key", () => {
    expect(() =>
      validateSettings({
        apiKey: "",
        apiEndpoint: "https://api.openai.com/v1/chat/completions",
        model: "gpt-4.1-mini",
        sourceLanguagePreference: "auto"
      })
    ).toThrow("Missing API key");
  });
});
