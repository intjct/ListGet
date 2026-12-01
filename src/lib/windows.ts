import { isTauri } from "../data/persist";

export async function openSettingsWindow(): Promise<void> {
  if (isTauri) {
    const { invoke } = await import("@tauri-apps/api/core");
    await invoke("open_settings");
    return;
  }
  window.open("/?view=settings", "listget-settings", "width=460,height=660");
}
