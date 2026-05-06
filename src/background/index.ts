import { createSpanishLearningClient } from "../lib/ai/spanish-learning-client";
import type { Message } from "../lib/messages";
import { getSettings, validateSettings } from "../lib/settings";
import { createStudyRecordStore } from "../lib/storage/study-record-store";
import type { StudyRecord, StudyResult } from "../lib/types";

type MessageHandlerDependencies = {
  translate: (sourceText: string) => Promise<StudyResult>;
  save: (payload: {
    sourceText: string;
    result: StudyResult;
    contextUrl?: string;
  }) => Promise<StudyRecord>;
  list: () => Promise<StudyRecord[]>;
  updateStatus: (id: string, status: StudyRecord["status"]) => Promise<StudyRecord[]>;
};

export function createMessageHandler(deps: MessageHandlerDependencies) {
  return async (message: Message) => {
    switch (message.type) {
      case "translate-selection":
        return deps.translate(message.payload.sourceText);
      case "save-study-record":
        return deps.save(message.payload);
      case "list-study-records":
        return deps.list();
      case "update-study-status":
        return deps.updateStatus(message.payload.id, message.payload.status);
    }
  };
}

const store = createStudyRecordStore();

if (typeof chrome !== "undefined" && chrome.runtime?.onMessage) {
  chrome.runtime.onMessage.addListener((message: Message, _sender, sendResponse) => {
    void (async () => {
      try {
        const handler = createMessageHandler({
          translate: async (sourceText) => {
            const settings = await getSettings();
            validateSettings(settings);
            const client = createSpanishLearningClient(settings);
            return client.translate(sourceText);
          },
          save: (payload) => store.save(payload),
          list: () => store.list(),
          updateStatus: (id, status) => store.updateStatus(id, status)
        });

        const result = await handler(message);
        sendResponse({ ok: true, data: result });
      } catch (error) {
        sendResponse({
          ok: false,
          error: error instanceof Error ? error.message : "Unknown error"
        });
      }
    })();

    return true;
  });
}
