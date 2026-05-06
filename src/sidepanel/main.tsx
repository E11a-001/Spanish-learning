import React from "react";
import ReactDOM from "react-dom/client";
import { speakSpanish } from "../lib/speech/speak-spanish";
import type { Message } from "../lib/messages";
import type { StudyRecord, StudyResult } from "../lib/types";
import { SidePanelApp } from "./App";

type RuntimeResponse<T> =
  | {
      ok: true;
      data: T;
    }
  | {
      ok: false;
      error: string;
    };

async function sendMessage<T>(message: Message): Promise<T> {
  const response = (await chrome.runtime.sendMessage(message)) as RuntimeResponse<T>;

  if (!response.ok) {
    throw new Error(response.error);
  }

  return response.data;
}

async function bootstrap() {
  const records = await sendMessage<StudyRecord[]>({ type: "list-study-records" });

  ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
    <React.StrictMode>
      <SidePanelApp
        records={records}
        onTranslate={(sourceText) =>
          sendMessage<StudyResult>({
            type: "translate-selection",
            payload: { sourceText }
          })
        }
        onSave={(sourceText, result) =>
          sendMessage<StudyRecord>({
            type: "save-study-record",
            payload: { sourceText, result }
          })
        }
        onUpdateStatus={(id, status) =>
          sendMessage<StudyRecord[]>({
            type: "update-study-status",
            payload: { id, status }
          })
        }
        onSpeak={speakSpanish}
      />
    </React.StrictMode>
  );
}

void bootstrap();
