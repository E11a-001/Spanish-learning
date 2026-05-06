import { beforeEach, describe, expect, it, vi } from "vitest";
import { createStudyRecordStore } from "../../src/lib/storage/study-record-store";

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

describe("studyRecordStore", () => {
  it("saves a record with review status by default", async () => {
    storageArea.get.mockResolvedValue({ "study-records": [] });
    const store = createStudyRecordStore();

    const record = await store.save({
      sourceText: "I need to practice every day.",
      result: {
        sourceLanguage: "en",
        spanishTranslation: "Necesito practicar espanol todos los dias.",
        grammarExplanation: "Necesito is first person present.",
        ttsText: "Necesito practicar espanol todos los dias."
      }
    });

    expect(record.status).toBe("review");
    expect(storageArea.set).toHaveBeenCalled();
  });

  it("updates a record status", async () => {
    storageArea.get.mockResolvedValue({
      "study-records": [
        {
          id: "1",
          sourceText: "hello",
          sourceLanguage: "en",
          spanishTranslation: "hola",
          grammarExplanation: "hola is a greeting",
          ttsText: "hola",
          status: "review",
          createdAt: "2026-05-06T00:00:00.000Z",
          updatedAt: "2026-05-06T00:00:00.000Z"
        }
      ]
    });
    const store = createStudyRecordStore();

    const records = await store.updateStatus("1", "mastered");

    expect(records[0]?.status).toBe("mastered");
    expect(storageArea.set).toHaveBeenCalled();
  });
});
