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
