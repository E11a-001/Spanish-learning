import type { LearningStatus, StudyRecord, StudyResult } from "../types";
import { createId } from "../utils/id";
import { nowIso } from "../utils/time";

const STORAGE_KEY = "study-records";

type SaveRecordInput = {
  sourceText: string;
  result: StudyResult;
  contextUrl?: string;
};

export function createStudyRecordStore() {
  async function list(): Promise<StudyRecord[]> {
    const stored = await chrome.storage.local.get(STORAGE_KEY);
    return (stored[STORAGE_KEY] as StudyRecord[] | undefined) ?? [];
  }

  async function save(input: SaveRecordInput): Promise<StudyRecord> {
    const records = await list();
    const timestamp = nowIso();

    const record: StudyRecord = {
      id: createId(),
      sourceText: input.sourceText,
      sourceLanguage: input.result.sourceLanguage,
      spanishTranslation: input.result.spanishTranslation,
      grammarExplanation: input.result.grammarExplanation,
      ttsText: input.result.ttsText,
      status: "review",
      createdAt: timestamp,
      updatedAt: timestamp,
      contextUrl: input.contextUrl
    };

    await chrome.storage.local.set({
      [STORAGE_KEY]: [record, ...records]
    });

    return record;
  }

  async function updateStatus(id: string, status: LearningStatus): Promise<StudyRecord[]> {
    const records = await list();
    const updatedRecords = records.map((record) =>
      record.id === id ? { ...record, status, updatedAt: nowIso() } : record
    );

    await chrome.storage.local.set({ [STORAGE_KEY]: updatedRecords });
    return updatedRecords;
  }

  return { list, save, updateStatus };
}
