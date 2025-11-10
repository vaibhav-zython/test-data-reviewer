import type { ReactNode } from "react";

interface SplitPaneProps {
  left: ReactNode;
  right: ReactNode;
}

export function SplitPane({ left, right }: SplitPaneProps) {
  return (
    <div className="grid h-full grid-cols-1 gap-4 md:grid-cols-2">
      <section className="flex h-full flex-col rounded-lg border border-slate-200 bg-white shadow-sm">
        {left}
      </section>
      <section className="flex h-full flex-col rounded-lg border border-slate-200 bg-white shadow-sm">
        {right}
      </section>
    </div>
  );
}
