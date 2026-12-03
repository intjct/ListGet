import { useEffect, useState } from "react";
import type { Update } from "@tauri-apps/plugin-updater";
import { isTauri } from "../../data/persist";

type State =
  | { step: "idle" | "checking" | "latest" }
  | { step: "available"; update: Update }
  | { step: "installing"; percent: number | null }
  | { step: "error"; text: string; detail: string };

export function UpdatePage() {
  const [version, setVersion] = useState("");
  const [state, setState] = useState<State>({ step: "idle" });
  const busy = state.step === "checking" || state.step === "installing";

  useEffect(() => {
    if (!isTauri) return;
    import("@tauri-apps/api/app").then((app) => app.getVersion()).then(setVersion);
  }, []);

  async function checkNow() {
    setState({ step: "checking" });
    try {
      const { check } = await import("@tauri-apps/plugin-updater");
      const update = await check();
      setState(update ? { step: "available", update } : { step: "latest" });
    } catch (err) {
      console.error("update check failed", err);
      setState({ step: "error", text: "ตรวจหาอัปเดตไม่สำเร็จ ลองเช็กอินเทอร์เน็ตแล้วกดใหม่", detail: String(err) });
    }
  }

  async function install(update: Update) {
    setState({ step: "installing", percent: null });
    try {
      let total = 0;
      let done = 0;
      await update.download((e) => {
        if (e.event === "Started") total = e.data.contentLength ?? 0;
        if (e.event === "Progress") {
          done += e.data.chunkLength;
          if (total) setState({ step: "installing", percent: Math.min(100, Math.round((done / total) * 100)) });
        }
      });
      // The installer ends the process, so keep the widget's place first.
      const { invoke } = await import("@tauri-apps/api/core");
      await invoke("save_window_state");
      await update.install();
      const { relaunch } = await import("@tauri-apps/plugin-process");
      await relaunch();
    } catch (err) {
      console.error("update install failed", err);
      setState({ step: "error", text: "ติดตั้งอัปเดตไม่สำเร็จ ลองกดตรวจหาใหม่อีกครั้ง", detail: String(err) });
    }
  }

  return (
    <section className="sgrp">
      <h2>อัปเดตโปรแกรม</h2>
      <div className="scard">
        <div className="sline">
          <span className="sline-l">
            เวอร์ชันที่ใช้อยู่
            <small>{version || (isTauri ? "…" : "ดูได้เฉพาะในแอป")}</small>
          </span>
          <button className="sbtn ghost" disabled={!isTauri || busy} onClick={checkNow}>
            {state.step === "checking" ? "กำลังตรวจ…" : "ตรวจหาอัปเดต"}
          </button>
        </div>
        {state.step === "available" && (
          <div className="sline">
            <span className="sline-l">
              มีเวอร์ชันใหม่ {state.update.version}
              <small>โปรแกรมจะปิดแล้วเปิดใหม่เอง ข้อมูลเดิมยังอยู่</small>
            </span>
            <button className="sbtn" onClick={() => install(state.update)}>
              อัปเดตเลย
            </button>
          </div>
        )}
      </div>
      <p className="snote" role="status">
        {state.step === "latest" && "เป็นเวอร์ชันล่าสุดแล้ว"}
        {state.step === "installing" &&
          `กำลังดาวน์โหลดและติดตั้ง${state.percent === null ? "…" : ` ${state.percent}%`} อย่าปิดหน้าต่างนี้`}
        {state.step === "error" && state.text}
      </p>
      {state.step === "error" && <p className="snote">{state.detail}</p>}
    </section>
  );
}
