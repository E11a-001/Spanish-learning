import { useState } from "react";
import type { ExtensionSettings } from "../lib/types";

type OptionsAppProps = {
  initialSettings: ExtensionSettings;
  onSave: (settings: ExtensionSettings) => Promise<void>;
};

export function OptionsApp({ initialSettings, onSave }: OptionsAppProps) {
  const [settings, setSettings] = useState(initialSettings);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    await onSave(settings);
    setSaved(true);
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: 24,
        background:
          "linear-gradient(180deg, rgba(255,251,243,1) 0%, rgba(245,233,213,1) 100%)",
        color: "#342416",
        fontFamily: "Georgia, serif"
      }}
    >
      <h1>Extension settings</h1>
      <label style={{ display: "block", marginBottom: 12 }}>
        API key
        <input
          value={settings.apiKey}
          onChange={(event) => {
            setSaved(false);
            setSettings({ ...settings, apiKey: event.target.value });
          }}
          style={{ display: "block", width: "100%", marginTop: 8 }}
        />
      </label>
      <label style={{ display: "block", marginBottom: 12 }}>
        API endpoint
        <input
          value={settings.apiEndpoint}
          onChange={(event) => {
            setSaved(false);
            setSettings({ ...settings, apiEndpoint: event.target.value });
          }}
          style={{ display: "block", width: "100%", marginTop: 8 }}
        />
      </label>
      <label style={{ display: "block", marginBottom: 12 }}>
        Model
        <input
          value={settings.model}
          onChange={(event) => {
            setSaved(false);
            setSettings({ ...settings, model: event.target.value });
          }}
          style={{ display: "block", width: "100%", marginTop: 8 }}
        />
      </label>
      <button onClick={handleSave}>Save settings</button>
      {saved ? <p>Settings saved.</p> : null}
    </main>
  );
}
