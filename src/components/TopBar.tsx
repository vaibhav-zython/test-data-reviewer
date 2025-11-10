import clsx from "clsx";

interface TopBarProps {
  currentPrefix?: string;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onSave: () => void;
  onBeautify: () => void;
  onValidate: () => void;
  disablePrev: boolean;
  disableNext: boolean;
  disableSave: boolean;
  disableBeautify: boolean;
  disableValidate: boolean;
  disabledReason?: string;
}

export function TopBar({
  currentPrefix,
  index,
  total,
  onPrev,
  onNext,
  onSave,
  onBeautify,
  onValidate,
  disablePrev,
  disableNext,
  disableSave,
  disableBeautify,
  disableValidate,
  disabledReason
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={onPrev}
          disabled={disablePrev}
        >
          ← Previous
        </button>
        <button
          type="button"
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={onNext}
          disabled={disableNext}
        >
          Next →
        </button>
      </div>
      <div className="flex flex-col text-center">
        <span className="text-sm font-medium text-slate-600">
          Case {total === 0 ? 0 : index + 1} of {total}
        </span>
        <span className="text-xs text-slate-500">{currentPrefix ?? "No case selected"}</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={onBeautify}
          disabled={disableBeautify}
        >
          Beautify
        </button>
        <button
          type="button"
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={onValidate}
          disabled={disableValidate}
        >
          Validate
        </button>
        <button
          type="button"
          className={clsx(
            "rounded-md px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition",
            disableSave
              ? "bg-slate-400 hover:bg-slate-400 disabled:cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          )}
          onClick={onSave}
          disabled={disableSave}
          title={disabledReason}
        >
          Save
        </button>
      </div>
    </header>
  );
}
