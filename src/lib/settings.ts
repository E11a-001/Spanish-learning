import type { ExtensionSettings } from "./types";

const SETTINGS_KEY = "extension-settings";

const DEFAULT_SETTINGS: ExtensionSettings = {
  apiKey: "",
  apiEndpoint: "https://api.openai.com/v1/chat/completions",
  model: "gpt-4.1-mini",
  sourceLanguagePreference: "auto"
};

export async function getSettings(): Promise<ExtensionSettings> {
  const stored = await chrome.storage.local.get(SETTINGS_KEY);

  return {
    ...DEFAULT_SETTINGS,
    ...(stored[SETTINGS_KEY] as Partial<ExtensionSettings> | undefined)
  };
}

export async function saveSettings(settings: ExtensionSettings): Promise<void> {
  await chrome.storage.local.set({ [SETTINGS_KEY]: settings });
}

export function validateSettings(settings: ExtensionSettings): void {
  if (!settings.apiKey.trim()) {
    throw new Error("Missing API key");
  }

  if (!settings.apiEndpoint.trim()) {
    throw new Error("Missing API endpoint");
  }

  if (!settings.model.trim()) {
    throw new Error("Missing model");
  }
}
