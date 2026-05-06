export function injectRoot(): HTMLElement {
  const existingRoot = document.getElementById("spanish-learning-extension-root");

  if (existingRoot) {
    return existingRoot;
  }

  const root = document.createElement("div");
  root.id = "spanish-learning-extension-root";
  document.body.appendChild(root);
  return root;
}
