import { isTauri } from "../data/persist";

export async function netFetch(url: string): Promise<Response> {
  if (isTauri) {
    const { fetch: tauriFetch } = await import("@tauri-apps/plugin-http");
    return tauriFetch(url);
  }
  return window.fetch(url);
}
