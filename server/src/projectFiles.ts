import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { ProjectFile } from "./types.js";

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);
const projectRoot = path.resolve(currentDirectory, "../../project");

const editableExtensions = new Set([
  ".css",
  ".html",
  ".js",
  ".jsx",
  ".json",
  ".ts",
  ".tsx",
]);
const ignoredDirectories = new Set(["node_modules", "dist", ".vite"]);

export async function listProjectFiles(): Promise<ProjectFile[]> {
  const paths = await walkProject(projectRoot);
  const files = await Promise.all(
    paths.map(async (filePath) => ({
      path: toProjectPath(filePath),
      content: await readFile(filePath, "utf8"),
    })),
  );

  return files.sort((a, b) =>
    a.path.localeCompare(b.path),
  );
}

export async function readProjectFile(
  projectPath: string,
): Promise<string> {
  const fullPath = resolveProjectPath(projectPath);

  return readFile(fullPath, "utf8");
}

export async function writeProjectFile(
  projectPath: string,
  content: string,
): Promise<void> {
  const fullPath = resolveProjectPath(projectPath);

  await writeFile(fullPath, content, "utf8");
}

function resolveProjectPath(projectPath: string): string {
  const normalized = path.resolve(
    projectRoot,
    projectPath,
  );

  if (!normalized.startsWith(projectRoot)) {
    throw new Error(
      `Invalid project path: ${projectPath}`,
    );
  }

  return normalized;
}

async function walkProject(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) {
        files.push(...(await walkProject(fullPath)));
      }
      continue;
    }

    if (entry.isFile() && editableExtensions.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }

  return files;
}

function toProjectPath(filePath: string) {
  return path.relative(projectRoot, filePath).split(path.sep).join("/");
}
