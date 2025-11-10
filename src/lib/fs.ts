import type { FileHandleLike } from "../types";

const isFileHandle = (handle: FileHandleLike): handle is FileSystemFileHandle =>
  typeof (handle as FileSystemFileHandle)?.getFile === "function";

export async function readTextFile(fileRef: FileHandleLike): Promise<string> {
  const file = isFileHandle(fileRef) ? await fileRef.getFile() : fileRef;
  return file.text();
}

export async function readJsonFile(fileRef: FileHandleLike): Promise<unknown> {
  const text = await readTextFile(fileRef);
  return JSON.parse(text);
}

export async function writeTextFile(fileHandle: FileSystemFileHandle, content: string): Promise<void> {
  const writable = await fileHandle.createWritable();
  await writable.write(content);
  await writable.close();
}

export async function getOrCreateFile(
  dirHandle: FileSystemDirectoryHandle,
  filename: string
): Promise<FileSystemFileHandle> {
  return dirHandle.getFileHandle(filename, { create: true });
}

export async function ensurePermission(handle: FileSystemHandle, mode: FileSystemPermissionMode = "readwrite"): Promise<boolean> {
  if (!("queryPermission" in handle)) return false;
  const permission = await handle.queryPermission({ mode });
  if (permission === "granted") return true;
  if (permission === "denied") return false;
  const requested = await handle.requestPermission({ mode });
  return requested === "granted";
}
