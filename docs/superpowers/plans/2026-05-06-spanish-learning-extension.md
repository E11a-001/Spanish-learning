# Spanish Learning Chrome Extension Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Chrome Manifest V3 extension that translates selected Chinese or English text into Spanish, explains grammar, plays pronunciation, and stores local study history.

**Architecture:** Use a Vite + React + TypeScript Chrome extension with a content-script card for page selections, a side panel for manual study and history, an options page for API settings, and a background service worker that owns AI calls and persistence. Keep AI, storage, and speech logic behind focused modules so the local-first V1 can later grow into a sync-ready product without rewriting the UI.

**Tech Stack:** Chrome Manifest V3, Vite, React, TypeScript, @crxjs/vite-plugin, Vitest, Testing Library

---

## File Map

### Root Build And Tooling

- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `manifest.config.ts`
- Create: `.gitignore`

Responsibilities:

- Define extension build and test scripts
- Configure CRXJS manifest generation
- Set up TypeScript and Vitest

### Shared Domain And Services

- Create: `src/lib/types.ts`
- Create: `src/lib/messages.ts`
- Create: `src/lib/settings.ts`
- Create: `src/lib/storage/study-record-store.ts`
- Create: `src/lib/ai/spanish-learning-client.ts`
- Create: `src/lib/ai/parse-ai-response.ts`
- Create: `src/lib/speech/speak-spanish.ts`
- Create: `src/lib/utils/time.ts`
- Create: `src/lib/utils/id.ts`

Responsibilities:

- Define stable data contracts
- Isolate AI request and validation logic
- Encapsulate local persistence and browser speech

### Extension Entry Points

- Create: `src/background/index.ts`
- Create: `src/content/index.tsx`
- Create: `src/content/selection.ts`
- Create: `src/content/inject-root.ts`
- Create: `src/content/components/SelectionCard.tsx`
- Create: `src/sidepanel/index.html`
- Create: `src/sidepanel/main.tsx`
- Create: `src/sidepanel/App.tsx`
- Create: `src/options/index.html`
- Create: `src/options/main.tsx`
- Create: `src/options/App.tsx`

Responsibilities:

- Background worker coordinates requests and storage
- Content script owns selection-driven study UI
- Side panel owns manual input and study history
- Options page owns API configuration

### Tests

- Create: `tests/lib/parse-ai-response.test.ts`
- Create: `tests/lib/spanish-learning-client.test.ts`
- Create: `tests/lib/study-record-store.test.ts`
- Create: `tests/lib/settings.test.ts`
- Create: `tests/lib/speak-spanish.test.ts`
- Create: `tests/setup.ts`
- Create: `tests/sidepanel/app.test.tsx`
- Create: `tests/content/selection.test.ts`
- Create: `tests/background/index.test.ts`

Responsibilities:

- Lock parsing, persistence, settings, speech, and core UI state transitions

## Task 1: Scaffold The Extension Workspace

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `manifest.config.ts`
- Create: `.gitignore`

- [ ] **Step 1: Write the failing build-shape test as a file inventory checklist**

Create `docs/implementation-checklists/bootstrap-checklist.md`:

```md
# Bootstrap Checklist

- package.json exists with build, dev, and test scripts
- manifest.config.ts exports a Manifest V3 config
- tsconfig.json enables React JSX and Chrome extension code
- vite.config.ts enables React and CRXJS
```

- [ ] **Step 2: Verify the repo does not yet satisfy the checklist**

Run: `find . -maxdepth 2 -type f | sort`
Expected: output does not include `package.json`, `tsconfig.json`, `vite.config.ts`, or `manifest.config.ts`

- [ ] **Step 3: Create the minimal build files**

`package.json`

```json
{
  "name": "spanish-learning-extension",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@crxjs/vite-plugin": "^2.0.0-beta.26",
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.0.1",
    "@testing-library/user-event": "^14.5.2",
    "@types/chrome": "^0.0.280",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "jsdom": "^25.0.1",
    "typescript": "^5.6.3",
    "vite": "^5.4.10",
    "vitest": "^2.1.4"
  }
}
```

`tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["DOM", "DOM.Iterable", "ES2022"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "types": ["chrome", "vitest/globals"],
    "allowSyntheticDefaultImports": true
  },
  "include": ["src", "tests", "manifest.config.ts", "vite.config.ts"]
}
```

`vite.config.ts`

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { crx } from "@crxjs/vite-plugin";
import manifest from "./manifest.config";

export default defineConfig({
  plugins: [react(), crx({ manifest })],
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"]
  }
});
```

`manifest.config.ts`

```ts
import { defineManifest } from "@crxjs/vite-plugin";

export default defineManifest({
  manifest_version: 3,
  name: "Spanish Learning Helper",
  version: "0.1.0",
  permissions: ["storage", "sidePanel"],
  host_permissions: ["https://*/*", "http://*/*"],
  background: {
    service_worker: "src/background/index.ts",
    type: "module"
  },
  action: {
    default_title: "Spanish Learning Helper"
  },
  options_page: "src/options/index.html",
  side_panel: {
    default_path: "src/sidepanel/index.html"
  },
  content_scripts: [
    {
      matches: ["https://*/*", "http://*/*"],
      js: ["src/content/index.tsx"]
    }
  ]
});
```

`.gitignore`

```gitignore
node_modules
dist
coverage
```

- [ ] **Step 4: Run typecheck-first build validation**

Run: `npm test`
Expected: FAIL because `tests/setup.ts` and source files do not exist yet

- [ ] **Step 5: Commit the scaffold baseline**

```bash
git add package.json tsconfig.json vite.config.ts manifest.config.ts .gitignore docs/implementation-checklists/bootstrap-checklist.md
git commit -m "Create the Chrome extension toolchain baseline"
```

## Task 2: Define Shared Types, IDs, And Message Contracts

**Files:**
- Create: `src/lib/types.ts`
- Create: `src/lib/messages.ts`
- Create: `src/lib/utils/id.ts`
- Create: `src/lib/utils/time.ts`
- Test: `tests/lib/parse-ai-response.test.ts`

- [ ] **Step 1: Write the failing contract test**

Create `tests/lib/parse-ai-response.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { parseAiResponse } from "../../src/lib/ai/parse-ai-response";

describe("parseAiResponse", () => {
  it("returns a validated study result", () => {
    const result = parseAiResponse(
      JSON.stringify({
        sourceLanguage: "en",
        spanishTranslation: "Necesito practicar espanol todos los dias.",
        grammarExplanation: "Necesito is first person singular present tense.",
        ttsText: "Necesito practicar espanol todos los dias."
      })
    );

    expect(result.sourceLanguage).toBe("en");
    expect(result.spanishTranslation).toContain("Necesito");
  });
});
```

- [ ] **Step 2: Run the focused test to confirm missing modules**

Run: `npm test -- tests/lib/parse-ai-response.test.ts`
Expected: FAIL with module resolution errors for `parse-ai-response`

- [ ] **Step 3: Create the shared contracts and utilities**

`src/lib/types.ts`

```ts
export type SourceLanguage = "auto" | "zh" | "en";
export type LearningStatus = "review" | "mastered";

export type StudyResult = {
  sourceLanguage: SourceLanguage;
  spanishTranslation: string;
  grammarExplanation: string;
  ttsText: string;
};

export type StudyRecord = StudyResult & {
  id: string;
  sourceText: string;
  status: LearningStatus;
  createdAt: string;
  updatedAt: string;
  contextUrl?: string;
  engineMeta?: {
    provider?: string;
    model?: string;
    promptVersion?: string;
  };
};

export type ExtensionSettings = {
  apiKey: string;
  apiEndpoint: string;
  model: string;
  sourceLanguagePreference: SourceLanguage;
};
```

`src/lib/messages.ts`

```ts
import type { StudyRecord, StudyResult } from "./types";

export type TranslateSelectionMessage = {
  type: "translate-selection";
  payload: {
    sourceText: string;
    contextUrl?: string;
  };
};

export type SaveStudyRecordMessage = {
  type: "save-study-record";
  payload: {
    sourceText: string;
    result: StudyResult;
    contextUrl?: string;
  };
};

export type UpdateStudyStatusMessage = {
  type: "update-study-status";
  payload: {
    id: string;
    status: StudyRecord["status"];
  };
};
```

`src/lib/utils/id.ts`

```ts
export function createId(): string {
  return crypto.randomUUID();
}
```

`src/lib/utils/time.ts`

```ts
export function nowIso(): string {
  return new Date().toISOString();
}
```

`src/lib/ai/parse-ai-response.ts`

```ts
import type { StudyResult, SourceLanguage } from "../types";

const VALID_SOURCE_LANGUAGES: SourceLanguage[] = ["auto", "zh", "en"];

export function parseAiResponse(raw: string): StudyResult {
  const parsed = JSON.parse(raw) as Partial<StudyResult>;

  if (!parsed.sourceLanguage || !VALID_SOURCE_LANGUAGES.includes(parsed.sourceLanguage)) {
    throw new Error("Invalid source language");
  }

  if (!parsed.spanishTranslation || !parsed.grammarExplanation || !parsed.ttsText) {
    throw new Error("Incomplete AI response");
  }

  return {
    sourceLanguage: parsed.sourceLanguage,
    spanishTranslation: parsed.spanishTranslation,
    grammarExplanation: parsed.grammarExplanation,
    ttsText: parsed.ttsText
  };
}
```

- [ ] **Step 4: Run the contract test again**

Run: `npm test -- tests/lib/parse-ai-response.test.ts`
Expected: PASS

- [ ] **Step 5: Commit the shared contracts**

```bash
git add src/lib/types.ts src/lib/messages.ts src/lib/utils/id.ts src/lib/utils/time.ts src/lib/ai/parse-ai-response.ts tests/lib/parse-ai-response.test.ts
git commit -m "Define shared study-result contracts"
```

## Task 3: Add Settings Persistence And Validation

**Files:**
- Create: `src/lib/settings.ts`
- Test: `tests/lib/settings.test.ts`

- [ ] **Step 1: Write the failing settings test**

Create `tests/lib/settings.test.ts`:

```ts
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getSettings, saveSettings } from "../../src/lib/settings";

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

    expect(storageArea.set).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run the settings test to confirm the module is missing**

Run: `npm test -- tests/lib/settings.test.ts`
Expected: FAIL with module resolution error for `src/lib/settings`

- [ ] **Step 3: Implement settings storage**

`src/lib/settings.ts`

```ts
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
```

- [ ] **Step 4: Run the settings test again**

Run: `npm test -- tests/lib/settings.test.ts`
Expected: PASS

- [ ] **Step 5: Commit the settings layer**

```bash
git add src/lib/settings.ts tests/lib/settings.test.ts
git commit -m "Add local extension settings storage"
```

## Task 4: Implement Local Study Record Storage

**Files:**
- Create: `src/lib/storage/study-record-store.ts`
- Test: `tests/lib/study-record-store.test.ts`

- [ ] **Step 1: Write the failing storage test**

Create `tests/lib/study-record-store.test.ts`:

```ts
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
});
```

- [ ] **Step 2: Run the storage test to confirm the module is missing**

Run: `npm test -- tests/lib/study-record-store.test.ts`
Expected: FAIL with module resolution error for `study-record-store`

- [ ] **Step 3: Implement the store**

`src/lib/storage/study-record-store.ts`

```ts
import { createId } from "../utils/id";
import { nowIso } from "../utils/time";
import type { LearningStatus, StudyRecord, StudyResult } from "../types";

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
    const next = records.map((record) =>
      record.id === id ? { ...record, status, updatedAt: nowIso() } : record
    );
    await chrome.storage.local.set({ [STORAGE_KEY]: next });
    return next;
  }

  return { list, save, updateStatus };
}
```

- [ ] **Step 4: Run the storage test again**

Run: `npm test -- tests/lib/study-record-store.test.ts`
Expected: PASS

- [ ] **Step 5: Commit the storage abstraction**

```bash
git add src/lib/storage/study-record-store.ts tests/lib/study-record-store.test.ts
git commit -m "Add local study record storage"
```

## Task 5: Implement AI Client And Response Validation

**Files:**
- Create: `src/lib/ai/spanish-learning-client.ts`
- Modify: `src/lib/ai/parse-ai-response.ts`
- Test: `tests/lib/parse-ai-response.test.ts`

- [ ] **Step 1: Extend the failing AI validation tests**

Append to `tests/lib/parse-ai-response.test.ts`:

```ts
it("throws when required fields are missing", () => {
  expect(() => parseAiResponse(JSON.stringify({ sourceLanguage: "en" }))).toThrow(
    "Incomplete AI response"
  );
});
```

Create `tests/lib/spanish-learning-client.test.ts`:

```ts
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createSpanishLearningClient } from "../../src/lib/ai/spanish-learning-client";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
});

describe("createSpanishLearningClient", () => {
  it("sends a JSON-only prompt and returns parsed study data", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                sourceLanguage: "zh",
                spanishTranslation: "Necesito practicar espanol todos los dias.",
                grammarExplanation: "Necesito is first person singular present tense.",
                ttsText: "Necesito practicar espanol todos los dias."
              })
            }
          }
        ]
      })
    } as Response);

    const client = createSpanishLearningClient({
      apiKey: "key",
      apiEndpoint: "https://api.openai.com/v1/chat/completions",
      model: "gpt-4.1-mini",
      sourceLanguagePreference: "auto"
    });

    const result = await client.translate("I need to practice every day.");

    expect(result.sourceLanguage).toBe("zh");
    expect(result.grammarExplanation).toContain("present");
  });
});
```

- [ ] **Step 2: Run the new AI client test**

Run: `npm test -- tests/lib/spanish-learning-client.test.ts`
Expected: FAIL because `src/lib/ai/spanish-learning-client.ts` does not exist

- [ ] **Step 3: Implement the client**

`src/lib/ai/spanish-learning-client.ts`

```ts
import { parseAiResponse } from "./parse-ai-response";
import type { ExtensionSettings, StudyResult } from "../types";

export function createSpanishLearningClient(settings: ExtensionSettings) {
  return {
    async translate(sourceText: string): Promise<StudyResult> {
      const response = await fetch(settings.apiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${settings.apiKey}`
        },
        body: JSON.stringify({
          model: settings.model,
          messages: [
            {
              role: "system",
              content:
                "Return valid JSON only with sourceLanguage, spanishTranslation, grammarExplanation, and ttsText. Translate Chinese or English into natural Spanish and explain the grammar for a learner."
            },
            {
              role: "user",
              content: sourceText
            }
          ]
        })
      });

      if (!response.ok) {
        throw new Error("AI request failed");
      }

      const payload = await response.json();
      const content = payload.choices?.[0]?.message?.content;

      if (typeof content !== "string") {
        throw new Error("AI response content missing");
      }

      return parseAiResponse(content);
    }
  };
}
```

- [ ] **Step 4: Run the AI tests**

Run: `npm test -- tests/lib/parse-ai-response.test.ts tests/lib/spanish-learning-client.test.ts`
Expected: PASS

- [ ] **Step 5: Commit the AI client**

```bash
git add src/lib/ai/parse-ai-response.ts src/lib/ai/spanish-learning-client.ts tests/lib/parse-ai-response.test.ts tests/lib/spanish-learning-client.test.ts
git commit -m "Add the AI translation client"
```

## Task 6: Add Browser Speech Playback

**Files:**
- Create: `src/lib/speech/speak-spanish.ts`
- Test: `tests/lib/speak-spanish.test.ts`

- [ ] **Step 1: Write the failing speech test**

Create `tests/lib/speak-spanish.test.ts`:

```ts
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
    vi.stubGlobal("SpeechSynthesisUtterance", class {
      lang = "";
      text = "";
      constructor(text: string) {
        this.text = text;
      }
    });

    speakSpanish("Hola");

    expect(speak).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Run the speech test**

Run: `npm test -- tests/lib/speak-spanish.test.ts`
Expected: FAIL with module resolution error for `speak-spanish`

- [ ] **Step 3: Implement the speech helper**

`src/lib/speech/speak-spanish.ts`

```ts
export function canSpeakSpanish(): boolean {
  return speechSynthesis.getVoices().some((voice) => voice.lang.toLowerCase().startsWith("es"));
}

export function speakSpanish(text: string): void {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "es-ES";
  speechSynthesis.speak(utterance);
}
```

- [ ] **Step 4: Run the speech test again**

Run: `npm test -- tests/lib/speak-spanish.test.ts`
Expected: PASS

- [ ] **Step 5: Commit the speech layer**

```bash
git add src/lib/speech/speak-spanish.ts tests/lib/speak-spanish.test.ts
git commit -m "Add browser-native Spanish speech playback"
```

## Task 7: Build The Background Worker

**Files:**
- Create: `src/background/index.ts`
- Modify: `src/lib/messages.ts`
- Test: `tests/background/index.test.ts`

- [ ] **Step 1: Write the failing background orchestration test**

Create `tests/background/index.test.ts`:

```ts
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createMessageHandler } from "../../src/background/index";

const translate = vi.fn();
const save = vi.fn();
const list = vi.fn();
const updateStatus = vi.fn();

beforeEach(() => {
  translate.mockReset();
  save.mockReset();
  list.mockReset();
  updateStatus.mockReset();
});

describe("createMessageHandler", () => {
  it("translates selected text", async () => {
    translate.mockResolvedValue({
      sourceLanguage: "en",
      spanishTranslation: "Necesito practicar espanol todos los dias.",
      grammarExplanation: "Necesito is first person present.",
      ttsText: "Necesito practicar espanol todos los dias."
    });

    const handler = createMessageHandler({
      translate,
      save,
      list,
      updateStatus
    });

    const result = await handler({
      type: "translate-selection",
      payload: { sourceText: "I need to practice every day." }
    });

    expect(result.spanishTranslation).toContain("Necesito");
  });
});
```

- [ ] **Step 2: Run the background test**

Run: `npm test -- tests/background/index.test.ts`
Expected: FAIL with module resolution errors for `src/background/index`

- [ ] **Step 3: Implement the background handler and runtime registration**

`src/lib/messages.ts`

```ts
import type { StudyRecord, StudyResult } from "./types";

export type Message =
  | {
      type: "translate-selection";
      payload: { sourceText: string; contextUrl?: string };
    }
  | {
      type: "save-study-record";
      payload: { sourceText: string; result: StudyResult; contextUrl?: string };
    }
  | {
      type: "list-study-records";
    }
  | {
      type: "update-study-status";
      payload: { id: string; status: StudyRecord["status"] };
    };
```

`src/background/index.ts`

```ts
import { createSpanishLearningClient } from "../lib/ai/spanish-learning-client";
import { getSettings, validateSettings } from "../lib/settings";
import { createStudyRecordStore } from "../lib/storage/study-record-store";
import type { Message } from "../lib/messages";

export function createMessageHandler(deps: {
  translate: (sourceText: string) => Promise<unknown>;
  save: (payload: { sourceText: string; result: any; contextUrl?: string }) => Promise<unknown>;
  list: () => Promise<unknown>;
  updateStatus: (id: string, status: "review" | "mastered") => Promise<unknown>;
}) {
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
```

- [ ] **Step 4: Run the background test again**

Run: `npm test -- tests/background/index.test.ts`
Expected: PASS

- [ ] **Step 5: Commit the background worker**

```bash
git add src/background/index.ts src/lib/messages.ts tests/background/index.test.ts
git commit -m "Add background message orchestration"
```

## Task 8: Build The Side Panel And Options UI

**Files:**
- Create: `src/sidepanel/index.html`
- Create: `src/sidepanel/main.tsx`
- Create: `src/sidepanel/App.tsx`
- Create: `src/options/index.html`
- Create: `src/options/main.tsx`
- Create: `src/options/App.tsx`
- Test: `tests/sidepanel/app.test.tsx`

- [ ] **Step 1: Write the failing side panel UI test**

Create `tests/setup.ts`:

```ts
import "@testing-library/jest-dom";
```

Create `tests/sidepanel/app.test.tsx`:

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SidePanelApp } from "../../src/sidepanel/App";

describe("SidePanelApp", () => {
  it("submits manual study text", async () => {
    const onTranslate = vi.fn().mockResolvedValue({
      sourceLanguage: "en",
      spanishTranslation: "Necesito practicar espanol todos los dias.",
      grammarExplanation: "Necesito is first person present.",
      ttsText: "Necesito practicar espanol todos los dias."
    });

    render(
      <SidePanelApp
        records={[]}
        onTranslate={onTranslate}
        onSave={vi.fn().mockResolvedValue(null)}
        onUpdateStatus={vi.fn().mockResolvedValue([])}
        onSpeak={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText("Study input"), {
      target: { value: "I need to practice every day." }
    });
    fireEvent.click(screen.getByRole("button", { name: "Translate and explain" }));

    expect(onTranslate).toHaveBeenCalledWith("I need to practice every day.");
  });
});
```

- [ ] **Step 2: Run the side panel test**

Run: `npm test -- tests/sidepanel/app.test.tsx`
Expected: FAIL because `src/sidepanel/App.tsx` does not exist

- [ ] **Step 3: Implement side panel and options UIs**

`src/sidepanel/App.tsx`

```tsx
import { useState } from "react";
import type { StudyRecord, StudyResult } from "../lib/types";

type Props = {
  records: StudyRecord[];
  onTranslate: (sourceText: string) => Promise<StudyResult>;
  onSave: (sourceText: string, result: StudyResult) => Promise<StudyRecord>;
  onUpdateStatus: (id: string, status: StudyRecord["status"]) => Promise<StudyRecord[]>;
  onSpeak: (text: string) => void;
};

export function SidePanelApp({ records, onTranslate, onSave, onUpdateStatus, onSpeak }: Props) {
  const [sourceText, setSourceText] = useState("");
  const [result, setResult] = useState<StudyResult | null>(null);
  const [history, setHistory] = useState(records);

  async function handleSubmit() {
    const nextResult = await onTranslate(sourceText);
    setResult(nextResult);
  }

  async function handleSave() {
    if (!result) return;
    const savedRecord = await onSave(sourceText, result);
    setHistory((current) => [savedRecord, ...current]);
  }

  async function handleToggleStatus(record: StudyRecord) {
    const nextStatus = record.status === "review" ? "mastered" : "review";
    const nextHistory = await onUpdateStatus(record.id, nextStatus);
    setHistory(nextHistory);
  }

  return (
    <main>
      <label>
        Study input
        <textarea value={sourceText} onChange={(event) => setSourceText(event.target.value)} />
      </label>
      <button onClick={handleSubmit}>Translate and explain</button>

      {result ? (
        <section>
          <h2>Spanish</h2>
          <p>{result.spanishTranslation}</p>
          <h3>Grammar</h3>
          <p>{result.grammarExplanation}</p>
          <button onClick={() => onSpeak(result.ttsText)}>Play pronunciation</button>
          <button onClick={handleSave}>Save to history</button>
        </section>
      ) : null}

      <section>
        <h2>Study history</h2>
        <ul>
          {history.map((record) => (
            <li key={record.id}>
              <strong>{record.sourceText}</strong>
              <p>{record.spanishTranslation}</p>
              <button onClick={() => onSpeak(record.ttsText)}>Play</button>
              <button onClick={() => handleToggleStatus(record)}>
                Mark as {record.status === "review" ? "mastered" : "review"}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
```

`src/options/App.tsx`

```tsx
import { useState } from "react";
import type { ExtensionSettings } from "../lib/types";

type Props = {
  initialSettings: ExtensionSettings;
  onSave: (settings: ExtensionSettings) => Promise<void>;
};

export function OptionsApp({ initialSettings, onSave }: Props) {
  const [settings, setSettings] = useState(initialSettings);

  return (
    <main>
      <label>
        API key
        <input
          value={settings.apiKey}
          onChange={(event) => setSettings({ ...settings, apiKey: event.target.value })}
        />
      </label>
      <label>
        API endpoint
        <input
          value={settings.apiEndpoint}
          onChange={(event) => setSettings({ ...settings, apiEndpoint: event.target.value })}
        />
      </label>
      <label>
        Model
        <input
          value={settings.model}
          onChange={(event) => setSettings({ ...settings, model: event.target.value })}
        />
      </label>
      <button onClick={() => onSave(settings)}>Save settings</button>
    </main>
  );
}
```

`src/sidepanel/main.tsx`

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { SidePanelApp } from "./App";
import { speakSpanish } from "../lib/speech/speak-spanish";

async function sendMessage(message: unknown) {
  const response = await chrome.runtime.sendMessage(message);
  if (!response.ok) {
    throw new Error(response.error);
  }
  return response.data;
}

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <SidePanelApp
      records={[]}
      onTranslate={(sourceText) =>
        sendMessage({ type: "translate-selection", payload: { sourceText } })
      }
      onSave={(sourceText, result) =>
        sendMessage({ type: "save-study-record", payload: { sourceText, result } })
      }
      onUpdateStatus={(id, status) =>
        sendMessage({ type: "update-study-status", payload: { id, status } })
      }
      onSpeak={speakSpanish}
    />
  </React.StrictMode>
);
```

`src/sidepanel/index.html`

```html
<!doctype html>
<html lang="en">
  <body>
    <div id="root"></div>
    <script type="module" src="./main.tsx"></script>
  </body>
</html>
```

`src/options/main.tsx`

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { OptionsApp } from "./App";
import { getSettings, saveSettings } from "../lib/settings";

async function bootstrap() {
  const settings = await getSettings();

  ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
    <React.StrictMode>
      <OptionsApp initialSettings={settings} onSave={saveSettings} />
    </React.StrictMode>
  );
}

void bootstrap();
```

`src/options/index.html`

```html
<!doctype html>
<html lang="en">
  <body>
    <div id="root"></div>
    <script type="module" src="./main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 4: Run the side panel test again**

Run: `npm test -- tests/sidepanel/app.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit the panel and settings UI**

```bash
git add src/sidepanel src/options tests/setup.ts tests/sidepanel/app.test.tsx
git commit -m "Build the side panel and settings pages"
```

## Task 9: Build The Selection Card Content Script

**Files:**
- Create: `src/content/index.tsx`
- Create: `src/content/selection.ts`
- Create: `src/content/inject-root.ts`
- Create: `src/content/components/SelectionCard.tsx`
- Test: `tests/content/selection.test.ts`

- [ ] **Step 1: Write the failing selection behavior test**

Create `tests/content/selection.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { getSelectedText } from "../../src/content/selection";

describe("getSelectedText", () => {
  it("returns trimmed selection text", () => {
    const selection = {
      toString: () => "  hello world  "
    } as Selection;

    expect(getSelectedText(selection)).toBe("hello world");
  });
});
```

- [ ] **Step 2: Run the selection test**

Run: `npm test -- tests/content/selection.test.ts`
Expected: FAIL because `src/content/selection.ts` does not exist

- [ ] **Step 3: Implement selection helpers and card UI**

`src/content/selection.ts`

```ts
export function getSelectedText(selection: Selection | null): string {
  return selection?.toString().trim() ?? "";
}

export function getSelectionRect(selection: Selection | null): DOMRect | null {
  if (!selection || selection.rangeCount === 0) {
    return null;
  }

  return selection.getRangeAt(0).getBoundingClientRect();
}
```

`src/content/inject-root.ts`

```ts
export function injectRoot(): HTMLElement {
  const root = document.createElement("div");
  root.id = "spanish-learning-extension-root";
  document.body.appendChild(root);
  return root;
}
```

`src/content/components/SelectionCard.tsx`

```tsx
import type { StudyResult } from "../../lib/types";

type Props = {
  sourceText: string;
  result: StudyResult | null;
  loading: boolean;
  error: string | null;
  top: number;
  left: number;
  onTranslate: () => void;
  onSave: () => void;
  onSpeak: () => void;
  onClose: () => void;
};

export function SelectionCard({
  sourceText,
  result,
  loading,
  error,
  top,
  left,
  onTranslate,
  onSave,
  onSpeak,
  onClose
}: Props) {
  return (
    <section style={{ position: "fixed", top, left, zIndex: 2147483647, width: 320 }}>
      <button onClick={onClose}>Close</button>
      <p>{sourceText}</p>
      {!result ? <button onClick={onTranslate}>Translate and explain</button> : null}
      {loading ? <p>Loading...</p> : null}
      {error ? <p>{error}</p> : null}
      {result ? (
        <>
          <h2>Spanish</h2>
          <p>{result.spanishTranslation}</p>
          <h3>Grammar</h3>
          <p>{result.grammarExplanation}</p>
          <button onClick={onSpeak}>Play pronunciation</button>
          <button onClick={onSave}>Save to history</button>
        </>
      ) : null}
    </section>
  );
}
```

`src/content/index.tsx`

```tsx
import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { SelectionCard } from "./components/SelectionCard";
import { injectRoot } from "./inject-root";
import { getSelectedText, getSelectionRect } from "./selection";
import { speakSpanish } from "../lib/speech/speak-spanish";
import type { StudyResult } from "../lib/types";

function ContentApp() {
  const [sourceText, setSourceText] = useState("");
  const [result, setResult] = useState<StudyResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [position, setPosition] = useState({ top: 0, left: 0, visible: false });

  useEffect(() => {
    function handleMouseUp() {
      const selection = window.getSelection();
      const selectedText = getSelectedText(selection);
      const rect = getSelectionRect(selection);

      if (!selectedText || !rect) {
        return;
      }

      setSourceText(selectedText);
      setResult(null);
      setError(null);
      setPosition({
        top: rect.bottom + 8,
        left: rect.left,
        visible: true
      });
    }

    document.addEventListener("mouseup", handleMouseUp);
    return () => document.removeEventListener("mouseup", handleMouseUp);
  }, []);

  async function handleTranslate() {
    setLoading(true);
    setError(null);

    const response = await chrome.runtime.sendMessage({
      type: "translate-selection",
      payload: { sourceText, contextUrl: window.location.href }
    });

    setLoading(false);

    if (!response.ok) {
      setError(response.error);
      return;
    }

    setResult(response.data);
  }

  async function handleSave() {
    if (!result) return;
    await chrome.runtime.sendMessage({
      type: "save-study-record",
      payload: { sourceText, result, contextUrl: window.location.href }
    });
  }

  if (!position.visible) {
    return null;
  }

  return (
    <SelectionCard
      sourceText={sourceText}
      result={result}
      loading={loading}
      error={error}
      top={position.top}
      left={position.left}
      onTranslate={handleTranslate}
      onSave={handleSave}
      onSpeak={() => (result ? speakSpanish(result.ttsText) : undefined)}
      onClose={() => setPosition((current) => ({ ...current, visible: false }))}
    />
  );
}

ReactDOM.createRoot(injectRoot()).render(
  <React.StrictMode>
    <ContentApp />
  </React.StrictMode>
);
```

- [ ] **Step 4: Run the selection test again**

Run: `npm test -- tests/content/selection.test.ts`
Expected: PASS

- [ ] **Step 5: Commit the content-script flow**

```bash
git add src/content tests/content/selection.test.ts
git commit -m "Add selection-triggered study card"
```

## Task 10: Integrate History Loading And End-To-End Verification

**Files:**
- Modify: `src/sidepanel/main.tsx`
- Modify: `src/sidepanel/App.tsx`
- Modify: `src/background/index.ts`
- Test: `tests/sidepanel/app.test.tsx`

- [ ] **Step 1: Extend the failing side panel history test**

Append to `tests/sidepanel/app.test.tsx`:

```tsx
it("renders study history entries", () => {
  render(
    <SidePanelApp
      records={[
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
      ]}
      onTranslate={vi.fn()}
      onSave={vi.fn().mockResolvedValue(null)}
      onUpdateStatus={vi.fn().mockResolvedValue([])}
      onSpeak={vi.fn()}
    />
  );

  expect(screen.getByText("hola")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the side panel test**

Run: `npm test -- tests/sidepanel/app.test.tsx`
Expected: PASS for rendering history, but the actual side panel entrypoint still lacks initial history loading and in-session history refresh

- [ ] **Step 3: Wire history loading into the side panel**

Update `src/sidepanel/main.tsx`:

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { SidePanelApp } from "./App";
import { speakSpanish } from "../lib/speech/speak-spanish";
import type { StudyRecord } from "../lib/types";

async function sendMessage(message: unknown) {
  const response = await chrome.runtime.sendMessage(message);
  if (!response.ok) {
    throw new Error(response.error);
  }
  return response.data;
}

async function bootstrap() {
  const records = (await sendMessage({ type: "list-study-records" })) as StudyRecord[];

  ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
    <React.StrictMode>
      <SidePanelApp
        records={records}
        onTranslate={(sourceText) =>
          sendMessage({ type: "translate-selection", payload: { sourceText } })
        }
        onSave={(sourceText, result) =>
          sendMessage({ type: "save-study-record", payload: { sourceText, result } })
        }
        onUpdateStatus={(id, status) =>
          sendMessage({ type: "update-study-status", payload: { id, status } })
        }
        onSpeak={speakSpanish}
      />
    </React.StrictMode>
  );
}

void bootstrap();
```

The `save-study-record` path should return the saved record, and the `update-study-status` path should return the full updated list so the side panel can refresh immediately after user actions.

- [ ] **Step 4: Run the full test suite and build**

Run: `npm test`
Expected: PASS

Run: `npm run build`
Expected: PASS and output includes a generated `dist/` extension bundle

- [ ] **Step 5: Commit the integration pass**

```bash
git add src/sidepanel/main.tsx src/sidepanel/App.tsx src/background/index.ts tests/sidepanel/app.test.tsx
git commit -m "Integrate side panel history loading"
```

## Task 11: Manual Extension QA

**Files:**
- No code changes required unless verification reveals defects

- [ ] **Step 1: Build the extension bundle**

Run: `npm run build`
Expected: PASS and `dist/` contains the extension assets

- [ ] **Step 2: Load the unpacked extension in Chrome**

Manual:

1. Open `chrome://extensions`
2. Enable Developer mode
3. Click `Load unpacked`
4. Select the repo `dist/` directory

Expected: extension loads without manifest errors

- [ ] **Step 3: Verify the page-selection flow**

Manual:

1. Open a normal `http` or `https` page
2. Select a sentence in Chinese or English
3. Confirm the card appears near the selection
4. Click `Translate and explain`

Expected:

- no request before the click
- translation and grammar appear after the click
- save action succeeds

- [ ] **Step 4: Verify side panel, settings, and speech**

Manual:

1. Open the extension side panel
2. Enter text manually and submit it
3. Open options and configure API values
4. Replay pronunciation from both side panel and selection card

Expected:

- manual translation works
- settings persist after reload
- speech button plays when a Spanish voice is available

- [ ] **Step 5: Commit only if QA caused fixes**

```bash
git add <files-fixed-during-qa>
git commit -m "Fix extension QA issues"
```

## Self-Review Notes

### Spec Coverage

- Selection-triggered card flow: Tasks 7, 9, and 11
- Manual side panel flow: Tasks 8, 10, and 11
- AI translation plus grammar explanation: Tasks 2, 5, 7, and 11
- Local settings for API key: Tasks 3, 8, and 11
- Local study history with status updates: Tasks 4, 7, 8, 10, and 11
- Browser-native speech: Tasks 6, 8, 9, and 11
- Local-first architecture with sync-ready boundaries: Tasks 2, 3, 4, 5, and 7

### Placeholder Scan

- No `TODO`, `TBD`, or undefined test steps remain in this plan.
- Each task lists concrete files, commands, and code snippets.

### Type Consistency

- `StudyResult`, `StudyRecord`, `ExtensionSettings`, and message shapes are defined before later tasks depend on them.
- `review` and `mastered` remain the only learning statuses across storage, UI, and background flow.
