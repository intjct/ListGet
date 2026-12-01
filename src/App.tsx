import { useEffect } from "react";
import "./styles/widget.css";
import { useAppState } from "./hooks/useAppState";
import { Widget } from "./components/Widget";
import { SettingsPanel } from "./components/SettingsPanel";
import { exportBackup, importBackup } from "./data/backup";
import { isTauri } from "./data/persist";
import { openSettingsWindow } from "./lib/windows";

function MainWindow() {
  const state = useAppState({ primary: true });
  const alwaysOnTop = state.data?.settings.alwaysOnTop;

  useEffect(() => {
    if (!isTauri || alwaysOnTop === undefined) return;
    import("@tauri-apps/api/window").then(({ getCurrentWindow }) => getCurrentWindow().setAlwaysOnTop(alwaysOnTop));
  }, [alwaysOnTop]);

  if (!state.data) {
    return <div className="app-root" />;
  }

  return (
    <div className="app-root">
      <Widget
        data={state.data}
        fxRate={state.fxRate}
        quotes={state.quotes}
        onOpenSettings={openSettingsWindow}
        onAddStock={state.addStock}
        onRemoveStock={state.removeStock}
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
