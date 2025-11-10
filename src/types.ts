export type FileHandleLike = FileSystemFileHandle | File;

export interface CaseHandles {
  prefix: string;
  txt?: FileHandleLike;
  sidecar?: FileHandleLike;
  output?: FileSystemFileHandle;
  missingOutput?: boolean;
}

export interface MatchResult {
  cases: CaseHandles[];
  warnings: string[];
}

export interface DirectoryBookmark {
  name: string;
  kind: FileSystemHandleKind;
  id?: string | null;
}

export interface LoadedCaseData {
  emailText: string;
  sidecarJson: string;
  outputJson: string;
  isNewOutput: boolean;
}
