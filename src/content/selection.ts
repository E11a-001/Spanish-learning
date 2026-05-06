export function getSelectedText(selection: Selection | null): string {
  return selection?.toString().trim() ?? "";
}

export function getSelectionRect(selection: Selection | null): DOMRect | null {
  if (!selection || selection.rangeCount === 0) {
    return null;
  }

  return selection.getRangeAt(0).getBoundingClientRect();
}
