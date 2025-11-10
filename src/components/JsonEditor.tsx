import { useMemo } from "react";
import type { OnChange } from "@monaco-editor/react";
import Editor from "@monaco-editor/react";

interface JsonEditorProps {
  value: string;
  onChange: (value: string) => void;
  errorMessages?: string[];
  readOnly?: boolean;
}

const editorOptions = {
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  automaticLayout: true,
  formatOnPaste: true,
  formatOnType: true
} as const;

export function JsonEditor({ value, onChange, errorMessages = [], readOnly = false }: JsonEditorProps) {
  const handleChange: OnChange = (nextValue) => {
    onChange(nextValue ?? "");
  };

  const hasErrors = errorMessages.length > 0;

  const footerMessage = useMemo(() => {
    if (!hasErrors) return null;
    return (
      <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
        <p className="font-medium">Validation issues</p>
        <ul className="list-disc space-y-1 pl-5">
          {errorMessages.map((error, index) => (
            <li key={index}>{error}</li>
          ))}
        </ul>
      </div>
    );
  }, [errorMessages, hasErrors]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-hidden">
        <Editor
          height="100%"
          defaultLanguage="json"
          value={value}
          onChange={handleChange}
          theme="vs-dark"
          options={{ ...editorOptions, readOnly }}
        />
      </div>
      {footerMessage}
    </div>
  );
}
