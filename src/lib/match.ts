import type { CaseHandles, MatchResult } from "../types";

type InitMapValue = Omit<CaseHandles, "prefix"> & { prefix: string };

const ensureEntry = (map: Map<string, InitMapValue>, prefix: string): InitMapValue => {
  const existing = map.get(prefix);
  if (existing) return existing;
  const value: InitMapValue = { prefix };
  map.set(prefix, value);
  return value;
};

const extractPrefix = (filename: string): { prefix: string; type: "txt" | "sidecar" | "output" | null } => {
  if (filename.endsWith(".sidecar.json")) {
    return { prefix: filename.replace(/\.sidecar\.json$/u, ""), type: "sidecar" };
  }
  if (filename.endsWith(".txt")) {
    return { prefix: filename.replace(/\.txt$/u, ""), type: "txt" };
  }
  if (filename.endsWith(".json")) {
    return { prefix: filename.replace(/\.json$/u, ""), type: "output" };
  }
  return { prefix: filename, type: null };
};

export async function matchCasesFromDirectories(options: {
  inputDir: FileSystemDirectoryHandle;
  outputDir?: FileSystemDirectoryHandle;
}): Promise<MatchResult> {
  const { inputDir, outputDir } = options;
  const map = new Map<string, InitMapValue>();
  const warnings: string[] = [];

  for await (const entry of inputDir.values()) {
    if (entry.kind !== "file") continue;
    const { prefix, type } = extractPrefix(entry.name);
    if (!type || type === "output") continue;
    const record = ensureEntry(map, prefix);
    if (type === "txt") record.txt = entry;
    if (type === "sidecar") record.sidecar = entry;
  }

  if (outputDir) {
    for await (const entry of outputDir.values()) {
      if (entry.kind !== "file") continue;
      const { prefix, type } = extractPrefix(entry.name);
      if (type !== "output") continue;
      const record = ensureEntry(map, prefix);
      record.output = entry;
    }
  }

  const cases: CaseHandles[] = [];

  for (const record of map.values()) {
    const { prefix, txt, sidecar, output } = record;
    if (!txt || !sidecar) {
      const missingParts = [!txt && "email (.txt)", !sidecar && "sidecar (.sidecar.json)"].filter(Boolean).join(", ");
      warnings.push(`Skipped ${prefix} because missing ${missingParts}.`);
      continue;
    }

    cases.push({
      prefix,
      txt,
      sidecar,
      output,
      missingOutput: !output
    });

    if (!output) {
      warnings.push(`${prefix} has no output JSON. It will be created on save.`);
    }
  }

  cases.sort((a, b) => a.prefix.localeCompare(b.prefix, undefined, { sensitivity: "base" }));

  return { cases, warnings };
}

export function matchCasesFromFileList(files: File[], outputDir?: FileSystemDirectoryHandle): MatchResult {
  const map = new Map<string, InitMapValue>();
  const warnings: string[] = [];

  for (const file of files) {
    const { prefix, type } = extractPrefix(file.name);
    if (!type || type === "output") continue;
    const record = ensureEntry(map, prefix);
    if (type === "txt") record.txt = file;
    if (type === "sidecar") record.sidecar = file;
  }

  if (outputDir) {
    warnings.push("Output directory selected, but read-only input fallback is active. Saving will remain disabled until selecting input via File System Access API.");
  }

  const cases: CaseHandles[] = [];

  for (const record of map.values()) {
    const { prefix, txt, sidecar } = record;
    if (!txt || !sidecar) {
      const missingParts = [!txt && "email (.txt)", !sidecar && "sidecar (.sidecar.json)"].filter(Boolean).join(", ");
      warnings.push(`Skipped ${prefix} because missing ${missingParts}.`);
      continue;
    }

    cases.push({
      prefix,
      txt,
      sidecar,
      missingOutput: true
    });

    warnings.push(`${prefix} is read-only. Saving requires selecting the input folder via "Select Input Folder".`);
  }

  cases.sort((a, b) => a.prefix.localeCompare(b.prefix, undefined, { sensitivity: "base" }));

  return { cases, warnings };
}
