import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SidePanelApp } from "../../src/sidepanel/App";
import type { StudyRecord, StudyResult } from "../../src/lib/types";

function createStudyResult(overrides: Partial<StudyResult> = {}): StudyResult {
  return {
    sourceLanguage: "en",
    spanishTranslation: "Necesito estudiar hoy.",
    grammarExplanation: "Necesito uses the first-person singular present tense.",
    ttsText: "Necesito estudiar hoy.",
    ...overrides
  };
}

function createStudyRecord(overrides: Partial<StudyRecord> = {}): StudyRecord {
  return {
    id: "record-1",
    sourceText: "I need to study today.",
    sourceLanguage: "en",
    spanishTranslation: "Necesito estudiar hoy.",
    grammarExplanation: "Necesito uses the first-person singular present tense.",
    ttsText: "Necesito estudiar hoy.",
    status: "review",
    createdAt: "2026-05-06T12:00:00.000Z",
    updatedAt: "2026-05-06T12:00:00.000Z",
    ...overrides
  };
}

describe("SidePanelApp", () => {
  afterEach(() => {
    cleanup();
  });

  it("submits manual study input and renders the translation result", async () => {
    const user = userEvent.setup();
    const result = createStudyResult({
      spanishTranslation: "Quiero practicar mas.",
      grammarExplanation: "Quiero is first-person singular present tense."
    });

    const onTranslate = vi.fn<() => Promise<StudyResult>>().mockResolvedValue(result);

    render(
      <SidePanelApp
        records={[]}
        onTranslate={onTranslate}
        onSave={vi.fn()}
        onUpdateStatus={vi.fn()}
        onSpeak={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText("Study input"), "I want to practice more.");
    await user.click(screen.getByRole("button", { name: "Translate and explain" }));

    expect(onTranslate).toHaveBeenCalledWith("I want to practice more.");
    expect(await screen.findByText("Quiero practicar mas.")).toBeInTheDocument();
    expect(screen.getByText("Quiero is first-person singular present tense.")).toBeInTheDocument();
  });

  it("renders study history records", () => {
    render(
      <SidePanelApp
        records={[
          createStudyRecord(),
          createStudyRecord({
            id: "record-2",
            sourceText: "See you tomorrow.",
            spanishTranslation: "Nos vemos manana.",
            grammarExplanation: "Nos vemos is a common present-tense farewell.",
            ttsText: "Nos vemos manana.",
            status: "mastered"
          })
        ]}
        onTranslate={vi.fn()}
        onSave={vi.fn()}
        onUpdateStatus={vi.fn()}
        onSpeak={vi.fn()}
      />
    );

    expect(screen.getByText("Study history")).toBeInTheDocument();
    expect(screen.getByText("I need to study today.")).toBeInTheDocument();
    expect(screen.getByText("See you tomorrow.")).toBeInTheDocument();
    expect(screen.getByText("mastered")).toBeInTheDocument();
  });

  it("adds a saved result to the visible history immediately", async () => {
    const user = userEvent.setup();
    const result = createStudyResult();
    const savedRecord = createStudyRecord({
      id: "saved-1",
      sourceText: "I need to study today."
    });
    const onSave = vi.fn<() => Promise<StudyRecord>>().mockResolvedValue(savedRecord);

    render(
      <SidePanelApp
        records={[]}
        onTranslate={vi.fn<() => Promise<StudyResult>>().mockResolvedValue(result)}
        onSave={onSave}
        onUpdateStatus={vi.fn()}
        onSpeak={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText("Study input"), "I need to study today.");
    await user.click(screen.getByRole("button", { name: "Translate and explain" }));
    await user.click(await screen.findByRole("button", { name: "Save to history" }));

    expect(onSave).toHaveBeenCalled();
    expect(screen.getAllByText("I need to study today.")).toHaveLength(2);
    expect(screen.getAllByText("Necesito estudiar hoy.")).toHaveLength(2);
  });

  it("updates history after toggling a record status", async () => {
    const user = userEvent.setup();
    const record = createStudyRecord();
    const updatedRecord = createStudyRecord({ status: "mastered" });

    render(
      <SidePanelApp
        records={[record]}
        onTranslate={vi.fn()}
        onSave={vi.fn()}
        onUpdateStatus={vi.fn<() => Promise<StudyRecord[]>>().mockResolvedValue([updatedRecord])}
        onSpeak={vi.fn()}
      />
    );

    await user.click(screen.getByRole("button", { name: "Mark as mastered" }));

    expect(screen.getByText("mastered")).toBeInTheDocument();
  });
});
