interface JsonCollapseProps {
  title: string;
  jsonText: string;
  defaultOpen?: boolean;
}

export function JsonCollapse({ title, jsonText, defaultOpen = false }: JsonCollapseProps) {
  return (
    <details className="flex flex-col" open={defaultOpen}>
      <summary className="cursor-pointer select-none border-b border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700">
        {title}
      </summary>
      <div className="flex-1 overflow-auto">
        <pre className="h-full whitespace-pre bg-white px-4 py-3 font-mono text-sm text-slate-800">
          {jsonText}
        </pre>
      </div>
    </details>
  );
}
