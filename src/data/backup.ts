import type { AppData } from "../types";
import { isTauri } from "./persist";

export async function exportBackup(data: AppData): Promise<string | null> {
  const json = JSON.stringify(data, null, 2);
  const filename = `listget-backup-${new Date().toISOString().slice(0, 10)}.json`;

  if (isTauri) {
    const { save } = await import("@tauri-apps/plugin-dialog");
    const { writeTextFile } = await import("@tauri-apps/plugin-fs");
    const path = await save({
      defaultPath: filename,
      filters: [{ name: "ListGet backup", extensions: ["json"] }],
    });
    if (!path) return null;
    await writeTextFile(path, json);
    return path;
  }

  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  return filename;
}

export async function importBackup(): Promise<AppData | null> {
  if (isTauri) {
    const { open } = await import("@tauri-apps/plugin-dialog");
    const { readTextFile } = await import("@tauri-apps/plugin-fs");
    const path = await open({
      multiple: false,
      filters: [{ name: "ListGet backup", extensions: ["json"] }],
    });
    if (!path || Array.isArray(path)) return null;
    const text = await readTextFile(path);
    return JSON.parse(text) as AppData;
  }

  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      const reader = new FileReader();
      reader.onload = () => resolve(JSON.parse(String(reader.result)) as AppData);
      reader.readAsText(file);
    };
    input.click();
  });
}
