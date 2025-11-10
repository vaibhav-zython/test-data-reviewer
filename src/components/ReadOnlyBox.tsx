import type { ReactNode } from "react";
import clsx from "clsx";

interface ReadOnlyBoxProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export function ReadOnlyBox({ title, children, className }: ReadOnlyBoxProps) {
  return (
    <div className={clsx("flex h-full flex-col", className)}>
      <header className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700">
        {title}
      </header>
      <div className="flex-1 overflow-auto">
        <pre className="h-full whitespace-pre-wrap break-words bg-white px-4 py-3 font-mono text-sm text-slate-800">
          {children}
        </pre>
      </div>
    </div>
  );
}
