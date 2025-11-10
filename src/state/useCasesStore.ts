import { create } from "zustand";
import type { CaseHandles } from "../types";
import { getLastIndex, setLastIndex } from "../lib/storage";

interface CasesState {
  inputDir?: FileSystemDirectoryHandle;
  outputDir?: FileSystemDirectoryHandle;
  inputFallbackFiles?: File[];
  cases: CaseHandles[];
  index: number;
  dirty: boolean;
  lastSavedAt?: number | null;
  warnings: string[];
  setInputDir: (handle?: FileSystemDirectoryHandle) => void;
  setOutputDir: (handle?: FileSystemDirectoryHandle) => void;
  setInputFallbackFiles: (files?: File[]) => void;
  setCases: (cases: CaseHandles[]) => void;
  setIndex: (index: number) => void;
  setDirty: (dirty: boolean) => void;
  setLastSavedAt: (timestamp?: number | null) => void;
  setWarnings: (warnings: string[]) => void;
  reset: () => void;
}

const initialIndex = getLastIndex();

export const useCasesStore = create<CasesState>()((set, get) => ({
  inputDir: undefined,
  outputDir: undefined,
  inputFallbackFiles: undefined,
  cases: [],
  index: initialIndex,
  dirty: false,
  lastSavedAt: null,
  warnings: [],
  setInputDir: (handle) => {
    set({ inputDir: handle, inputFallbackFiles: undefined });
  },
  setOutputDir: (handle) => {
    set({ outputDir: handle });
  },
  setInputFallbackFiles: (files) => {
    set({ inputFallbackFiles: files, inputDir: undefined });
  },
  setCases: (cases) => {
    const { index } = get();
    let nextIndex = index;
    if (cases.length === 0) {
      nextIndex = 0;
    } else if (index >= cases.length) {
      nextIndex = cases.length - 1;
    }
    set({ cases, index: nextIndex });
    setLastIndex(nextIndex);
  },
  setIndex: (index) => {
    const { cases } = get();
    const clamped = Math.min(Math.max(index, 0), Math.max(cases.length - 1, 0));
    set({ index: clamped });
    setLastIndex(clamped);
  },
  setDirty: (dirty) => set({ dirty }),
  setLastSavedAt: (timestamp) => set({ lastSavedAt: timestamp ?? null }),
  setWarnings: (warnings) => set({ warnings }),
  reset: () => {
    set({
      cases: [],
      index: 0,
      dirty: false,
      lastSavedAt: null,
      warnings: []
    });
    setLastIndex(0);
  }
}));
