import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.join(process.cwd(), ".data", "uploads");

export function privateUploadRoot() {
  return ROOT;
}

export async function savePrivateUpload(
  folder: string,
  filename: string,
  data: Buffer,
) {
  const dir = path.join(ROOT, folder);
  await mkdir(dir, { recursive: true });
  const safe = filename.replace(/[^\w.\-]+/g, "_");
  const full = path.join(dir, safe);
  await writeFile(full, data);
  // Opaque storage key — not a public URL
  return `private:${folder}/${safe}`;
}

export async function readPrivateUpload(storageKey: string) {
  if (!storageKey.startsWith("private:")) {
    throw new Error("Invalid storage key");
  }
  const relative = storageKey.slice("private:".length);
  if (relative.includes("..") || path.isAbsolute(relative)) {
    throw new Error("Invalid storage path");
  }
  const full = path.join(ROOT, relative);
  if (!full.startsWith(ROOT)) {
    throw new Error("Path escape blocked");
  }
  return readFile(full);
}
