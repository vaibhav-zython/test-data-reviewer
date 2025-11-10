import { useEffect, useMemo, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FolderPicker } from "../components/FolderPicker";
import { SplitPane } from "../components/SplitPane";
import { ReadOnlyBox } from "../components/ReadOnlyBox";
import { JsonCollapse } from "../components/JsonCollapse";
import { JsonEditor } from "../components/JsonEditor";
import { TopBar } from "../components/TopBar";
import { StatusBar } from "../components/StatusBar";
import { useCasesStore } from "../state/useCasesStore";
import { matchCasesFromDirectories, matchCasesFromFileList } from "../lib/match";
import { getDirectoryBookmark } from "../lib/storage";
import { readTextFile, readJsonFile, writeTextFile, getOrCreateFile, ensurePermission } from "../lib/fs";
import type { CaseHandles, LoadedCaseData } from "../types";
import { validateOutput } from "../lib/schema";
import type { ValidationError } from "../lib/schema";

const INITIAL_OUTPUT = "{}";

const formatAjvErrors = (): string[] => {
  const errors = (validateOutput.errors ?? []) as ValidationError[];
  return errors.map((error) => {
    const path = error.instancePath ? error.instancePath : "/";
    return `${path} ${error.message ?? "Validation error"}`.trim();
  });
};

async function loadCaseData(caseHandles: CaseHandles): Promise<LoadedCaseData> {
  const emailText = caseHandles.txt ? await readTextFile(caseHandles.txt) : "";
  const sidecarObject = caseHandles.sidecar ? await readJsonFile(caseHandles.sidecar) : {};
  const sidecarJson = JSON.stringify(sidecarObject, null, 2);

  let outputJson = INITIAL_OUTPUT;
  let isNewOutput = true;

  if (caseHandles.output) {
    try {
      const outputText = await readTextFile(caseHandles.output);
      outputJson = outputText || INITIAL_OUTPUT;
      isNewOutput = false;
    } catch (error: unknown) {
      console.warn("Failed to read existing output file", error);
    }
  }

  return { emailText, sidecarJson, outputJson, isNewOutput };
}

export function AppShell() {
  const {
    inputDir,
    outputDir,
    inputFallbackFiles,
    cases,
    index,
    dirty,
    lastSavedAt,
    warnings,
    setCases,
    setIndex,
    setDirty,
    setInputDir,
    setOutputDir,
    setInputFallbackFiles,
    setWarnings,
    setLastSavedAt
  } = useCasesStore();

  const [loaded, setLoaded] = useState<LoadedCaseData | null>(null);
  const [isLoadingCase, setIsLoadingCase] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [showWarnings, setShowWarnings] = useState(true);

  const inputBookmark = useMemo(() => {
    if (inputDir) {
      return { name: inputDir.name, kind: inputDir.kind, id: (inputDir as unknown as { id?: string }).id ?? null };
    }
    return getDirectoryBookmark("input");
  }, [inputDir]);

  const outputBookmark = useMemo(() => {
    if (outputDir) {
      return { name: outputDir.name, kind: outputDir.kind, id: (outputDir as unknown as { id?: string }).id ?? null };
    }
    return getDirectoryBookmark("output");
  }, [outputDir]);

  useEffect(() => {
    let active = true;

    async function hydrateCases() {
      try {
        if (inputDir) {
          const matchResult = await matchCasesFromDirectories({ inputDir, outputDir });
          if (!active) return;
          setCases(matchResult.cases);
          setWarnings(matchResult.warnings);
          setShowWarnings(true);
        } else if (inputFallbackFiles) {
          const matchResult = matchCasesFromFileList(inputFallbackFiles, outputDir);
          setCases(matchResult.cases);
          setWarnings(matchResult.warnings);
          setShowWarnings(true);
        } else {
          setCases([]);
          setWarnings([]);
        }
      } catch (error) {
        console.error("Failed to scan folders", error);
        toast.error("Could not read folder contents. Please try again.");
      }
    }

    void hydrateCases();

    return () => {
      active = false;
    };
  }, [inputDir, inputFallbackFiles, outputDir, setCases, setWarnings]);

  useEffect(() => {
    if (!cases.length) {
      setLoaded(null);
      setLoadError(null);
      return;
    }

    const clampedIndex = Math.min(Math.max(index, 0), cases.length - 1);
    const selectedCase = cases[clampedIndex];
    if (!selectedCase) return;

    let isActive = true;

    setIsLoadingCase(true);
    setLoadError(null);
    setValidationErrors([]);
    setDirty(false);

    loadCaseData(selectedCase)
      .then((result) => {
        if (!isActive) return;
        setLoaded(result);
        setLastSavedAt(null);
      })
      .catch((error: unknown) => {
        console.error("Failed to load case", error);
        if (!isActive) return;
        setLoadError("Failed to load case files.");
      })
      .finally(() => {
        if (!isActive) return;
        setIsLoadingCase(false);
      });

    return () => {
      isActive = false;
    };
  }, [cases, index, setDirty, setLastSavedAt]);

  const currentPrefix = cases.length ? cases[index]?.prefix ?? cases[0].prefix : undefined;

  const editorValue = loaded?.outputJson ?? INITIAL_OUTPUT;

  const savingDisabled = useMemo(() => {
    if (!outputDir) return true;
    if (inputFallbackFiles && !inputDir) return true;
    return false;
  }, [outputDir, inputFallbackFiles, inputDir]);

  const savingDisabledReason = useMemo(() => {
    if (!outputDir) return "Select an output folder to enable saving.";
    if (inputFallbackFiles && !inputDir) return "Saving disabled while using fallback input picker.";
    return undefined;
  }, [outputDir, inputFallbackFiles, inputDir]);

  const editorReadOnly = Boolean(inputFallbackFiles && !inputDir);

  const handleEditorChange = (value: string) => {
    setLoaded((prevValue: LoadedCaseData | null) => (prevValue ? { ...prevValue, outputJson: value } : prevValue));
    setDirty(true);
    setValidationErrors([]);
  };

  const beautifyJson = () => {
    if (!loaded) return;
    try {
      const parsed = JSON.parse(loaded.outputJson);
      const prettified = JSON.stringify(parsed, null, 2);
      setLoaded({ ...loaded, outputJson: prettified });
      setDirty(true);
      toast.success("Beautified JSON");
    } catch (error: unknown) {
      console.error("Beautify failed", error);
      toast.error("Cannot beautify invalid JSON.");
    }
  };

  const validateJson = (showSuccessToast = true) => {
    if (!loaded) return false;
    try {
      const parsed = JSON.parse(loaded.outputJson);
      const valid = validateOutput(parsed);
      if (!valid) {
        const formatted = formatAjvErrors();
        setValidationErrors(formatted);
        toast.error("Validation failed. See details below the editor.");
        return false;
      }
      setValidationErrors([]);
      if (showSuccessToast) {
        toast.success("JSON is valid.");
      }
      return true;
    } catch (error: unknown) {
      console.error("Validation failed", error);
      setValidationErrors(["Invalid JSON syntax. Check for missing commas or braces."]);
      toast.error("Invalid JSON syntax.");
      return false;
    }
  };

  const saveJson = async () => {
    if (!loaded || !cases.length) return;
    if (savingDisabled) {
      toast.error(savingDisabledReason ?? "Saving is currently disabled.");
      return;
    }

    const selectedCase = cases[index];
    if (!selectedCase) return;

    if (!validateJson(false)) {
      return;
    }

    try {
      if (!selectedCase.output) {
        if (!outputDir) throw new Error("Output directory not available");
        selectedCase.output = await getOrCreateFile(outputDir, `${selectedCase.prefix}.json`);
      }

      if (!(await ensurePermission(selectedCase.output, "readwrite"))) {
        toast.error("Permission denied. Re-select the output folder to grant write access.");
        return;
      }

      await writeTextFile(selectedCase.output, loaded.outputJson);
      selectedCase.missingOutput = false;
      toast.success("Saved output JSON.");
      setDirty(false);
      setValidationErrors([]);
      setLastSavedAt(Date.now());
      setLoaded((prevValue: LoadedCaseData | null) => (prevValue ? { ...prevValue, isNewOutput: false } : prevValue));

      if (inputDir) {
        try {
          const matchResult = await matchCasesFromDirectories({ inputDir, outputDir });
          setCases(matchResult.cases);
          setWarnings(matchResult.warnings);
        } catch (refreshError: unknown) {
          console.warn("Failed to refresh case list after saving", refreshError);
        }
      }
    } catch (error: unknown) {
      console.error("Save failed", error);
      toast.error("Failed to save output JSON.");
    }
  };

  const handlePrev = () => {
    if (index <= 0) return;
    setIndex(index - 1);
  };

  const handleNext = () => {
    if (index >= cases.length - 1) return;
    setIndex(index + 1);
  };

  const disablePrev = index <= 0 || !cases.length;
  const disableNext = index >= cases.length - 1 || !cases.length;
  const disableActions = !cases.length || isLoadingCase || !loaded;

  return (
    <div className="flex h-screen flex-col bg-slate-100">
      <TopBar
        currentPrefix={currentPrefix}
        index={index}
        total={cases.length}
        onPrev={handlePrev}
        onNext={handleNext}
        onSave={saveJson}
        onBeautify={beautifyJson}
        onValidate={() => validateJson()}
        disablePrev={disablePrev}
        disableNext={disableNext}
        disableSave={disableActions || savingDisabled || !!validationErrors.length || (!dirty && !loaded?.isNewOutput)}
        disableBeautify={disableActions || editorReadOnly}
        disableValidate={disableActions}
        disabledReason={savingDisabled ? savingDisabledReason : validationErrors.length ? "Resolve validation errors before saving." : undefined}
      />
      <main className="flex-1 overflow-auto px-4 py-4">
        <div className="mx-auto flex max-w-6xl flex-col gap-4">
          <FolderPicker
            onInputDirectory={(handle) => {
              setInputDir(handle);
            }}
            onOutputDirectory={(handle) => {
              setOutputDir(handle);
            }}
            onInputFallbackFiles={(files) => {
              setInputFallbackFiles(files);
            }}
            inputBookmark={inputBookmark}
            outputBookmark={outputBookmark}
          />

          {showWarnings && warnings.length > 0 ? (
            <div className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <div className="flex justify-between">
                <p className="font-medium">Warnings</p>
                <button
                  type="button"
                  className="text-xs font-semibold text-amber-700 underline"
                  onClick={() => setShowWarnings(false)}
                >
                  Dismiss
                </button>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {warnings.map((warning: string, idx: number) => (
                  <li key={idx}>{warning}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {!cases.length ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-sm text-slate-500">
              Select input and output folders to begin reviewing cases.
            </div>
          ) : (
            <div className="flex h-[60vh] min-h-[400px] flex-col gap-4">
              {loadError ? (
                <div className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {loadError}
                </div>
              ) : null}
              <SplitPane
                left={
                  <div className="flex h-full flex-col divide-y divide-slate-200">
                    <ReadOnlyBox title="Email" className="flex-1">
                      {isLoadingCase ? "Loading…" : loaded?.emailText ?? ""}
                    </ReadOnlyBox>
                    <JsonCollapse title="Sidecar JSON" jsonText={loaded?.sidecarJson ?? "{}"} />
                  </div>
                }
                right={
                  <div className="flex h-full flex-col">
                    {loaded?.isNewOutput ? (
                      <div className="border-b border-blue-200 bg-blue-50 px-4 py-2 text-xs text-blue-700">
                        New output file will be created on save.
                      </div>
                    ) : null}
                    <div className="flex-1 overflow-hidden p-3">
                      <JsonEditor
                        value={editorValue}
                        onChange={handleEditorChange}
                        errorMessages={validationErrors}
                        readOnly={editorReadOnly}
                      />
                    </div>
                  </div>
                }
              />
            </div>
          )}
        </div>
      </main>
      <StatusBar
        dirty={dirty}
        lastSavedAt={lastSavedAt}
        savingDisabled={savingDisabled}
        savingDisabledReason={savingDisabledReason}
      />
      <ToastContainer position="bottom-right" theme="colored" newestOnTop />
    </div>
  );
}
