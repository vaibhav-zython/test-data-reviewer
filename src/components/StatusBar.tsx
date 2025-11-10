interface StatusBarProps {
  dirty: boolean;
  lastSavedAt?: number | null;
  savingDisabled?: boolean;
  savingDisabledReason?: string;
}

export function StatusBar({ dirty, lastSavedAt, savingDisabled, savingDisabledReason }: StatusBarProps) {
  const formattedTime = lastSavedAt ? new Date(lastSavedAt).toLocaleTimeString() : null;

  return (
    <footer className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-600">
      <div>
        {dirty ? <span className="font-medium text-amber-600">Unsaved changes</span> : <span>All changes saved</span>}
        {formattedTime && !dirty ? <span className="ml-2 text-slate-500">(Last saved {formattedTime})</span> : null}
      </div>
      {savingDisabled ? (
        <span className="text-red-600">{savingDisabledReason ?? "Saving is currently disabled."}</span>
      ) : null}
    </footer>
  );
}
