import { MAX_TEXT_BYTES } from "./audit.js";

const API_ROOT = "https://api.github.com";
const RAW_ROOT = "https://raw.githubusercontent.com";
const README_NAMES = new Set([
  "readme.md",
  "readme.markdown",
  "readme.rst",
  "readme.rest",
  "readme.txt",
  "readme",
]);
const MANIFEST_NAMES = new Set([
  "skill.md",
  "package.json",
  "pyproject.toml",
  "cargo.toml",
  "composer.json",
  "plugin.json",
  ".codex-plugin/plugin.json",
  "setup.cfg",
  "setup.py",
]);
const MAX_WORKFLOWS = 16;
const MAX_TEST_FILES = 24;

export class GitHubPreviewError extends Error {
  constructor(message, { code = "UNKNOWN", status = 0, resetAt = null } = {}) {
    super(message);
    this.name = "GitHubPreviewError";
    this.code = code;
    this.status = status;
    this.resetAt = resetAt;
  }
}

function apiPath(owner, repo, suffix) {
  return `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}${suffix}`;
}

function lowerBasename(path) {
  const clean = String(path ?? "").replace(/\\/g, "/");
  return clean.slice(clean.lastIndexOf("/") + 1).toLowerCase();
}

function normalizedPath(path) {
  return String(path ?? "")
    .replace(/\\/g, "/")
    .replace(/^\.\/+/, "")
    .replace(/^\/+/, "");
}

function isProjectLicenseFile(path) {
  const normalized = normalizedPath(path);
  if (normalized.includes("/")) {
    return false;
  }
  const name = lowerBasename(normalized);
  const prefix = /^(license|licence|copying)/i.exec(name);
  if (!prefix) {
    return false;
  }
  const suffix = name.slice(prefix[1].length);
  if (suffix && !/^[-_.]/.test(suffix)) {
    return false;
  }
  const extensionPivot = name.lastIndexOf(".");
  const extension = extensionPivot >= 0 ? name.slice(extensionPivot) : "";
  if (
    !new Set([
      "",
      ".md",
      ".markdown",
      ".rst",
      ".txt",
      ".adoc",
      ".asciidoc",
      ".org",
      ".lesser",
    ]).has(extension)
  ) {
    return false;
  }
  return !/(?:^|[._-])third[._-]?party(?:[._-]|$)/i.test(name);
}

function isTestCandidate(path) {
  const parts = normalizedPath(path).toLowerCase().split("/");
  const excludedDirectories = new Set([
    "fixture",
    "fixtures",
    "__fixtures__",
    "testdata",
    "testfixture",
    "testfixtures",
    "__snapshots__",
  ]);
  if (
    !parts.length ||
    parts.slice(0, -1).some((part) => excludedDirectories.has(part))
  ) {
    return false;
  }
  const name = parts[parts.length - 1] ?? "";
  if (name === "__init__.py" || name === "conftest.py") {
    return false;
  }
  if (
    name.startsWith("test_") ||
    /_test\.[^.]+$/.test(name) ||
    /\.(?:test|spec)\.[^.]+$/.test(name) ||
    /_spec\.rb$/.test(name) ||
    name.endsWith(".bats")
  ) {
    return true;
  }
  if (
    !/\.(?:bats|c|cc|cpp|cs|go|java|js|jsx|kt|kts|mjs|php|ps1|py|rb|rs|sh|swift|ts|tsx)$/i.test(
      name,
    )
  ) {
    return false;
  }
  const testDirectories = new Set([
    "test",
    "tests",
    "__tests__",
    "spec",
    "specs",
  ]);
  if (parts.length > 1 && testDirectories.has(parts[parts.length - 2])) {
    return true;
  }
  for (let index = 0; index < Math.max(0, parts.length - 2); index += 1) {
    const root = `${parts[index]}/${parts[index + 1]}/${parts[index + 2]}`;
    if (root === "src/test/java" || root === "src/test/kotlin") {
      return true;
    }
  }
  return false;
}

async function readErrorPayload(response) {
  try {
    const payload = await response.json();
    return typeof payload?.message === "string" ? payload.message : "";
  } catch {
    return "";
  }
}

function mergedSignal(parentSignal, timeoutSignal) {
  if (!parentSignal) {
    return { signal: timeoutSignal, cleanup: () => {} };
  }
  if (typeof AbortSignal.any === "function") {
    return {
      signal: AbortSignal.any([parentSignal, timeoutSignal]),
      cleanup: () => {},
    };
  }
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (parentSignal.aborted || timeoutSignal.aborted) {
    controller.abort();
    return { signal: controller.signal, cleanup: () => {} };
  }
  parentSignal.addEventListener("abort", abort, { once: true });
  timeoutSignal.addEventListener("abort", abort, { once: true });
  return {
    signal: controller.signal,
    cleanup: () => {
      parentSignal.removeEventListener("abort", abort);
      timeoutSignal.removeEventListener("abort", abort);
    },
  };
}

async function fetchWithinTimeout({
  fetchImpl,
  url,
  options,
  signal: parentSignal,
  timeoutMs,
  timeoutMessage,
  processResponse,
}) {
  const timeoutController = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    timeoutController.abort();
  }, timeoutMs);
  const merged = mergedSignal(parentSignal, timeoutController.signal);
  try {
    const response = await fetchImpl(url, {
      method: "GET",
      ...options,
      credentials: "omit",
      signal: merged.signal,
    });
    return await processResponse(response);
  } catch (error) {
    if (timedOut) {
      throw new GitHubPreviewError(timeoutMessage, { code: "TIMEOUT" });
    }
    if (parentSignal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    if (error instanceof GitHubPreviewError) {
      throw error;
    }
    throw new GitHubPreviewError(
      "GitHub could not be reached. Check the connection and try again.",
      { code: "NETWORK" },
    );
  } finally {
    clearTimeout(timer);
    merged.cleanup();
  }
}

async function getJson(fetchImpl, url, signal, timeoutMs) {
  return fetchWithinTimeout({
    fetchImpl,
    url,
    options: {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    },
    signal,
    timeoutMs,
    timeoutMessage: "GitHub API did not respond in time. Try again.",
    processResponse: async (response) => {
      if (!response.ok) {
        const apiMessage = await readErrorPayload(response);
        const remaining = response.headers.get("x-ratelimit-remaining");
        const resetHeader = response.headers.get("x-ratelimit-reset");
        const resetAt =
          resetHeader && Number.isFinite(Number(resetHeader))
            ? new Date(Number(resetHeader) * 1000)
            : null;

        if (
          (response.status === 403 || response.status === 429) &&
          remaining === "0"
        ) {
          const when = resetAt
            ? ` Try again after ${resetAt.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}.`
            : " Try again later.";
          throw new GitHubPreviewError(
            `GitHub's anonymous API rate limit has been reached.${when}`,
            { code: "RATE_LIMITED", status: response.status, resetAt },
          );
        }
        if (response.status === 404) {
          throw new GitHubPreviewError(
            "Repository not found. It may be private, deleted, or misspelled.",
            { code: "NOT_FOUND", status: response.status },
          );
        }
        if (response.status === 409) {
          throw new GitHubPreviewError(
            "This repository has no committed files for the browser preview to inspect.",
            { code: "EMPTY_REPOSITORY", status: response.status },
          );
        }
        if (response.status === 451) {
          throw new GitHubPreviewError(
            "GitHub reports that this repository is unavailable for legal reasons.",
            { code: "UNAVAILABLE", status: response.status },
          );
        }
        const detail = apiMessage ? ` ${apiMessage}` : "";
        throw new GitHubPreviewError(
          `GitHub returned HTTP ${response.status}.${detail}`,
          { code: "API_ERROR", status: response.status },
        );
      }

      try {
        return await response.json();
      } catch {
        throw new GitHubPreviewError(
          "GitHub returned a response that could not be read.",
          { code: "BAD_RESPONSE", status: response.status },
        );
      }
    },
  });
}

export function selectContentPaths(files) {
  const selected = new Set();
  const ordered = [...files].sort((a, b) => a.localeCompare(b));

  const readme = ordered.find(
    (path) =>
      !path.includes("/") && README_NAMES.has(lowerBasename(path)),
  );
  if (readme) {
    selected.add(readme);
  }

  const license = ordered.find(isProjectLicenseFile);
  if (license) {
    selected.add(license);
  }

  for (const manifestName of MANIFEST_NAMES) {
    const found = ordered.find((path) => {
      const normalized = normalizedPath(path).toLowerCase();
      return normalized === manifestName;
    });
    if (found) {
      selected.add(found);
    }
  }

  const workflows = ordered.filter((path) => {
    const normalized = normalizedPath(path).toLowerCase();
    if (!normalized.startsWith(".github/workflows/")) {
      return false;
    }
    const remainder = normalized.slice(".github/workflows/".length);
    return !remainder.includes("/") && /\.(?:ya?ml)$/.test(remainder);
  });
  for (const workflow of workflows.slice(0, MAX_WORKFLOWS)) {
    selected.add(workflow);
  }

  const testFiles = ordered.filter(isTestCandidate);
  for (const testFile of testFiles.slice(0, MAX_TEST_FILES)) {
    selected.add(testFile);
  }

  return {
    paths: [...selected],
    omittedWorkflowCount: Math.max(0, workflows.length - MAX_WORKFLOWS),
    omittedTestCount: Math.max(0, testFiles.length - MAX_TEST_FILES),
  };
}

async function readTextCapped(response) {
  if (!response.body?.getReader) {
    const text = await response.text();
    const bytes = new TextEncoder().encode(text);
    if (bytes.byteLength <= MAX_TEXT_BYTES) {
      return { text, truncated: false };
    }
    const decoder = new TextDecoder();
    return {
      text: decoder.decode(bytes.slice(0, MAX_TEXT_BYTES), {
        stream: true,
      }),
      truncated: true,
    };
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let totalBytes = 0;
  let text = "";
  let truncated = false;
  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    if (!value?.byteLength) {
      continue;
    }
    const remaining = MAX_TEXT_BYTES - totalBytes;
    if (value.byteLength > remaining) {
      if (remaining > 0) {
        const chunk = value.slice(0, remaining);
        text += decoder.decode(chunk, { stream: true });
        totalBytes += chunk.byteLength;
      }
      truncated = true;
      await reader.cancel();
      break;
    }
    text += decoder.decode(value, { stream: true });
    totalBytes += value.byteLength;
  }
  if (!truncated) {
    text += decoder.decode();
  }
  return { text, truncated };
}

function rawUrl(owner, repo, ref, path) {
  const encodedPath = normalizedPath(path)
    .split("/")
    .map(encodeURIComponent)
    .join("/");
  return `${RAW_ROOT}/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(ref)}/${encodedPath}`;
}

async function fetchRawText(fetchImpl, url, signal, timeoutMs) {
  return fetchWithinTimeout({
    fetchImpl,
    url,
    options: {},
    signal,
    timeoutMs,
    timeoutMessage: "A public repository file timed out while being read. Try again.",
    processResponse: async (response) => {
      if (!response.ok) {
        throw new GitHubPreviewError(
          `HTTP ${response.status} while reading a public repository file.`,
          { code: "FILE_READ_FAILED", status: response.status },
        );
      }
      return readTextCapped(response);
    },
  });
}

async function mapLimit(items, limit, task) {
  const results = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const current = cursor;
      cursor += 1;
      results[current] = await task(items[current], current);
    }
  }
  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    () => worker(),
  );
  await Promise.all(workers);
  return results;
}

export async function loadPublicRepository({
  owner,
  repo,
  fetchImpl = globalThis.fetch.bind(globalThis),
  signal,
  timeoutMs = 15_000,
  onStage = () => {},
}) {
  onStage("Fetching repository metadata...");
  const metadata = await getJson(
    fetchImpl,
    `${API_ROOT}${apiPath(owner, repo, "")}`,
    signal,
    timeoutMs,
  );
  if (metadata.private) {
    throw new GitHubPreviewError(
      "This browser preview can read public repositories only.",
      { code: "PRIVATE_REPOSITORY" },
    );
  }
  if (!metadata.default_branch) {
    throw new GitHubPreviewError(
      "This repository is empty, so there is no launch surface to score yet.",
      { code: "EMPTY_REPOSITORY" },
    );
  }

  onStage("Listing files on the default branch...");
  const branch = metadata.default_branch;
  let rawRef = branch;
  let tree;
  try {
    tree = await getJson(
      fetchImpl,
      `${API_ROOT}${apiPath(
        owner,
        repo,
        `/git/trees/${encodeURIComponent(branch)}?recursive=1`,
      )}`,
      signal,
      timeoutMs,
    );
  } catch (error) {
    if (
      !(error instanceof GitHubPreviewError) ||
      error.code !== "NOT_FOUND" ||
      !branch.includes("/")
    ) {
      throw error;
    }
    const commit = await getJson(
      fetchImpl,
      `${API_ROOT}${apiPath(
        owner,
        repo,
        `/commits/${encodeURIComponent(branch)}`,
      )}`,
      signal,
      timeoutMs,
    );
    if (!commit?.sha || !commit?.commit?.tree?.sha) {
      throw new GitHubPreviewError(
        "GitHub did not return a usable tree for the default branch.",
        { code: "BAD_TREE" },
      );
    }
    rawRef = commit.sha;
    tree = await getJson(
      fetchImpl,
      `${API_ROOT}${apiPath(
        owner,
        repo,
        `/git/trees/${encodeURIComponent(commit.commit.tree.sha)}?recursive=1`,
      )}`,
      signal,
      timeoutMs,
    );
  }

  if (tree.truncated) {
    throw new GitHubPreviewError(
      "GitHub returned a truncated file tree. The browser preview cannot score this repository reliably; use the local Python scanner instead.",
      { code: "TREE_TRUNCATED" },
    );
  }

  const fileItems = (tree.tree ?? []).filter(
    (item) => item.type === "blob" && item.mode !== "120000",
  );
  const files = fileItems.map((item) => normalizedPath(item.path));
  const selection = selectContentPaths(files);
  const warnings = [];
  if (selection.omittedWorkflowCount) {
    warnings.push(
      `Only the first ${MAX_WORKFLOWS} workflow files were read; ${selection.omittedWorkflowCount} more were not inspected.`,
    );
  }
  if (selection.omittedTestCount) {
    warnings.push(
      `Only the first ${MAX_TEST_FILES} test files were read; ${selection.omittedTestCount} more were not inspected.`,
    );
  }

  onStage(
    `Reading ${selection.paths.length} ${selection.paths.length === 1 ? "file" : "files"} without executing repository code...`,
  );
  const contents = {};
  const truncatedFiles = [];
  const reads = await mapLimit(selection.paths, 5, async (path) => {
    try {
      const result = await fetchRawText(
        fetchImpl,
        rawUrl(owner, repo, rawRef, path),
        signal,
        timeoutMs,
      );
      return { path, ok: true, ...result };
    } catch (error) {
      if (error?.name === "AbortError") {
        throw error;
      }
      return {
        path,
        ok: false,
        message: error instanceof Error ? error.message : "Unknown read error",
      };
    }
  });
  for (const result of reads) {
    if (result.ok) {
      contents[result.path] = result.text;
      if (result.truncated) {
        truncatedFiles.push(result.path);
      }
    } else {
      warnings.push(`Could not read ${result.path}: ${result.message}`);
    }
  }
  if (truncatedFiles.length) {
    const noun = truncatedFiles.length === 1 ? "file was" : "files were";
    warnings.push(
      `${truncatedFiles.length} ${noun} truncated at ${MAX_TEXT_BYTES} bytes; content beyond that limit was ignored (first: ${truncatedFiles[0]}).`,
    );
  }

  return {
    metadata,
    files,
    contents,
    warnings,
    truncatedFiles,
    rawRef,
    treeSha: tree.sha,
  };
}
