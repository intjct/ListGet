import { useEffect, useRef } from "react";
import "./styles/widget.css";
import { useAppState } from "./hooks/useAppState";
import { Widget } from "./components/Widget";
import { SettingsPanel } from "./components/SettingsPanel";
import { exportBackup, importBackup } from "./data/backup";
import { isTauri } from "./data/persist";
import { openSettingsWindow } from "./lib/windows";
import { useResolvedTheme } from "./hooks/useResolvedTheme";

function MainWindow() {
  const state = useAppState({ primary: true });
  const alwaysOnTop = state.data?.settings.alwaysOnTop;
  const locked = state.data?.settings.locked;
  const background = state.data?.settings.background;
  const theme = useResolvedTheme(state.data?.settings.theme ?? "system");

  useEffect(() => {
    if (!isTauri || alwaysOnTop === undefined) return;
    import("@tauri-apps/api/window").then(({ getCurrentWindow }) => getCurrentWindow().setAlwaysOnTop(alwaysOnTop));
  }, [alwaysOnTop]);

  const onDesktop = state.data?.settings.onDesktop;
  const attached = useRef(false);

  useEffect(() => {
    // Only detach if we attached earlier, so a normal window is left untouched.
    if (!isTauri || onDesktop === undefined || (!onDesktop && !attached.current)) return;
    attached.current = onDesktop;
    import("@tauri-apps/api/core")
      .then(({ invoke }) => invoke("set_desktop_mode", { enabled: onDesktop }))
      .catch((err) => console.error("desktop mode failed", err));
  }, [onDesktop]);

  useEffect(() => {
    if (!isTauri || locked === undefined) return;
    import("@tauri-apps/api/window").then(({ getCurrentWindow }) => getCurrentWindow().setResizable(!locked));
  }, [locked]);

  useEffect(() => {
    if (!isTauri || !background) return;
    import("@tauri-apps/api/window")
      .then(async ({ getCurrentWindow, Effect }) => {
        const win = getCurrentWindow();
        if (background === "acrylic") {
          await win.setEffects({
            effects: [Effect.Acrylic],
            color: theme === "dark" ? [22, 25, 34, 40] : [255, 255, 255, 40],
          });
        } else {
          await win.clearEffects();
        }
      })
      .catch((err) => console.error("window effects failed", err));
  }, [background, theme]);

  if (!state.data) {
    return <div className="app-root" />;
  }

  return (
    <div className="app-root">
      <Widget
        data={state.data}
        theme={theme}
        fxRate={state.fxRate}
        quotes={state.quotes}
        onOpenSettings={openSettingsWindow}
        onToggleLock={() => state.updateSettings({ locked: !locked })}
        onAddStock={state.addStock}
        onRemoveStock={state.removeStock}
        onSetPaid={(id, paidMonth) => state.updateSubscription(id, { paidMonth })}
        onReorder={state.reorderSubscriptions}
        onUpdatePaylater={state.updatePaylater}
      />
    </div>
  );
}

function SettingsWindow() {
  const state = useAppState({ primary: false });

  useEffect(() => {
    document.title = "ตั้งค่า ListGet";
  }, []);

  if (!state.data) return null;

  return (
    <SettingsPanel
      data={state.data}
      updateSettings={state.updateSettings}
      addSubscription={state.addSubscription}
      updateSubscription={state.updateSubscription}
      removeSubscription={state.removeSubscription}
      addPaylater={state.addPaylater}
      updatePaylater={state.updatePaylater}
      removePaylater={state.removePaylater}
      onExport={() => state.data && exportBackup(state.data)}
      onImport={async () => {
        const imported = await importBackup();
        if (imported) state.replaceAll(imported);
      }}
    />
  );
}

export default function App() {
  const view = new URLSearchParams(window.location.search).get("view");
  return view === "settings" ? <SettingsWindow /> : <MainWindow />;
}
