import type { StudyRecord, StudyResult } from "./types";

export type Message =
  | {
      type: "translate-selection";
      payload: {
        sourceText: string;
        contextUrl?: string;
      };
    }
  | {
      type: "save-study-record";
      payload: {
        sourceText: string;
        result: StudyResult;
        contextUrl?: string;
      };
    }
  | {
      type: "list-study-records";
    }
  | {
      type: "update-study-status";
      payload: {
        id: string;
        status: StudyRecord["status"];
      };
    };
