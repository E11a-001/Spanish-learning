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
