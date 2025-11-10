import { ChangeEvent, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import type { DirectoryBookmark } from "../types";
import { storeDirectoryBookmark } from "../lib/storage";

interface FolderPickerProps {
  onInputDirectory: (handle: FileSystemDirectoryHandle) => void;
  onOutputDirectory: (handle: FileSystemDirectoryHandle) => void;
  onInputFallbackFiles: (files: File[]) => void;
  inputBookmark?: DirectoryBookmark | null;
  outputBookmark?: DirectoryBookmark | null;
}

const supportsDirectoryPicker = typeof window !== "undefined" && "showDirectoryPicker" in window;

export function FolderPicker({
  onInputDirectory,
  onOutputDirectory,
  onInputFallbackFiles,
  inputBookmark,
  outputBookmark
}: FolderPickerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const input = fileInputRef.current;
    if (!input) return;
    input.setAttribute("webkitdirectory", "");
    input.setAttribute("directory", "");
    input.setAttribute("mozdirectory", "");
  }, []);

  const handleSelectInput = async () => {
    if (!supportsDirectoryPicker) {
      toast.info("Your browser does not support the File System Access API. Use the fallback picker instead.");
      fileInputRef.current?.click();
      return;
    }

    try {
      const handle = await (window as unknown as { showDirectoryPicker: typeof window.showDirectoryPicker }).showDirectoryPicker({ mode: "read" });
      onInputDirectory(handle);
      storeDirectoryBookmark("input", { name: handle.name, kind: handle.kind, id: (handle as unknown as { id?: string }).id ?? null });
      toast.success(`Selected input folder: ${handle.name}`);
    } catch (error) {
      if ((error as DOMException)?.name === "AbortError") return;
      console.error("Failed to select input directory", error);
      toast.error("Could not access the input folder. Please check permissions.");
    }
  };

  const handleSelectOutput = async () => {
    if (!supportsDirectoryPicker) {
      toast.error("Saving requires a browser that supports the File System Access API (e.g., Chrome, Edge). Select input via fallback for read-only mode.");
      return;
    }

    try {
      const handle = await (window as unknown as { showDirectoryPicker: typeof window.showDirectoryPicker }).showDirectoryPicker({ mode: "readwrite" });
      onOutputDirectory(handle);
      storeDirectoryBookmark("output", { name: handle.name, kind: handle.kind, id: (handle as unknown as { id?: string }).id ?? null });
      toast.success(`Selected output folder: ${handle.name}`);
    } catch (error) {
      if ((error as DOMException)?.name === "AbortError") return;
      console.error("Failed to select output directory", error);
      toast.error("Could not access the output folder. Please check permissions.");
    }
  };

  const handleFallbackChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;
    toast.warn("Loaded input files in read-only mode. Saving is disabled until using the primary folder picker.");
    onInputFallbackFiles(files);
  };

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <h2 className="text-base font-semibold text-slate-700">Folders</h2>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-100"
          onClick={handleSelectInput}
        >
          Select Input Folder
        </button>
        <button
          type="button"
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-100"
          onClick={handleSelectOutput}
        >
          Select Output Folder
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleFallbackChange}
        />
        <button
          type="button"
          className="rounded-md border border-dashed border-amber-400 px-3 py-1.5 text-sm font-medium text-amber-700 shadow-sm transition hover:bg-amber-50"
          onClick={() => fileInputRef.current?.click()}
        >
          Fallback Input Picker (read-only)
        </button>
      </div>
      <p className="text-xs text-slate-500">
        Use the primary folder buttons for full read/write access (Chrome, Edge, Arc). The fallback input picker loads files in read-only mode; saving output JSON will be disabled.
      </p>
      <div className="flex flex-col gap-1 text-xs text-slate-500">
        {inputBookmark ? <span>Last input folder: {inputBookmark.name}</span> : null}
        {outputBookmark ? <span>Last output folder: {outputBookmark.name}</span> : null}
      </div>
    </section>
  );
}
