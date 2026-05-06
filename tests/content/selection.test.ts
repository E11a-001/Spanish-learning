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
