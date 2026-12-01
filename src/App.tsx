import { useState } from "react";
import "./styles/widget.css";
import { useAppState } from "./hooks/useAppState";
import { Widget } from "./components/Widget";
import { exportBackup, importBackup } from "./data/backup";

export default function App() {
  const state = useAppState();
  const [settingsOpen, setSettingsOpen] = useState(false);

  if (!state.data) {
    return <div className="app-root" />;
  }

  return (
    <div className="app-root">
      <Widget
        data={state.data}
        fxRate={state.fxRate}
        quotes={state.quotes}
        settingsOpen={settingsOpen}
        onOpenSettings={() => setSettingsOpen(true)}
        onCloseSettings={() => setSettingsOpen(false)}
        onAddStock={state.addStock}
        onRemoveStock={state.removeStock}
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
    </div>
  );
}
