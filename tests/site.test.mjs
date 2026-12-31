import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  auditRepository,
  firstRunnableCommand,
  licenseKind,
  markdownHeadings,
  parseRepositoryTarget,
  prioritizedFixes,
  sanitizeEvidence,
  toMarkdown,
} from "../site/audit.js";
import {
  GitHubPreviewError,
  loadPublicRepository,
  selectContentPaths,
} from "../site/github.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function walk(directory, prefix = "") {
  const result = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === ".git") {
      continue;
    }
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      result.push(...walk(path.join(directory, entry.name), relative));
    } else if (entry.isFile()) {
      result.push(relative);
    }
  }
  return result.sort((left, right) => left.localeCompare(right));
}

function loadDirectory(directory) {
  const files = walk(directory);
  const contents = {};
  for (const file of files) {
    contents[file] = readFileSync(path.join(directory, file), "utf8");
  }
  return { files, contents };
}

function jsonResponse(payload, { status = 200, headers = {} } = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "content-type": "application/json",
      ...headers,
    },
  });
}

test("parses owner/repository, GitHub URLs, deep URLs, and .git suffixes", () => {
  assert.deepEqual(parseRepositoryTarget("forrestsweet/shipskeptic"), {
    owner: "forrestsweet",
    repo: "shipskeptic",
    fullName: "forrestsweet/shipskeptic",
    canonicalUrl: "https://github.com/forrestsweet/shipskeptic",
  });
  assert.deepEqual(
    parseRepositoryTarget(
      "https://www.github.com/OpenAI/openai-python/tree/main/src?x=1#readme",
    ),
    {
      owner: "OpenAI",
      repo: "openai-python",
      fullName: "OpenAI/openai-python",
      canonicalUrl: "https://github.com/OpenAI/openai-python",
    },
  );
  assert.equal(
    parseRepositoryTarget("github.com/example/demo.git").repo,
    "demo",
  );
});

test("rejects invalid targets and non-GitHub hosts", () => {
  assert.throws(() => parseRepositoryTarget(""), /Enter a public/);
  assert.throws(() => parseRepositoryTarget("shipskeptic"), /owner\/repository/);
  assert.throws(
    () => parseRepositoryTarget("https://gitlab.com/example/demo"),
    /github\.com/,
  );
  assert.throws(() => parseRepositoryTarget("bad_owner/repo"), /owner name/);
  assert.throws(() => parseRepositoryTarget("owner/.."), /repository name/);
});

test("the complete ShipSkeptic repository scores 100 in the browser rubric", () => {
  const { files, contents } = loadDirectory(ROOT);
  const report = auditRepository({
    files,
    contents,
    target: "forrestsweet/shipskeptic",
  });

  assert.equal(report.score, 100);
  assert.deepEqual(report.counts, { pass: 13, warn: 0, fail: 0 });
  assert.equal(report.verdict, "Launch-ready surface");
  assert.equal(report.signals.length, 13);
});

test("the incomplete fixture scores the expected 32 points", () => {
  const fixture = path.join(ROOT, "examples", "sample-incomplete-repo");
  const { files, contents } = loadDirectory(fixture);
  const report = auditRepository({
    files,
    contents,
    target: "fixture/tiny-ledger",
  });

  assert.equal(report.score, 32);
  assert.deepEqual(report.counts, { pass: 4, warn: 0, fail: 9 });
  assert.equal(report.verdict, "Not ready for a cold visitor");
});

test("badges do not count as product evidence", () => {
  const readme = `# Demo

This sufficiently long overview explains the repository and its intended user
outcome without relying on unsupported claims.

![Build badge](https://img.shields.io/badge/build-passing-green)
`;
  const report = auditRepository({
    files: ["README.md"],
    contents: { "README.md": readme },
  });
  const visual = report.signals.find((signal) => signal.id === "visible_proof");

  assert.equal(visual.status, "fail");
  assert.equal(visual.points, 0);
});

test("a complete package manifest can satisfy incomplete skill metadata", () => {
  const files = ["SKILL.md", "package.json"];
  const contents = {
    "SKILL.md": "---\nname: demo\n---\n",
    "package.json": JSON.stringify({
      name: "demo",
      description: "Check a public repository before launch.",
    }),
  };
  const report = auditRepository({ files, contents });
  const metadata = report.signals.find((signal) => signal.id === "metadata");

  assert.equal(metadata.status, "pass");
  assert.equal(metadata.points, 8);
  assert.equal(metadata.evidence, "package.json");
});

test("literal setup.py metadata is parsed without executing the file", () => {
  const files = ["setup.py"];
  const contents = {
    "setup.py": `from setuptools import setup
raise RuntimeError("must not execute")
setup(
    name="safe-demo",
    description="Read literal metadata only.",
)
`,
  };
  const report = auditRepository({ files, contents });
  const metadata = report.signals.find((signal) => signal.id === "metadata");

  assert.equal(metadata.status, "pass");
  assert.equal(metadata.points, 8);
  assert.equal(metadata.evidence, "setup.py");
});

test("evidence redacts common secret shapes before display", () => {
  const githubToken = `ghp_${"A".repeat(24)}`;
  const output = sanitizeEvidence(
    `python3 demo.py --token=${githubToken}&api_key=plainvalue`,
  );

  assert.doesNotMatch(output, /ghp_/);
  assert.doesNotMatch(output, /plainvalue/);
  assert.match(output, /\[REDACTED\]/);
});

test("Markdown parsers, license detection, and command detection match helpers", () => {
  const readme =
    "# Demo\n\nOverview.\n\n## Quickstart\n\n```bash\npython3 demo.py --check\n```\n";
  assert.deepEqual(markdownHeadings(readme), ["Demo", "Quickstart"]);
  assert.equal(firstRunnableCommand([readme.split("```bash\n")[1].split("```")[0]]), "python3 demo.py --check");
  assert.equal(
    licenseKind("Permission is hereby granted, free of charge, to any person"),
    "MIT",
  );
  assert.equal(licenseKind("All rights reserved."), null);
});

test("fixes are ranked by available points and Markdown includes limits", () => {
  const report = {
    tool: "shipskeptic-browser-preview",
    version: "0.3.0",
    target: "owner/repo",
    score: 28,
    max_score: 100,
    verdict: "Not ready for a cold visitor",
    counts: { pass: 4, warn: 0, fail: 9 },
    signals: [
      {
        id: "small",
        category: "Trust",
        label: "Small fix",
        status: "warn",
        points: 3,
        max_points: 5,
        evidence: "a",
        fix: "Small change",
      },
      {
        id: "large",
        category: "Trust",
        label: "Large fix",
        status: "fail",
        points: 0,
        max_points: 10,
        evidence: "b",
        fix: "Large change",
      },
    ],
  };

  assert.deepEqual(
    prioritizedFixes(report).map((fix) => fix.id),
    ["large", "small"],
  );
  const markdown = toMarkdown(report);
  assert.match(markdown, /\*\*Mechanical score:\*\* \*\*28\/100\*\*/);
  assert.match(markdown, /cannot inspect local git tags/);
  assert.match(markdown, /AI-assisted/);
});

test("content selection reads relevant files and caps workflow reads", () => {
  const files = [
    ".editorconfig",
    ".github/workflows/a.yml",
    ".github/workflows/b.yaml",
    "CHANGELOG.md",
    "CONTRIBUTING.md",
    "LICENSE",
    "README.md",
    "SKILL.md",
    "site/package.json",
  ];
  const selected = selectContentPaths(files);

  assert.ok(selected.paths.includes("README.md"));
  assert.ok(selected.paths.includes("LICENSE"));
  assert.ok(selected.paths.includes("SKILL.md"));
  assert.ok(selected.paths.includes("site/package.json"));
  assert.ok(selected.paths.includes(".github/workflows/a.yml"));
  assert.equal(selected.omittedWorkflowCount, 0);
});

test("GitHub 404 and anonymous rate-limit responses become useful errors", async () => {
  const notFound = async () =>
    jsonResponse({ message: "Not Found" }, { status: 404 });
  await assert.rejects(
    loadPublicRepository({
      owner: "owner",
      repo: "missing",
      fetchImpl: notFound,
    }),
    (error) =>
      error instanceof GitHubPreviewError &&
      error.code === "NOT_FOUND" &&
      error.status === 404,
  );

  const limited = async () =>
    jsonResponse(
      { message: "API rate limit exceeded" },
      {
        status: 403,
        headers: {
          "x-ratelimit-remaining": "0",
          "x-ratelimit-reset": "1767230000",
        },
      },
    );
  await assert.rejects(
    loadPublicRepository({
      owner: "owner",
      repo: "limited",
      fetchImpl: limited,
    }),
    (error) =>
      error instanceof GitHubPreviewError &&
      error.code === "RATE_LIMITED" &&
      error.resetAt instanceof Date,
  );
});

test("truncated trees fail instead of producing a misleading score", async () => {
  const fetchImpl = async (url) => {
    if (String(url).endsWith("/repos/owner/demo")) {
      return jsonResponse({ default_branch: "main", private: false });
    }
    return jsonResponse({
      sha: "tree-sha",
      truncated: true,
      tree: [],
    });
  };

  await assert.rejects(
    loadPublicRepository({
      owner: "owner",
      repo: "demo",
      fetchImpl,
    }),
    (error) =>
      error instanceof GitHubPreviewError && error.code === "TREE_TRUNCATED",
  );
});

test("a stalled GitHub request becomes an explicit timeout error", async () => {
  const stalledFetch = (_url, { signal }) =>
    new Promise((_resolve, reject) => {
      signal.addEventListener(
        "abort",
        () => reject(new DOMException("Aborted", "AbortError")),
        { once: true },
      );
    });

  await assert.rejects(
    loadPublicRepository({
      owner: "owner",
      repo: "stalled",
      fetchImpl: stalledFetch,
      timeoutMs: 20,
    }),
    (error) =>
      error instanceof GitHubPreviewError &&
      error.code === "TIMEOUT" &&
      /did not respond in time/.test(error.message),
  );
});

test("public repository loading returns file text without executing it", async () => {
  const requests = [];
  const fetchImpl = async (url) => {
    const href = String(url);
    requests.push(href);
    if (href === "https://api.github.com/repos/owner/demo") {
      return jsonResponse({
        default_branch: "main",
        private: false,
        stargazers_count: 0,
      });
    }
    if (href.includes("/git/trees/main?recursive=1")) {
      return jsonResponse({
        sha: "tree-sha",
        truncated: false,
        tree: [
          { path: "README.md", type: "blob", mode: "100644" },
          { path: "LICENSE", type: "blob", mode: "100644" },
          { path: "link", type: "blob", mode: "120000" },
        ],
      });
    }
    if (href.endsWith("/README.md")) {
      return new Response("# Demo\n\nSafe text.\n", { status: 200 });
    }
    if (href.endsWith("/LICENSE")) {
      return new Response(
        "MIT License\nPermission is hereby granted, free of charge.",
        { status: 200 },
      );
    }
    throw new Error(`Unexpected URL: ${href}`);
  };

  const result = await loadPublicRepository({
    owner: "owner",
    repo: "demo",
    fetchImpl,
    onStage: () => {},
  });

  assert.equal(result.contents["README.md"], "# Demo\n\nSafe text.\n");
  assert.match(result.contents.LICENSE, /Permission is hereby granted/);
  assert.ok(!result.files.includes("link"));
  assert.equal(result.warnings.length, 0);
  assert.ok(
    requests.some((url) =>
      url.startsWith("https://raw.githubusercontent.com/owner/demo/main/"),
    ),
  );
});
