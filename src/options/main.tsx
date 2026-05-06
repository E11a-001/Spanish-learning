import React from "react";
import ReactDOM from "react-dom/client";
import { getSettings, saveSettings } from "../lib/settings";
import { OptionsApp } from "./App";

async function bootstrap() {
  const settings = await getSettings();

  ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
    <React.StrictMode>
      <OptionsApp initialSettings={settings} onSave={saveSettings} />
    </React.StrictMode>
  );
}

void bootstrap();
