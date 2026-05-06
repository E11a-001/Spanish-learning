# Spanish Learning Chrome Extension Design

## Summary

Build a Chrome extension for Spanish learning that supports two primary workflows:

1. Users can select Chinese or English text on a webpage and open a small inline card near the selection.
2. Users can manually enter Chinese or English text in a side panel for a more complete study flow.

The extension translates the input into Spanish, explains the grammar in learner-friendly language, plays Spanish pronunciation through the browser's built-in speech synthesis, and stores study records locally with room for future cloud sync.

## Goals

- Make Spanish learning feel immediate during normal web browsing.
- Support both quick lookups and deeper study sessions.
- Keep the first version local-first and lightweight.
- Preserve a clean upgrade path for future accounts and sync.

## Non-Goals For V1

- User accounts or authentication
- Cloud sync
- Spaced repetition or advanced review algorithms
- Batch import/export
- Whole-page translation
- Multi-target-language support beyond Spanish

## Target Users

- Learners who read Chinese or English content and want to turn it into Spanish study material.
- Users who want short, contextual explanations instead of dictionary-only results.
- Users who want to save useful phrases and revisit them later.

## Supported Platforms

- Chrome desktop for V1
- Chrome Manifest V3 extension architecture

## Core User Flows

### Flow 1: Selection-Based Study

1. The user selects Chinese or English text on a webpage.
2. The extension detects the selection and shows a small floating card near the selected text.
3. The card shows the selected text and a confirmation action such as `Translate and Explain`.
4. Only after the user confirms does the extension send the text to the AI provider.
5. The extension displays:
   - Spanish translation
   - Grammar explanation
   - Play pronunciation action
   - Save to study history action
   - Learning status action: `Review` or `Mastered`
6. If the user saves the item, it is written to local storage and becomes visible in the side panel history.

### Flow 2: Manual Study In Side Panel

1. The user opens the extension side panel from the Chrome toolbar.
2. The side panel contains an input area for Chinese or English text.
3. The user submits the text for translation and explanation.
4. The side panel shows the same structured result as the inline card.
5. The user can play pronunciation, save the item, and mark it as `Review` or `Mastered`.
6. The side panel also shows saved study history for later review.

## Product Decisions

### Input Modes

- Support Chinese and English source input in V1.
- Treat language as `auto`, `zh`, or `en` in internal models.
- Default to automatic source-language handling while keeping room for a future user override.

### Trigger Model For Page Selections

- Detect text selection on supported pages.
- Show an inline card automatically after selection.
- Do not send content to AI automatically.
- Require an explicit user confirmation before any AI request.

### Pronunciation

- Use browser-native speech synthesis for Spanish playback in V1.
- Do not depend on external TTS services in V1.
- If a Spanish voice is unavailable, show a clear disabled state or fallback message.

### Storage Strategy

- Save learning records locally in Chrome storage for V1.
- Wrap storage behind an abstraction so future sync can reuse the same UI and domain logic.
- Design data models so a later cloud-backed implementation can adopt the same record shape with minimal migration work.

## Recommended Technical Approach

V1 should use a local-first extension architecture with an internal service layer that abstracts AI requests and persistence. This keeps initial delivery fast while avoiding a dead-end design.

### Why This Approach

- Faster to ship than building a backend now
- Simpler deployment and testing for the first release
- Easy to evolve into `extension + backend` later
- Keeps the AI and storage concerns behind stable interfaces

## Architecture

### 1. Content Script

Responsibilities:

- Listen for text selection on webpages
- Compute selection bounds and card position
- Render and dismiss the inline study card
- Send user-confirmed requests to the background layer
- Receive structured study results and display them

Constraints:

- Must be resilient across different page layouts
- Must avoid interrupting the page before the user confirms intent
- Must handle pages where script injection is unavailable

### 2. Background Service Worker

Responsibilities:

- Act as the central coordinator for extension requests
- Validate settings before AI calls
- Call the AI provider through a unified service interface
- Read and write study records
- Coordinate messages between content script, side panel, and settings

Constraints:

- Must use Manifest V3 service worker patterns
- Must gracefully recover from request failures and timeouts

### 3. Side Panel

Responsibilities:

- Provide the manual input workflow
- Display translation and grammar explanation results
- Show saved study history
- Allow replay of pronunciation
- Allow learning status updates

Constraints:

- Must support both focused lookups and longer review sessions
- Must remain usable even when there is no active webpage selection

### 4. Speech Layer

Responsibilities:

- Convert Spanish output into spoken audio with `speechSynthesis`
- Provide a consistent play action for both card and side panel

Constraints:

- Voice availability varies by operating system and browser configuration
- Must surface unsupported states clearly

### 5. Storage Abstraction

Responsibilities:

- Provide a single interface for record CRUD operations
- Hide whether data is stored locally or remotely
- Support future sync-ready evolution without coupling UI code to storage implementation

Constraints:

- V1 implementation uses Chrome local storage
- Interface should reserve room for sync metadata later

## Data Model

Each saved learning record should include:

```ts
type LearningStatus = "review" | "mastered";

type StudyRecord = {
  id: string;
  sourceText: string;
  sourceLanguage: "auto" | "zh" | "en";
  spanishTranslation: string;
  grammarExplanation: string;
  ttsText: string;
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
```

### Data Notes

- `id` should be generated locally.
- `updatedAt` helps future sync and status mutation tracking.
- `contextUrl` should be stored only when the entry originated from a webpage selection.
- `engineMeta` helps with observability, prompt changes, and migration later.

## AI Contract

The extension should not rely on free-form model output. It should ask the AI service to return a fixed JSON payload that the UI can validate and render.

Suggested response shape:

```json
{
  "sourceLanguage": "zh",
  "spanishTranslation": "Necesito practicar espanol todos los dias.",
  "grammarExplanation": "Short learner-friendly explanation here.",
  "ttsText": "Necesito practicar espanol todos los dias."
}
```

### AI Prompt Expectations

- Accept Chinese or English input
- Translate into natural Spanish
- Explain grammar in learner-friendly language
- Keep the explanation concise enough for card display but useful enough for study
- Return valid JSON only

### Validation Rules

- Reject or retry malformed JSON
- Reject responses missing translation or explanation
- Preserve the source text even if AI output is incomplete

## Settings

V1 should include a settings screen for:

- API key
- AI provider or endpoint configuration
- Optional model identifier
- Optional source language preference

Settings should be stored locally in the browser. Sensitive values should never be hardcoded into the extension package.

## Error Handling

### Missing API Key

- Show a clear prompt in the card or side panel
- Link or route the user to settings
- Do not silently fail

### AI Request Failure

- Preserve the user input
- Show a retry affordance
- Show a concise error message

### Unsupported Page Context

- If content script cannot run on the current page, show a clear unavailable state through extension UI

### Speech Unavailable

- Disable or hide the play action
- Explain that no Spanish system voice is available

### Invalid AI Response

- Attempt a safe parse path
- If still invalid, show a partial failure message rather than crashing the UI

## Privacy And Trust

- Selection text must not be sent to AI until the user confirms.
- V1 stores study records locally only.
- API credentials remain in browser-local settings.
- The UI should clearly communicate when text will be sent externally.

## UX Notes

### Inline Card

- Must appear close to the selected text
- Must be lightweight and dismissible
- Must show a clear loading state after confirmation
- Must keep actions focused: translate, play, save, status toggle

### Side Panel

- Should prioritize manual entry at the top
- Should display the most recent result prominently
- Should make saved history easy to revisit
- Should support quick status changes without opening a separate screen

## Testing Strategy

### Manual Verification

- Selecting text shows the inline card on supported pages
- No AI request happens before explicit confirmation
- Confirmed requests return translation and grammar explanation
- Spanish playback can be triggered from both entry points
- Saved records persist across browser restarts
- Record status can switch between `Review` and `Mastered`
- Missing API key and failed requests show understandable guidance

### Automated Tests

- Unit tests for AI response validation
- Unit tests for storage abstraction and record mutations
- Unit tests for message passing helpers where practical
- UI tests for side panel state transitions if the chosen stack supports them

## Implementation Scope For V1

The first implementation should include:

- Chrome extension scaffold
- Content script selection handling
- Inline card UI
- Side panel UI
- Background request orchestration
- Local settings storage
- Study record local persistence
- Browser speech playback

The first implementation should exclude:

- Backend service
- Login
- Cloud sync
- Advanced spaced repetition
- Bulk library management tools

## Future Evolution

Planned future upgrades may include:

- Account system
- Cloud sync across devices
- Hybrid local-plus-remote record storage
- More learning states and review scheduling
- Additional target languages
- Richer AI explanations and examples

## Open Risks

- Inline card positioning may vary across complex page layouts.
- Browser speech quality depends on available system voices.
- Direct API usage inside an extension requires careful settings UX and clear user guidance.
- AI JSON formatting reliability will need defensive parsing and testing.

## Delivery Recommendation

Build V1 as a Chrome Manifest V3 extension with:

- automatic selection detection
- user-confirmed AI requests
- a side panel for manual study and history
- local-first persistence
- browser-native Spanish pronunciation

This gives a useful first product quickly while preserving a clean migration path to a backend and cloud sync later.
