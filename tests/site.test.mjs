import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  MAX_TEXT_BYTES,
  VERSION,
  auditRepository,
  fencedBlocks,
  firstRunnableCommand,
  frontmatter,
  licenseKind,
  markdownCodeBlocks,
  markdownHeadings,
  parseRepositoryTarget,
  prioritizedFixes,
  renderedReadmeText,
  rstHeadings,
  sanitizeEvidence,
  toMarkdown,
} from "../site/audit.js";
import {
  GitHubPreviewError,
  loadPublicRepository,
  selectContentPaths,
} from "../site/github.js";
import { createLatestRequestController } from "../site/request.js";
import { SAMPLE_ANALYSIS, SAMPLE_TARGET } from "../site/sample.js";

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

test("release evidence accepts common history names and rejects nested copies", () => {
  for (const evidence of [
    "CHANGELOG.md",
    "CHANGES.md",
    "HISTORY.md",
    "NEWS.rst",
    "RELEASE_NOTES.md",
    "docs/release-notes.txt",
  ]) {
    const report = auditRepository({
      files: [evidence],
      contents: { [evidence]: "# Release history\n" },
    });
    const release = report.signals.find((signal) => signal.id === "release");

    assert.equal(release.status, "pass", evidence);
    assert.equal(release.points, 5, evidence);
    assert.equal(release.evidence, evidence, evidence);
  }

  for (const ignored of [
    "src/history.md",
    "third_party/vendor/NEWS.md",
    "assets/releases.json",
  ]) {
    const report = auditRepository({
      files: [ignored],
      contents: { [ignored]: "{}\n" },
    });
    const release = report.signals.find((signal) => signal.id === "release");

    assert.equal(release.status, "fail", ignored);
    assert.equal(release.points, 0, ignored);
  }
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

test("supported root and plugin manifests satisfy skill metadata", () => {
  for (const manifest of [
    "plugin.json",
    ".codex-plugin/plugin.json",
    ".github/plugin/plugin.json",
    ".plugin/plugin.json",
    ".claude-plugin/plugin.json",
  ]) {
    const report = auditRepository({
      files: [manifest],
      contents: {
        [manifest]: JSON.stringify({
          name: "plugin-demo",
          description: "Explicit plugin metadata.",
        }),
      },
    });
    const metadata = report.signals.find((signal) => signal.id === "metadata");

    assert.equal(metadata.status, "pass", manifest);
    assert.equal(metadata.points, 8, manifest);
    assert.equal(metadata.evidence, manifest);
  }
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

test("evidence redaction handles authorization and auth assignments", () => {
  const output = sanitizeEvidence(
    'AUTHORIZATION="Bearer authorization-secret" ' +
      "--auth=auth-secret --author Alice",
    500,
  );

  assert.doesNotMatch(output, /authorization-secret|auth-secret/);
  assert.ok(output.match(/\[REDACTED\]/g).length >= 2);
  assert.match(output, /--author Alice/);
});

test("evidence redaction handles prefixed environment names", () => {
  const values = [
    "database-secret",
    "github-secret",
    "stripe-secret",
    "aws-secret",
  ];
  const output = sanitizeEvidence(
    "export DATABASE_PASSWORD=database-secret " +
      "GITHUB_TOKEN=github-secret " +
      "STRIPE_API_KEY=stripe-secret " +
      "AWS_SECRET_ACCESS_KEY=aws-secret --author Alice",
    500,
  );

  for (const value of values) {
    assert.doesNotMatch(output, new RegExp(value));
  }
  assert.ok(output.match(/\[REDACTED\]/g).length >= values.length);
  assert.match(output, /--author Alice/);
});

test("evidence redaction handles extended secret names and preserves author", () => {
  const values = [
    "fixture-passphrase",
    "fixture-openai-key",
    "fixture-secretkey",
  ];
  const output = sanitizeEvidence(
    "python3 demo.py --passphrase fixture-passphrase " +
      "--openai-key fixture-openai-key " +
      "--secretkey fixture-secretkey --author Alice",
    500,
  );

  for (const value of values) {
    assert.doesNotMatch(output, new RegExp(value));
  }
  assert.ok(output.match(/\[REDACTED\]/g).length >= values.length);
  assert.match(output, /--author Alice/);
});

test("secret argument boundaries do not begin inside underscores", () => {
  assert.equal(
    sanitizeEvidence("a_token=fixture-secret", 500),
    "a_token=[REDACTED]",
  );

  const noisy = `${"a_".repeat(20_000)}TOKEN=fixture-secret`;
  const output = sanitizeEvidence(noisy, 50_000);
  assert.ok(output.endsWith("TOKEN=[REDACTED]"));
  assert.doesNotMatch(output, /fixture-secret/);
});

test("evidence redaction respects shell quote dialects", () => {
  const cases = [
    [
      "curl --password='prefix\\''sensitive suffix' https://example.test",
      ["prefix", "sensitive suffix"],
    ],
    [
      "curl -u 'alice:head;tail-value' https://example.invalid",
      ["alice:head", "tail-value"],
    ],
    [
      "python3 demo.py --token=$'ansi\\'quoted-secret' --check",
      ["ansi", "quoted-secret"],
    ],
  ];

  for (const [command, secrets] of cases) {
    const output = sanitizeEvidence(command, 500);
    for (const secret of secrets) {
      assert.doesNotMatch(output, new RegExp(secret));
    }
    assert.match(output, /\[REDACTED\]/);
  }
});

test("ambiguous backticks and process substitutions fail closed", () => {
  const powershell = sanitizeEvidence(
    'python3 demo.py --password "prefix`" inner`" suffix-secret" --verbose',
    500,
  );
  assert.doesNotMatch(powershell, /prefix|suffix-secret/);
  assert.equal((powershell.match(/\[REDACTED\]/g) ?? []).length, 1);

  const processSubstitution = sanitizeEvidence(
    "python3 demo.py --private-key=<(printf 'opaque-private-key') --check",
    500,
  );
  assert.doesNotMatch(processSubstitution, /opaque-private-key/);
  assert.match(processSubstitution, /--private-key=\[REDACTED\]/);
  assert.match(processSubstitution, /--check/);
});

test("evidence redaction handles quoted and space-separated credentials", () => {
  const values = [
    "quoted-password-value",
    "quoted-token-value",
    "single-quoted-secret",
    "json-secret-value",
    "space-separated-key",
  ];
  const output = sanitizeEvidence(
    'python3 demo.py --password="quoted-password-value" ' +
      "--token='quoted-token-value' password='single-quoted-secret' " +
      '"api_key": "json-secret-value" --api-key space-separated-key',
    500,
  );

  for (const value of values) {
    assert.doesNotMatch(output, new RegExp(value));
  }
  assert.ok(output.match(/\[REDACTED\]/g).length >= values.length);
});

test("evidence redaction consumes compound shell arguments", () => {
  const output = sanitizeEvidence(
    `python3 demo.py --password=prefix\\ suffix --token=pre"middle"'tail' end`,
    500,
  );

  for (const value of ["prefix", "suffix", "pre", "middle", "tail"]) {
    assert.doesNotMatch(output, new RegExp(value));
  }
  assert.match(output, /\[REDACTED\]/);
  assert.ok(output.endsWith(" end"));
});

test("evidence redaction consumes shell substitutions and continuations", () => {
  const cases = [
    [
      "python3 demo.py --password=$(printf synthetic-secret) end",
      ["synthetic-secret"],
    ],
    [
      'python3 demo.py --token="$(printf "%s" nested-secret)" end',
      ["nested-secret"],
    ],
    [
      'python3 demo.py --password="prefix\\\nsecret" end',
      ["prefix", "secret"],
    ],
  ];

  for (const [command, secrets] of cases) {
    const output = sanitizeEvidence(command, 500);
    for (const secret of secrets) {
      assert.doesNotMatch(output, new RegExp(secret));
    }
    assert.match(output, /\[REDACTED\]/);
    assert.ok(output.endsWith(" end"));
  }
});

test("command selection preserves continued credential redaction", () => {
  const report = auditRepository({
    files: ["README.md"],
    contents: {
      "README.md":
        "# Continued Command\n\n" +
        "This project explains a continued shell command for a reviewer " +
        "checking credential handling.\n\n" +
        "## Quickstart\n\n" +
        "```bash\n" +
        'python3 demo.py --password="prefix\\\nsecret" --min-score 90\n' +
        "```\n",
    },
  });
  const runnable = report.signals.find(
    (signal) => signal.id === "runnable_command",
  );

  assert.doesNotMatch(runnable.evidence, /prefix|secret/);
  assert.doesNotMatch(runnable.evidence, /--min-score 90/);
  assert.equal(runnable.evidence, "README.md: copy-paste command present");
});

test("docker and podman login passwords are redacted", () => {
  const cases = [
    [
      "docker login -u alice -p synthetic-secret --email dev@example.com",
      "synthetic-secret",
    ],
    ["podman login -u bob -p=attached-secret", "attached-secret"],
    ["docker login -u carol -pglued-secret", "glued-secret"],
  ];

  for (const [command, secret] of cases) {
    const output = sanitizeEvidence(command, 500);
    assert.doesNotMatch(output, new RegExp(secret));
    assert.match(output, /\[REDACTED\]/);
  }

  assert.equal(
    sanitizeEvidence("docker run -p 8080:80 example/image", 500),
    "docker run -p 8080:80 example/image",
  );
});

test("password-stdin redacts connected pipeline input only", () => {
  const output = sanitizeEvidence(
    "echo 'password-value' | cat | docker login --username alice " +
      "--password-stdin; echo safe-tail",
    500,
  );

  assert.doesNotMatch(output, /password-value/);
  assert.equal(
    output,
    "[REDACTED] | [REDACTED] | [REDACTED]; echo safe-tail",
  );
  assert.doesNotMatch(output, /password-value|cat/);
});

test("sensitive HTTP headers redact remaining command text", () => {
  for (const [command, secret] of [
    [
      "curl -H 'Authorization: Token opaque-credential' https://example.com/private",
      "opaque-credential",
    ],
    [
      "curl -H 'Cookie: sessionid=synthetic-secret-123' https://example.com/private",
      "synthetic-secret-123",
    ],
  ]) {
    const output = sanitizeEvidence(command, 500);
    assert.doesNotMatch(output, new RegExp(secret));
    assert.match(output, /https:\/\/example\.com\/private/);
    assert.match(output, /\[REDACTED\]/);
  }
});

test("sensitive HTTP headers redact only the value", () => {
  assert.equal(
    sanitizeEvidence(
      "curl -H 'Ocp-Apim-Subscription-Key: value' " +
        "https://example.invalid",
      500,
    ),
    "curl -H 'Ocp-Apim-Subscription-Key:[REDACTED]' " +
      "https://example.invalid",
  );
});

test("curl short options redact attached credentials", () => {
  const output = sanitizeEvidence(
    `curl -ualice:fixture-one -u"bob:fixture-two" --user "carol:fixture-three" --username keep-me`,
    500,
  );

  for (const value of [
    "alice:fixture-one",
    "bob:fixture-two",
    "carol:fixture-three",
  ]) {
    assert.doesNotMatch(output, new RegExp(value));
  }
  assert.match(output, /--username keep-me/);
});

test("npm auth token settings redact outside npm commands", () => {
  const commands = [
    "echo '//registry.npmjs.org/:_authToken=fixture-token' >> ~/.npmrc",
    "echo '//registry.npmjs.org/:_auth=fixture-auth' >> ~/.npmrc",
    "echo '//registry.npmjs.org/:_password=fixture-password' >> ~/.npmrc",
  ];

  for (const command of commands) {
    const output = sanitizeEvidence(command, 500);
    assert.doesNotMatch(output, /fixture-/);
    assert.match(output, /\[REDACTED\]/);
  }
});

test("npm auth token redaction respects option boundaries", () => {
  assert.equal(
    sanitizeEvidence(
      "npm config set //registry.example.com/:_authToken fixture-token",
      500,
    ),
    "npm config set //registry.example.com/:_authToken [REDACTED]",
  );
  for (const command of [
    "npm config set safe_//registry.example.com/:_authToken fixture-token",
    "npm config set https://registry.example.com/:_authToken fixture-token",
  ]) {
    assert.equal(sanitizeEvidence(command, 500), command);
  }
  assert.equal(
    sanitizeEvidence(
      "npm config set //registry.example.com:443/:_authToken fixture-token",
      500,
    ),
    "npm config set //registry.example.com:443/:_authToken [REDACTED]",
  );
});

test("signed URL query values are redacted", () => {
  const cases = [
    ["curl 'https://example.invalid/?sv=1&sig=fixture-sig'", "fixture-sig"],
    [
      "curl 'https://bucket.example/file?X-Amz-Signature=fixture-amz'",
      "fixture-amz",
    ],
    [
      "curl 'https://storage.example/file?X-Goog-Credential=fixture-google'",
      "fixture-google",
    ],
  ];

  for (const [command, secret] of cases) {
    const output = sanitizeEvidence(command, 500);
    assert.doesNotMatch(output, new RegExp(secret));
    assert.match(output, /\[REDACTED\]/);
  }
});

test("percent-encoded sensitive URL query keys are redacted", () => {
  assert.equal(
    sanitizeEvidence(
      "curl 'https://example.invalid/?%74oken=fixture-encoded'",
      500,
    ),
    "curl 'https://example.invalid/?%74oken=[REDACTED]'",
  );
  assert.equal(
    sanitizeEvidence(
      "curl 'https://example.invalid/?token=fixture-plain'",
      500,
    ),
    "curl 'https://example.invalid/?token=[REDACTED]'",
  );
  assert.equal(
    sanitizeEvidence(
      "curl 'https://example.invalid/?%76iew=fixture-visible'",
      500,
    ),
    "curl 'https://example.invalid/?%76iew=fixture-visible'",
  );
});

test("decoded shell URL credentials are redacted", () => {
  const cases = [
    [
      "curl 'https'://alice:fixture-decoded-secret@example.invalid/x",
      "curl 'https://[REDACTED]@example.invalid/x'",
    ],
    [
      'curl "ht""tps://bob:fixture-split-secret@example.invalid/x"',
      'curl "ht""tps://[REDACTED]@example.invalid/x"',
    ],
  ];

  for (const [command, expected] of cases) {
    const evidence = sanitizeEvidence(command, 500);
    assert.equal(evidence, expected, command);
    assert.doesNotMatch(evidence, /fixture-/);
  }
});

test("repeated percent-encoded URL key scans stay linear", () => {
  const command =
    "curl 'https://example.invalid/?" +
    "%25".repeat(40_000) +
    "x=fixture-value'";
  const started = performance.now();
  const evidence = sanitizeEvidence(command, 200);
  const elapsed = performance.now() - started;

  assert.match(evidence, /^curl /);
  assert.ok(elapsed < 3_000, `redaction took ${elapsed}ms`);
});

test("auth and subscription-key URL query values are redacted", () => {
  const cases = [
    [
      "curl 'https://example.invalid/?auth=fixture-auth'",
      "curl 'https://example.invalid/?auth=[REDACTED]'",
    ],
    [
      "curl 'https://example.invalid/?subscription-key=fixture-key'",
      "curl 'https://example.invalid/?subscription-key=[REDACTED]'",
    ],
    [
      "curl 'https://example.invalid/?auth=$VALUE'",
      "curl 'https://example.invalid/?auth=[REDACTED]'",
    ],
  ];

  for (const [command, expected] of cases) {
    assert.equal(sanitizeEvidence(command, 500), expected, command);
  }
});

test("dotnet user-secrets set is fully redacted while list stays visible", () => {
  for (const command of [
    "dotnet user-secrets set Token fixture-value",
    "dotnet user-secrets set Token fixture-value --project demo.csproj",
  ]) {
    assert.equal(sanitizeEvidence(command, 500), "[REDACTED]", command);
  }
  for (const command of [
    "dotnet user-secrets list",
    "dotnet user-secrets list --project demo.csproj",
  ]) {
    assert.equal(sanitizeEvidence(command, 500), command);
  }
});

test("gh secret set body and stdin forms are redacted", () => {
  for (const command of [
    "gh secret set TOKEN --body -",
    "gh secret set TOKEN --body=-",
    "gh secret set TOKEN -b -",
    "gh secret set TOKEN -b-",
    'gh secret set TOKEN --body "$VALUE"',
    "gh secret set TOKEN --body <(printf %s secret)",
  ]) {
    assert.equal(sanitizeEvidence(command, 500), "[REDACTED]", command);
  }
  assert.equal(
    sanitizeEvidence("printf 'p' | gh secret set TOKEN --body=literal", 500),
    "printf 'p' | gh secret set TOKEN --body=[REDACTED]",
  );
  assert.equal(
    sanitizeEvidence(
      "gh secret set TOKEN --body literal --repo owner/repo --env-file .env",
      500,
    ),
    "gh secret set TOKEN --body [REDACTED] --repo owner/repo --env-file .env",
  );
});

test("chpasswd and passwd stdin options redact only sensitive forms", () => {
  for (const command of [
    "echo fixture-password | chpasswd",
    "echo fixture-password | passwd --stdin",
  ]) {
    assert.equal(
      sanitizeEvidence(command, 500),
      "[REDACTED] | [REDACTED]",
    );
  }
  for (const command of [
    "echo fixture-password | passwd",
    "echo fixture-password | passwd --stdin=false",
  ]) {
    assert.equal(sanitizeEvidence(command, 500), command);
  }
});

test("curl option clusters redact separate and attached credentials", () => {
  const commands = [
    "curl -su alice:fixture-one https://example.invalid",
    "curl -sualice:fixture-two https://example.invalid",
    "curl -fsu alice:fixture-three https://example.invalid",
  ];

  for (const command of commands) {
    const output = sanitizeEvidence(command, 500);
    assert.doesNotMatch(output, /fixture-/);
    assert.match(output, /\[REDACTED\]/);
  }
});

test("quoted and escaped curl options are decoded before redaction", () => {
  const commands = [
    "curl -'u' alice:fixture-quoted https://example.invalid",
    String.raw`curl --us\er alice:fixture-escaped https://example.invalid`,
  ];

  for (const command of commands) {
    const output = sanitizeEvidence(command, 500);
    assert.doesNotMatch(output, /fixture-/);
    assert.match(output, /\[REDACTED\]/);
  }
});

test("redis-cli credentials are redacted", () => {
  const commands = [
    "redis-cli -a fixture-one ping",
    "redis-cli -afixture-two ping",
    "redis-cli --pass fixture-three ping",
    "redis-cli --pass=fixture-four ping",
  ];

  for (const command of commands) {
    const output = sanitizeEvidence(command, 500);
    assert.doesNotMatch(output, /fixture-/);
    assert.match(output, /\[REDACTED\]/);
  }
});

test("shell and timeout wrappers recursively redact commands", () => {
  const commands = [
    "sh -c 'curl -u alice:fixture-sh https://example.invalid'",
    "bash -lc 'curl -su alice:fixture-bash https://example.invalid'",
    "zsh -c 'redis-cli -a fixture-zsh ping'",
    "timeout 10 curl -u alice:fixture-timeout https://example.invalid",
    "timeout --preserve-status 10 curl -u alice:fixture-timeout https://example.invalid",
  ];

  for (const command of commands) {
    const output = sanitizeEvidence(command, 500);
    assert.doesNotMatch(output, /fixture-/);
    assert.match(output, /\[REDACTED\]/);
  }

  assert.equal(
    sanitizeEvidence(
      "sh --unknown-wrapper -c 'curl -u alice:fixture-secret https://example.invalid'",
      500,
    ),
    "[REDACTED]",
  );
});

test("twine, az, and Windows curl credentials are redacted", () => {
  const cases = [
    [
      "twine upload -p pypi-secret dist/*",
      "twine upload -p [REDACTED] dist/*",
    ],
    ["az login -p azure-secret", "az login -p [REDACTED]"],
    [
      String.raw`cd demo && C:\Windows\System32\curl.exe -u alice:opaque123 https://example.invalid`,
      String.raw`cd demo && C:\Windows\System32\curl.exe -u [REDACTED] https://example.invalid`,
    ],
  ];

  for (const [command, expected] of cases) {
    assert.equal(sanitizeEvidence(command, 500), expected);
  }
});

test("additional package and cloud credentials are redacted", () => {
  const cases = [
    [
      "mongo --password fixture-mongo-secret mongodb://example.invalid",
      "mongo --password [REDACTED] mongodb://example.invalid",
    ],
    [
      "mongosh --password=fixture-mongosh-secret mongodb://example.invalid",
      "mongosh --password=[REDACTED] mongodb://example.invalid",
    ],
    [
      "oc login https://cluster.example.invalid -u admin -p fixture-oc-secret",
      "oc login https://cluster.example.invalid -u admin -p [REDACTED]",
    ],
    [
      "cqlsh db.example.invalid --password fixture-cql-secret",
      "cqlsh db.example.invalid --password [REDACTED]",
    ],
    [
      "7z x archive.7z -pfixture-7z-secret",
      "7z x archive.7z -p[REDACTED]",
    ],
    [
      "rar x archive.rar -p fixture-rar-secret",
      "rar x archive.rar -p [REDACTED]",
    ],
    [
      "aws ssm put-parameter --name /demo/token --value fixture-ssm-secret --type SecureString",
      "aws ssm put-parameter --name /demo/token --value [REDACTED] --type SecureString",
    ],
    [
      "az keyvault secret set --vault-name demo --name token --value fixture-az-secret",
      "az keyvault secret set --vault-name demo --name token --value [REDACTED]",
    ],
    [
      "python3 -m az keyvault secret set --vault-name demo --name token --value fixture-module-az-secret",
      "python3 -m az keyvault secret set --vault-name demo --name token --value [REDACTED]",
    ],
    [
      "curl --credentials fixture-credentials-secret https://example.invalid",
      "curl --credentials [REDACTED] https://example.invalid",
    ],
  ];

  for (const [command, expected] of cases) {
    const evidence = sanitizeEvidence(command, 1_000);
    assert.equal(evidence, expected, command);
    assert.doesNotMatch(evidence, /fixture-/);
  }
});

test("alias definitions recursively redact embedded credentials", () => {
  const cases = [
    [
      "alias deploy='curl -u alice:fixture-alias-secret https://example.invalid'",
      "alias deploy='curl -u [REDACTED] https://example.invalid'",
    ],
    [
      'alias inspect="mongosh -p fixture-mongo-alias-secret"',
      "alias inspect='mongosh -p [REDACTED]'",
    ],
  ];

  for (const [command, expected] of cases) {
    const evidence = sanitizeEvidence(command, 1_000);
    assert.equal(evidence, expected, command);
    assert.doesNotMatch(evidence, /fixture-/);
  }
  assert.equal(
    sanitizeEvidence("alias deploy", 1_000),
    "alias deploy",
  );
});

test("shell grouping keeps password-stdin pipelines redacted", () => {
  const output = sanitizeEvidence(
    "echo 'fixture-password' | { docker login --password-stdin; }",
    500,
  );

  assert.doesNotMatch(output, /fixture-password/);
  assert.match(output, /\[REDACTED\] \| \{ \[REDACTED\]; \}/);
});

test("quoted password-stdin options are recognized", () => {
  const output = sanitizeEvidence(
    "echo fixture-password | docker login --'password-stdin'",
    500,
  );

  assert.equal(output, "[REDACTED] | [REDACTED]");
});

test("multiline password-stdin pipelines are selected and redacted", () => {
  const report = auditRepository({
    files: ["README.md"],
    contents: {
      "README.md":
        "# Continued Pipeline\n\n" +
        "This project explains a continued pipeline for a reviewer " +
        "checking credential handling.\n\n" +
        "## Quickstart\n\n" +
        "```bash\n" +
        "python3 producer.py |\n" +
        "docker login --password-stdin\n" +
        "```\n",
    },
  });
  const runnable = report.signals.find(
    (signal) => signal.id === "runnable_command",
  );

  assert.equal(runnable.evidence, "README.md: copy-paste command present");
  assert.doesNotMatch(runnable.evidence, /producer\.py|docker login/);
});

test("packaged skill distinguishes manual and scanner compatibility", () => {
  const skill = readFileSync(
    path.join(ROOT, "skills", "shipskeptic", "SKILL.md"),
    "utf8",
  );
  const header = skill.split("---", 3)[1];
  const compatibility = header
    .split(/\r?\n/)
    .find((line) => line.startsWith("compatibility:"));

  assert.ok(compatibility, "expected compatibility metadata");
  assert.match(compatibility, /manual review workflow is cross-platform/i);
  assert.match(compatibility, /dir_fd/);
  assert.match(compatibility, /O_DIRECTORY/i);
  assert.match(compatibility, /O_NOFOLLOW/i);
  assert.match(compatibility, /exits with status `2`/i);
});

test("command-specific credentials redact without ordinary flag false positives", () => {
  const cases = [
    [
      "curl --oauth2-bearer oauth-secret https://example.com",
      "oauth-secret",
    ],
    [
      "curl --proxy-user alice:proxy-secret https://example.com",
      "proxy-secret",
    ],
    [
      "curl --http-password http-secret https://example.com",
      "http-secret",
    ],
    [
      "docker --context staging login -u alice -p container-secret",
      "container-secret",
    ],
    ["mysql -u root -pGluedSecret", "GluedSecret"],
  ];
  for (const [command, secret] of cases) {
    const output = sanitizeEvidence(command, 500);
    assert.doesNotMatch(output, new RegExp(secret));
    assert.match(output, /\[REDACTED\]/);
  }

  for (const ordinary of [
    "pip install -U requests",
    "pip install --user shipskeptic",
    "git push -u origin main",
  ]) {
    assert.equal(sanitizeEvidence(ordinary, 500), ordinary);
  }
});

test("deeply nested shell arguments fail closed", () => {
  const command =
    'python3 demo.py --token="' +
    '$("'.repeat(20_000) +
    "nested-secret" +
    '")'.repeat(20_000) +
    '" end';

  assert.equal(sanitizeEvidence(command, 500), "[REDACTED]");
});

test("evidence redaction handles comma values and HTTP credentials", () => {
  const values = ["correct,horse", "alice:basic-secret", "bob:url-secret"];
  const output = sanitizeEvidence(
    "curl -u alice:basic-secret https://bob:url-secret@example.com/repo " +
      "python3 demo.py --password=correct,horse",
    500,
  );

  for (const value of values) {
    assert.doesNotMatch(output, new RegExp(value));
  }
  assert.ok(output.match(/\[REDACTED\]/g).length >= values.length);
});

test("evidence redaction handles URI userinfo for any scheme", () => {
  const cases = new Map([
    ["https://alice:url-secret@example.com/repo", "https://[REDACTED]@example.com/repo"],
    ["postgres://db-user:database-secret@db.example/app", "postgres://[REDACTED]@db.example/app"],
    [
      "mongodb+srv://service:cluster-secret@cluster.example/db",
      "mongodb+srv://[REDACTED]@cluster.example/db",
    ],
    ["redis://:cache-secret@cache.example/0", "redis://[REDACTED]@cache.example/0"],
    ["ssh://token-value@git.example/repo", "ssh://[REDACTED]@git.example/repo"],
    ["https://example.com/public/path", "https://example.com/public/path"],
  ]);

  for (const [raw, expected] of cases) {
    assert.equal(sanitizeEvidence(raw, 500), expected);
  }
});

test("URI redaction handles apostrophes, repeated at signs, and long schemes", () => {
  assert.equal(
    sanitizeEvidence("postgres://alice:p'ass@db.example/app", 500),
    "postgres://[REDACTED]@db.example/app",
  );
  assert.equal(
    sanitizeEvidence("https://alice:part@rest@example.com/path", 500),
    "https://[REDACTED]@example.com/path",
  );

  const longScheme = `https://${"a".repeat(20_000)}`;
  assert.equal(
    sanitizeEvidence(longScheme, 100),
    `${longScheme.slice(0, 97)}...`,
  );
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

test("heading parsing and demo URL detection handle hostile and short inputs", () => {
  const noisy = `# a${" ".repeat(20_000)}z`;
  assert.deepEqual(markdownHeadings(`${noisy}\n# Title ###`), [
    `a${" ".repeat(20_000)}z`,
    "Title",
  ]);

  const report = auditRepository({
    files: ["README.md"],
    contents: {
      "README.md":
        "# Demo\n\nA sufficiently long overview explains this repository and its intended visitor outcome.\n\nhttps://youtu.be/abc\n",
    },
  });
  const visual = report.signals.find((signal) => signal.id === "visible_proof");
  assert.equal(visual.status, "pass");

  const quickstart = auditRepository({
    files: ["README.md"],
    contents: { "README.md": noisy },
  }).signals.find((signal) => signal.id === "quickstart");
  assert.equal(quickstart.status, "fail");
});

test("Markdown Setext headings and Quickstart boundaries are respected", () => {
  const text =
    "Project\n" +
    "=======\n\n" +
    "Quickstart\n" +
    "----------\n\n" +
    "```bash\n" +
    "python3 demo.py\n" +
    "```\n\n" +
    "---\n\n" +
    "- list item\n" +
    "---\n\n" +
    "    indented text\n" +
    "---\n\n" +
    "> block quote\n" +
    "---\n\n" +
    "~~~~~~~~text\n" +
    "Hidden\n" +
    "======\n" +
    "~~~~~~~~\n\n" +
    "Visible\n" +
    "-------\n";

  assert.deepEqual(markdownHeadings(text), ["Project", "Quickstart", "Visible"]);

  const overview =
    "This overview is long enough to explain the visitor outcome clearly.";
  const report = auditRepository({
    files: ["README.md"],
    contents: {
      "README.md":
        "Project\n=======\n\n" +
        overview +
        "\n\nQuickstart\n----------\n\n```bash\n" +
        "python3 demo.py --check\n```\n\n" +
        "Reference\n---------\n",
    },
  });
  const quickstart = report.signals.find(
    (signal) => signal.id === "quickstart",
  );
  assert.equal(quickstart.status, "pass");
  assert.equal(
    quickstart.evidence,
    "README.md: quickstart section: copy-paste command present",
  );

  const boundary = auditRepository({
    files: ["README.md"],
    contents: {
      "README.md":
        "Project\n=======\n\n" +
        overview +
        "\n\nQuickstart\n----------\n\nRead the notes first.\n\n" +
        "Reference\n---------\n\n```bash\npython3 demo.py\n```\n",
    },
  });
  const boundedQuickstart = boundary.signals.find(
    (signal) => signal.id === "quickstart",
  );
  assert.equal(boundedQuickstart.status, "warn");
  assert.equal(boundedQuickstart.points, 4);
});

test("demo URL detection rejects badges, status links, and partial demo terms", () => {
  for (const rejected of [
    "https://img.shields.io/badge/demo-live-green",
    "https://github.com/acme/demo/actions/workflows/ci.yml/badge.svg",
    "https://example.com/demo/badge.svg",
    "https://example.com/demographic-report",
    "https://example.com/demolition",
    "https://demonstration.example/path",
  ]) {
    const report = auditRepository({
      files: ["README.md"],
      contents: {
        "README.md":
          "# Demo\n\nA sufficiently long overview explains this repository and its intended visitor outcome.\n\n" +
          rejected +
          "\n",
      },
    });
    const visual = report.signals.find(
      (signal) => signal.id === "visible_proof",
    );
    assert.equal(visual.status, "fail", rejected);
  }

  for (const accepted of [
    "https://demo.example.com",
    "https://example.com/playground/try",
  ]) {
    const report = auditRepository({
      files: ["README.md"],
      contents: {
        "README.md":
          "# Demo\n\nA sufficiently long overview explains this repository and its intended visitor outcome.\n\n" +
          accepted +
          "\n",
      },
    });
    const visual = report.signals.find(
      (signal) => signal.id === "visible_proof",
    );
    assert.equal(visual.status, "pass", accepted);
  }
});

test("Markdown fences match markers and lengths and preserve info languages", () => {
  const markdown =
    "# Top\n" +
    "~~~~ bash extra\n" +
    "# hidden\n" +
    "~~~\n" +
    "# still hidden\n" +
    "~~~~~\n" +
    "# Bottom\n" +
    "```js\n" +
    "# hidden code\n" +
    "```\n";

  assert.equal(VERSION, "0.4.40");
  assert.deepEqual(markdownHeadings(markdown), ["Top", "Bottom"]);
  assert.deepEqual(fencedBlocks(markdown), [
    ["bash", "# hidden\n~~~\n# still hidden"],
    ["js", "# hidden code"],
  ]);
  assert.deepEqual(fencedBlocks("```bash\npython3 demo.py\n"), [
    ["bash", "python3 demo.py"],
  ]);
});

test("Markdown indented blocks preserve quickstart boundaries", () => {
  const overview =
    "This project explains a concrete result for a first-time visitor. ".repeat(
      6,
    );
  const readme =
    "# Indented Fixture\n\n" +
    overview +
    "\n\n## Installation\n\n" +
    "    pip install sqlite-utils\n\n" +
    "    brew install sqlite-utils\n";
  assert.deepEqual(markdownCodeBlocks(readme), [
    [
      "",
      "pip install sqlite-utils\n\nbrew install sqlite-utils",
    ],
  ]);
  assert.deepEqual(fencedBlocks(readme), []);
  const report = auditRepository({
    files: ["README.md"],
    contents: { "README.md": readme },
  });
  const quickstart = report.signals.find(
    (signal) => signal.id === "quickstart",
  );
  const runnable = report.signals.find(
    (signal) => signal.id === "runnable_command",
  );
  assert.equal(quickstart.status, "pass");
  assert.equal(quickstart.points, 8);
  assert.equal(runnable.status, "pass");
  assert.equal(runnable.points, 8);

  const continuation =
    "This paragraph continues with an indented line\n" +
    "    pip install not-a-command\n";
  assert.deepEqual(markdownCodeBlocks(continuation), []);
  assert.equal(
    firstRunnableCommand(markdownCodeBlocks(continuation)),
    null,
  );
  const assignment = "## Quickstart\n\n    API_TOKEN=fixture\n";
  const assignmentBlocks = markdownCodeBlocks(assignment);
  assert.deepEqual(assignmentBlocks, [["", "API_TOKEN=fixture"]]);
  assert.equal(firstRunnableCommand(assignmentBlocks), null);
  assert.deepEqual(
    markdownCodeBlocks("## Setup\n\n  pip install no\n"),
    [],
  );
  const tabbedBlocks = markdownCodeBlocks(
    "## Setup\n\n\tpython3 demo.py\n",
  );
  assert.equal(tabbedBlocks.length, 1);
  assert.equal(firstRunnableCommand(tabbedBlocks), "python3 demo.py");
});

test("visible proof filters generated and non-demo HTML", () => {
  const overview =
    "This project explains a concrete result for a first-time visitor. ".repeat(
      6,
    );
  const assess = (asset, body = "<html></html>\n") =>
    auditRepository({
      files: ["README.md", asset],
      contents: {
        "README.md": `# Fixture\n\n${overview}\n`,
        [asset]: body,
      },
    }).signals.find((signal) => signal.id === "visible_proof");

  for (const rejected of [
    "docs/_templates/base.html",
    "docs/_templates/demo.html",
    "docs/index.html",
  ]) {
    const visual = assess(rejected);
    assert.equal(visual.status, "fail", rejected);
    assert.equal(visual.points, 0, rejected);
  }
  for (const accepted of [
    "docs/demo.html",
    "examples/demo/index.html",
    "docs/_templates/screenshot.png",
  ]) {
    const visual = assess(accepted);
    assert.equal(visual.status, "warn", accepted);
    assert.equal(visual.points, 5, accepted);
    assert.equal(visual.evidence, accepted);
  }
});

test("reStructuredText READMEs expose headings, quickstart, and real visuals", () => {
  const overview =
    "This project explains a concrete result for a first-time visitor. ".repeat(
      6,
    );
  const rst =
    "Demo\n====\n\n" +
    overview +
    "\n\nUsage\n-----\n\nRead this section after the first run.\n\n" +
    "Quickstart\n----------\n\n" +
    ".. code-block:: bash\n\n" +
    "   API_TOKEN=example\n" +
    "   python3 demo.py --check\n\n" +
    ".. image:: https://example.com/demo.png\n" +
    "   :alt: Product screenshot\n";
  const report = auditRepository({
    files: ["README.rest"],
    contents: { "README.rest": rst },
  });
  const signal = (id) =>
    report.signals.find((candidate) => candidate.id === id);

  assert.deepEqual(rstHeadings(rst), ["Demo", "Usage", "Quickstart"]);
  assert.equal(signal("readme_overview").status, "pass");
  assert.equal(signal("readme_structure").status, "pass");
  assert.equal(signal("quickstart").status, "pass");
  assert.equal(signal("runnable_command").status, "pass");
  assert.equal(
    signal("runnable_command").evidence,
    "README.rest: copy-paste command present",
  );
  assert.equal(signal("visible_proof").status, "pass");

  const hiddenImage = auditRepository({
    files: ["README.rst"],
    contents: {
      "README.rst":
        "Demo\n====\n\n" +
        overview +
        "\n\n.. code-block:: text\n\n" +
        "   .. image:: https://cdn.example.com/output.png\n",
    },
  });
  assert.equal(
    hiddenImage.signals.find((entry) => entry.id === "visible_proof").status,
    "fail",
  );
});

test("HTML alt text, badge hosts, status APIs, and repository hosts are excluded", () => {
  const overview =
    "A sufficiently long overview explains this repository and its intended visitor outcome.\n\n";
  for (const rejected of [
    '<img alt="Build badge" src="https://cdn.example.com/output.png">',
    "![Project logo](https://cdn.example.com/logo.png)",
    "![Project avatar](https://cdn.example.com/avatar.png)",
    "![Project contributor](https://cdn.example.com/contributor.png)",
    "<https://badge.fury.io/js/demo.svg>",
    "<https://dev.azure.com/acme/project/_apis/build/status/1?branchName=main>",
    '<img alt="Real output" src="https://dev.azure.com/acme/demo/_apis/build/status/123">',
    "<https://github.com/acme/demo>",
    "<https://gitlab.com/acme/demo>",
    "<https://bitbucket.org/acme/demo>",
  ]) {
    const report = auditRepository({
      files: ["README.md"],
      contents: { "README.md": `# Demo\n\n${overview}${rejected}\n` },
    });
    assert.equal(
      report.signals.find((signal) => signal.id === "visible_proof").status,
      "fail",
      rejected,
    );
  }

  const accepted = auditRepository({
    files: ["README.md"],
    contents: {
      "README.md":
        "# Demo\n\n" +
        overview +
        '<img alt="Product screenshot" src="https://cdn.example.com/output.png">\n',
    },
  });
  assert.equal(
    accepted.signals.find((signal) => signal.id === "visible_proof").status,
    "pass",
  );

  const localAccepted = auditRepository({
    files: ["README.md", "assets/logo-output.png"],
    contents: {
      "README.md":
        "# Demo\n\n" +
        overview +
        "![Real output](assets/logo-output.png)\n",
      "assets/logo-output.png": "image fixture",
    },
  });
  assert.equal(
    localAccepted.signals.find((signal) => signal.id === "visible_proof")
      .status,
    "pass",
  );
});

test("license and contributing discovery rejects lookalike source paths", () => {
  const mit =
    "MIT License\n\nPermission is hereby granted, free of charge, to any person obtaining a copy.";

  for (const path of ["license_check.py", "license.js"]) {
    const report = auditRepository({
      files: [path],
      contents: { [path]: mit },
    });
    assert.equal(
      report.signals.find((signal) => signal.id === "license").status,
      "fail",
      path,
    );
  }

  const copying = auditRepository({
    files: ["COPYING"],
    contents: { COPYING: mit },
  });
  assert.equal(
    copying.signals.find((signal) => signal.id === "license").status,
    "pass",
  );

  const unlicense = auditRepository({
    files: ["UNLICENSE"],
    contents: {
      UNLICENSE:
        "This is free and unencumbered software released into the public domain.",
    },
  });
  const unlicenseSignal = unlicense.signals.find(
    (signal) => signal.id === "license",
  );
  assert.equal(unlicenseSignal.status, "pass");
  assert.match(unlicenseSignal.evidence, /UNLICENSE/);
  assert.match(unlicenseSignal.evidence, /Unlicense/);

  for (const path of [
    "CONTRIBUTING.md",
    ".github/CONTRIBUTING.md",
    "docs/CONTRIBUTING.md",
  ]) {
    const report = auditRepository({
      files: [path],
      contents: { "README.md": "# Demo\n", [path]: "Contribute safely.\n" },
    });
    assert.equal(
      report.signals.find((signal) => signal.id === "contribution").status,
      "pass",
      path,
    );
  }

  const ignored = auditRepository({
    files: ["guides/CONTRIBUTING.md"],
    contents: { "README.md": "# Demo\n" },
  });
  assert.equal(
    ignored.signals.find((signal) => signal.id === "contribution").status,
    "fail",
  );
});

test("composer metadata is parsed and counted as complete", () => {
  const report = auditRepository({
    files: ["composer.json"],
    contents: {
      "composer.json": JSON.stringify({
        name: "vendor/demo",
        description: "A small Composer package.",
      }),
    },
  });
  const metadata = report.signals.find((signal) => signal.id === "metadata");

  assert.equal(metadata.status, "pass");
  assert.equal(metadata.evidence, "composer.json");
});

test("test evidence excludes fixtures and support files and checks code content", () => {
  const assess = (files, contents) =>
    auditRepository({ files, contents }).signals.find(
      (signal) => signal.id === "verification",
    );

  assert.equal(
    assess(["tests/helpers.py"], { "tests/helpers.py": "value = 1\n" }).status,
    "fail",
  );
  assert.equal(
    assess(["tests/helpers.py"], {
      "tests/helpers.py": "def validate(x):\n    assert (x)\n",
    }).status,
    "fail",
  );
  assert.equal(
    assess(["tests/helpers.py"], {
      "tests/helpers.py": "def test_value():\n    assert 1 == 1\n",
    }).status,
    "pass",
  );
  assert.equal(
    assess(["tests/fixtures/helpers.py"], {
      "tests/fixtures/helpers.py": "def test_value():\n    assert 1 == 1\n",
    }).status,
    "fail",
  );
  assert.equal(
    assess(["tests/__init__.py", "tests/conftest.py"], {
      "tests/__init__.py": "assert True\n",
      "tests/conftest.py": "def test_setup(): pass\n",
    }).status,
    "fail",
  );
  assert.equal(
    assess(["src/test/java/com/acme/ExampleTest.java"], {
      "src/test/java/com/acme/ExampleTest.java":
        "@Test\nvoid works() {}\n",
    }).status,
    "pass",
  );
  assert.equal(
    assess(["src/test/java/com/acme/Example.java"], {
      "src/test/java/com/acme/Example.java":
        "public class Example {}\n",
    }).status,
    "fail",
  );
});

test("Python test classes require a real test method", () => {
  const assess = (source) =>
    auditRepository({
      files: ["tests/helper.py"],
      contents: { "tests/helper.py": source },
    }).signals.find((signal) => signal.id === "verification");

  assert.equal(assess("class ExampleTest:\n    pass\n").status, "fail");
  assert.equal(
    assess(
      "import unittest\n" +
        "class ExampleTests(unittest.TestCase):\n" +
        "    pass\n",
    ).status,
    "fail",
  );
  assert.equal(
    assess(
      "class TestExampleTests:\n" +
        "    def test_real(self):\n" +
        "        pass\n",
    ).status,
    "pass",
  );
});

test("JavaScript regex literals and property calls do not count as test evidence", () => {
  const assess = (source) =>
    auditRepository({
      files: ["tests/helper.js"],
      contents: { "tests/helper.js": source },
    }).signals.find((signal) => signal.id === "verification");
  const hidden = String.raw`
    const bracket = /[/]test\(/gi;
    const escaped = /test\/\(/g;
    if (true) /assert\(/.test(value);
    while (ready) /expect\(/.test(value);
  `;

  assert.equal(assess(hidden).status, "fail");
  assert.equal(assess("const result = object.test(value);").status, "fail");
  assert.equal(assess('test("works", () => {});').status, "pass");
  assert.equal(
    assess("const total = 10; const result = total / test();").status,
    "pass",
  );
});

test("PHP test evidence requires methods, docblocks, or test filenames", () => {
  const assess = (source) =>
    auditRepository({
      files: ["src/ExampleTest.php"],
      contents: { "src/ExampleTest.php": source },
    }).signals.find((signal) => signal.id === "verification");

  assert.equal(assess("class ExampleTest {}\n").status, "fail");
  assert.equal(
    assess(
      "class ExampleTest { public function test_real() {} }\n",
    ).status,
    "pass",
  );
  assert.equal(
    assess(
      "class ExampleTest { /** @test */ public function works() {} }\n",
    ).status,
    "pass",
  );
});

test("truncated test files produce an explicit verification warning", () => {
  const report = auditRepository({
    files: ["README.md", "tests/helper.js"],
    contents: {
      "README.md": "# Demo\n\nA short but honest project README.\n",
      "tests/helper.js": "const value = 1;\n",
    },
    truncatedFiles: ["tests/helper.js"],
  });
  const verification = report.signals.find(
    (signal) => signal.id === "verification",
  );

  assert.equal(verification.status, "warn");
  assert.equal(verification.points, 0);
  assert.equal(verification.evidence, "tests/helper.js");
  assert.match(verification.fix, /truncated/i);
});

test("test marker parsing stays linear on trailing whitespace", () => {
  const source = `test${" ".repeat(200_000)}(value);`;
  const started = performance.now();
  const report = auditRepository({
    files: ["tests/helper.js"],
    contents: { "tests/helper.js": source },
  });
  const elapsed = performance.now() - started;
  const verification = report.signals.find(
    (signal) => signal.id === "verification",
  );

  assert.equal(verification.status, "pass");
  assert.ok(elapsed < 3_000, `expected linear scan, took ${elapsed}ms`);
});

test("TOML scanners track multiline values and reset at array tables", () => {
  const assess = (text) =>
    auditRepository({
      files: ["pyproject.toml"],
      contents: { "pyproject.toml": text },
    }).signals.find((signal) => signal.id === "metadata");

  assert.equal(
    assess(
      '[project]\nnotes = """\n[tool.poetry]\nname = "fake"\n' +
        'description = "fake"\n"""\n',
    ).status,
    "warn",
  );
  assert.equal(
    assess(
      '[project]\nname = "sample"\ndescription = ""\n' +
        '[[project.vendors]]\ndescription = "fake"\n',
    ).status,
    "warn",
  );
  assert.equal(
    assess(
      '[tool.poetry]\nname = "sample"\ndescription = """first line\n' +
        'second line"""\n',
    ).status,
    "pass",
  );
});

test("quickstart skips leading environment assignments", () => {
  assert.equal(
    firstRunnableCommand(["API_TOKEN=fixture\npython3 demo.py --check"]),
    "python3 demo.py --check",
  );
  assert.equal(firstRunnableCommand(["API_TOKEN=fixture"]), null);

  const report = auditRepository({
    files: ["README.md"],
    contents: {
      "README.md":
        "# Demo\n\n" +
        "This sufficiently long overview explains the repository and its visitor outcome.\n\n" +
        "## Quickstart\n\n```bash\n" +
        "API_TOKEN=fixture\n" +
        "python3 demo.py --check\n```\n",
    },
  });
  assert.equal(
    report.signals.find((signal) => signal.id === "quickstart").status,
    "pass",
  );
});

test("unclosed Markdown image markers do not become proof", () => {
  const report = auditRepository({
    files: ["README.md"],
    contents: { "README.md": "![".repeat(5000) },
  });
  const visual = report.signals.find((signal) => signal.id === "visible_proof");
  assert.equal(visual.status, "fail");
  assert.equal(visual.points, 0);
});

test("comment markers inside Markdown, RST, and inline code remain literal", () => {
  const overview =
    "This overview is long enough to explain the intended visitor outcome.";
  const cases = [
    [
      "README.md",
      "# Demo\n\n" +
        overview +
        "\n\n```markdown\n<!-- literal marker\n```\n\n" +
        "https://demo.example.com\n",
    ],
    [
      "README.rst",
      "Demo\n====\n\n" +
        overview +
        "\n\n.. code-block:: text\n\n   <!-- literal marker\n\n" +
        "https://demo.example.com\n",
    ],
    [
      "README.md",
      "# Demo\n\n" +
        overview +
        "\n\n`<!--` https://demo.example.com\n",
    ],
    [
      "README.md",
      "# Demo\n\n" +
        overview +
        "\n\n    <!-- literal marker\n\nhttps://demo.example.com\n",
    ],
  ];

  for (const [file, text] of cases) {
    const report = auditRepository({
      files: [file],
      contents: { [file]: text },
    });
    assert.equal(
      report.signals.find((signal) => signal.id === "visible_proof").status,
      "pass",
      file,
    );
  }
});

test("unclosed HTML comments and fences hide visual and verification evidence", () => {
  const overview =
    "This overview is long enough to explain the intended visitor outcome.";
  const hiddenCases = [
    "# Demo\n\n" +
      overview +
      "\n\n<!--\n" +
      "![Hidden output](https://cdn.example.com/output.png)\n" +
      "https://demo.example.com\n" +
      "pytest\n",
    "# Demo\n\n" +
      overview +
      "\n\n```markdown\n" +
      "![Hidden output](https://cdn.example.com/output.png)\n" +
      "https://demo.example.com\n" +
      "pytest\n",
  ];

  for (const readme of hiddenCases) {
    const report = auditRepository({
      files: ["README.md"],
      contents: { "README.md": readme },
    });
    assert.equal(
      report.signals.find((signal) => signal.id === "visible_proof").status,
      "fail",
    );
    assert.equal(
      report.signals.find((signal) => signal.id === "verification").status,
      "fail",
    );
  }
});

test("documented test commands require executable examples", () => {
  const overview =
    "This overview is long enough to explain the intended visitor outcome.";
  for (const command of [
    "pytest",
    "python3 -m unittest discover -s tests -v",
    "npm test",
    "cargo test",
    "make test",
  ]) {
    const report = auditRepository({
      files: ["README.md"],
      contents: {
        "README.md":
          `# Demo\n\n${overview}\n\n\`\`\`bash\n${command}\n\`\`\`\n`,
      },
    });
    assert.equal(
      report.signals.find((signal) => signal.id === "verification").status,
      "pass",
      command,
    );
  }

  for (const text of [
    "Run the test suite before opening a pull request.",
    "```bash\n# pytest\n```\n",
    "```text\npytest\n```\n",
  ]) {
    const report = auditRepository({
      files: ["README.md"],
      contents: {
        "README.md": `# Demo\n\n${overview}\n\n${text}`,
      },
    });
    assert.equal(
      report.signals.find((signal) => signal.id === "verification").status,
      "fail",
      text,
    );
  }
});

test("broken Markdown and incomplete HTML images do not become proof", () => {
  const broken = auditRepository({
    files: ["README.md"],
    contents: { "README.md": "![Output](docs/demo.svg" },
  });
  assert.equal(
    broken.signals.find((signal) => signal.id === "visible_proof").status,
    "fail",
  );
  const nested = auditRepository({
    files: ["README.md"],
    contents: {
      "README.md": "![Output](<https://example.com/a<b>)",
    },
  });
  assert.equal(
    nested.signals.find((signal) => signal.id === "visible_proof").status,
    "fail",
  );
  const hostileNestedAngle = auditRepository({
    files: ["README.md"],
    contents: { "README.md": "![Output](<".repeat(20_000) },
  });
  assert.equal(
    hostileNestedAngle.signals.find((signal) => signal.id === "visible_proof")
      .status,
    "fail",
  );

  const validMarkdown = auditRepository({
    files: ["README.md", "docs/demo.svg"],
    contents: {
      "README.md": '![Output](docs/demo.svg "Real demo")',
    },
  });
  assert.equal(
    validMarkdown.signals.find((signal) => signal.id === "visible_proof").status,
    "pass",
  );

  const hostile = auditRepository({
    files: ["README.md"],
    contents: { "README.md": "<img".repeat(5000) },
  });
  assert.equal(
    hostile.signals.find((signal) => signal.id === "visible_proof").status,
    "fail",
  );

  const validHtml = auditRepository({
    files: ["README.md", "docs/demo.svg"],
    contents: {
      "README.md": '<img alt="Output" src="docs/demo.svg">',
    },
  });
  assert.equal(
    validHtml.signals.find((signal) => signal.id === "visible_proof").status,
    "pass",
  );
});

test("signal evidence is sanitized and Markdown output escapes repository text", () => {
  const token = `ghp_${"A".repeat(24)}`;
  const readme = `# Escaping Fixture

Escaping Fixture explains the repository in a sufficiently long opening paragraph for a cold visitor.

## Quickstart ${token} <img src=https://evil.example/x> [click](https://evil.example)

\`\`\`bash
python3 demo.py
\`\`\`
`;
  const report = auditRepository({
    files: ["README.md"],
    contents: { "README.md": readme },
  });
  const quickstart = report.signals.find(
    (signal) => signal.id === "quickstart",
  );
  const markdown = toMarkdown(report);

  assert.doesNotMatch(quickstart.evidence, /ghp_/);
  assert.equal(
    quickstart.evidence,
    "README.md: quickstart section: copy-paste command present",
  );
  assert.doesNotMatch(markdown, /ghp_/);
  assert.doesNotMatch(markdown, /<img/);
  assert.doesNotMatch(markdown, /\[click\]\(https:\/\/evil\.example\)/);
});

test("cmd fenced blocks count as runnable and stay redacted", () => {
  const readme = `# CMD Fixture

CMD Fixture gives a careful visitor a clear, honest path to a first useful result without requiring hidden setup steps.

## Quickstart

\`\`\`cmd
curl -H "Authorization: Bearer cmd-fixture-secret" https://example.invalid
\`\`\`
`;
  const report = auditRepository({
    files: ["README.md"],
    contents: { "README.md": readme },
  });
  const quickstart = report.signals.find(
    (signal) => signal.id === "quickstart",
  );
  const runnable = report.signals.find(
    (signal) => signal.id === "runnable_command",
  );

  assert.equal(quickstart.status, "pass");
  assert.equal(runnable.status, "pass");
  for (const signal of [quickstart, runnable]) {
    assert.doesNotMatch(signal.evidence, /cmd-fixture-secret/);
    assert.doesNotMatch(signal.evidence, /Authorization/);
  }
  assert.equal(
    quickstart.evidence,
    "README.md: quickstart section: copy-paste command present",
  );
  assert.equal(runnable.evidence, "README.md: copy-paste command present");
});

test("rendered README text removes link destinations before scoring", () => {
  const body =
    "This project explains the visitor outcome in plain language " +
    "and keeps its setup honest and short.";
  const destination = "https://example.invalid/" + "x".repeat(400);
  const fixtures = [
    {
      file: "README.md",
      format: "md",
      content: `# Link Fixture\n\n${body}\n\n[guide](${destination})\n`,
    },
    {
      file: "README.rst",
      format: "rst",
      content:
        `Link Fixture\n============\n\n${body}\n\n` +
        `Clear guidance: \`guide <${destination}>\`_.\n`,
    },
  ];

  for (const { file, format, content } of fixtures) {
    const rendered = renderedReadmeText(content, format);
    assert.ok(content.length > 300, file);
    assert.ok(rendered.length < 300, file);
    assert.ok(!rendered.includes("x".repeat(400)), file);

    const report = auditRepository({
      files: [file],
      contents: { [file]: content },
    });
    const overview = report.signals.find(
      (signal) => signal.id === "readme_overview",
    );
    assert.equal(overview.status, "warn", file);
    assert.equal(overview.points, 5, file);
  }
});

test("terminal control characters are removed from evidence and Markdown", () => {
  const report = auditRepository({
    files: ["README.md"],
    contents: {
      "README.md": "# Control fixture\n",
    },
    target: "repo\u001b]52;c;c2VjcmV0\u0007",
  });
  const markdown = toMarkdown(report);

  assert.doesNotMatch(sanitizeEvidence("\u001b[31mred\u0007"), /[\u001b\u0007]/);
  assert.doesNotMatch(markdown, /[\u001b\u0007]/);
});

test("Markdown report targets cannot emit workflow command markers", () => {
  const report = {
    tool: "shipskeptic-browser-preview",
    version: VERSION,
    target: "owner::repo::::secret",
    score: 28,
    max_score: 100,
    verdict: "Not ready for a cold visitor",
    counts: { pass: 0, warn: 0, fail: 1 },
    signals: [],
  };
  const markdown = toMarkdown(report);

  assert.ok(!markdown.includes("::"));
  assert.ok(markdown.includes("owner:\\u003arepo"));
});

test("malformed Markdown link destinations scan linearly", () => {
  const text = "[x](".repeat(12_000);
  const started = performance.now();
  const rendered = renderedReadmeText(text);

  assert.equal(rendered, text.replaceAll("[", "").replaceAll("]", ""));
  assert.ok(performance.now() - started < 3_000);
});

test("nested skill metadata does not override an incomplete root manifest", () => {
  const report = auditRepository({
    files: ["package.json", "examples/SKILL.md"],
    contents: {
      "package.json": JSON.stringify({ name: "root-package" }),
      "examples/SKILL.md":
        "---\nname: example\ndescription: Nested example metadata.\n---\n",
    },
  });
  const metadata = report.signals.find((signal) => signal.id === "metadata");

  assert.equal(metadata.status, "warn");
  assert.equal(metadata.evidence, "package.json");
});

test("a missing root manifest names ignored nested manifests", () => {
  const report = auditRepository({
    files: [
      "apps/web/package.json",
      "packaging/plugin/.claude-plugin/plugin.json",
    ],
  });
  const metadata = report.signals.find((signal) => signal.id === "metadata");

  assert.equal(metadata.status, "fail");
  assert.equal(metadata.points, 0);
  assert.match(metadata.evidence, /ignored 2 nested manifests/);
  assert.match(metadata.evidence, /apps\/web\/package\.json/);
  assert.match(metadata.fix, /repository root/);
  assert.match(metadata.fix, /\.codex-plugin\/plugin\.json/);
});

test("manifest fields must contain non-empty strings", () => {
  const emptyFixtures = [
    ["pyproject.toml", 'name = ""\ndescription = ""\n'],
    ["plugin.json", '{"name": "", "description": ""}\n'],
  ];
  for (const [manifest, content] of emptyFixtures) {
    const report = auditRepository({
      files: [manifest],
      contents: { [manifest]: content },
    });
    const metadata = report.signals.find((signal) => signal.id === "metadata");
    assert.equal(metadata.status, "warn");
  }

  const valid = auditRepository({
    files: ["pyproject.toml"],
    contents: {
      "pyproject.toml":
        '[project]\nname = "sample"\ndescription = "Read a sample project."\n',
    },
  });
  assert.equal(
    valid.signals.find((signal) => signal.id === "metadata").status,
    "pass",
  );
});

test("TOML metadata requires non-empty string values", () => {
  const invalid = [
    "[project]\nname = false\ndescription = 123\n",
    "[project]\nname = 123\ndescription = false\n",
    '[project]\nname = ["sample"]\ndescription = "Real description."\n',
    '[project]\nname = "sample"\ndescription = { text = "Real description." }\n',
    '[project]\nname = "sample"\ndescription = """"""\n',
  ];
  for (const content of invalid) {
    const report = auditRepository({
      files: ["pyproject.toml"],
      contents: { "pyproject.toml": content },
    });
    assert.equal(
      report.signals.find((signal) => signal.id === "metadata").status,
      "warn",
    );
  }

  const valid = auditRepository({
    files: ["pyproject.toml"],
    contents: {
      "pyproject.toml":
        "[project]\nname = 'sample'\n" +
        "description = '''A real multiline description.'''\n",
    },
  });
  assert.equal(
    valid.signals.find((signal) => signal.id === "metadata").status,
    "pass",
  );
});

test("frontmatter rejects empty YAML scalar and collection values", () => {
  for (const value of ["null", "~", "false", "true", '""', "''", "[]", "{}"]) {
    const meta = frontmatter(`---\nname: demo\ndescription: ${value}\n---\n`);
    assert.equal(meta.description, "");
  }

  assert.equal(
    frontmatter("---\nname: demo\ndescription: |\n  \n---\n").description,
    "",
  );
  assert.equal(
    frontmatter(
      "---\nname: demo\ndescription: |\n" +
        "  Review a repository before launch.\n---\n",
    ).description,
    "Review a repository before launch.",
  );
});

test("relative executable paths count as runnable commands", () => {
  assert.equal(
    firstRunnableCommand(["./scripts/demo.sh --help\n"]),
    "./scripts/demo.sh --help",
  );
});

test("license families do not invent version numbers", () => {
  assert.equal(licenseKind("Apache License"), "Apache");
  assert.equal(licenseKind("Apache License Version 1.1"), "Apache-1.1");
  assert.equal(licenseKind("Mozilla Public License"), "MPL");
  assert.equal(
    licenseKind("Mozilla Public License Version 1.1"),
    "MPL-1.1",
  );
  assert.equal(
    licenseKind(
      "Permission to use, copy, modify, and/or distribute this software " +
        "for any purpose with or without fee is hereby granted, provided " +
        "that the above copyright notice and this permission notice appear " +
        "in all copies.",
    ),
    "ISC",
  );
  assert.equal(
    licenseKind("GNU AFFERO GENERAL PUBLIC LICENSE\nVersion 3, 19 November 2007"),
    "AGPL-3",
  );
  assert.equal(
    licenseKind("GNU LESSER GENERAL PUBLIC LICENSE\nVersion 3, 29 June 2007"),
    "LGPL-3",
  );
  assert.equal(
    licenseKind("GNU LESSER GENERAL PUBLIC LICENSE\nVersion 2.1, February 1999"),
    "LGPL-2.1",
  );
  assert.equal(licenseKind("Eclipse Public License - v 2.0"), "EPL-2.0");
  assert.equal(
    licenseKind("Boost Software License - Version 1.0 - August 17th, 2003"),
    "BSL-1.0",
  );
  assert.equal(
    licenseKind("The Artistic License 2.0\nCopyright (c) 2000-2006"),
    "Artistic-2.0",
  );
  assert.equal(
    licenseKind(
      "Copyright (C) 1995-2024 Jean-loup Gailly and Mark Adler\n\n" +
        "This software is provided 'as-is', without any express or implied " +
        "warranty. In no event will the authors be held liable for any damages " +
        "arising from the use of this software.\n\n" +
        "Permission is granted to anyone to use this software for any purpose, " +
        "including commercial applications, and to alter it and redistribute " +
        "it freely, subject to the following restrictions:",
    ),
    "Zlib",
  );
});

test("license detection normalizes newline-separated ISC text", () => {
  assert.equal(
    licenseKind(
      "Permission to use, copy, modify, and/or distribute this software\n" +
        "for any purpose with or without fee is hereby granted, provided\n" +
        "that the above copyright notice and this permission notice\n" +
        "appear in all copies.",
    ),
    "ISC",
  );
});

test("license family mentions do not override the title", () => {
  const gplV2 =
    "GNU GENERAL PUBLIC LICENSE\nVersion 2, June 1991\n\n" +
    "Some other Free Software Foundation software is covered by the " +
    "GNU Lesser General Public License instead.";
  const gplV3 =
    "GNU GENERAL PUBLIC LICENSE\nVersion 3, 29 June 2007\n\n" +
    "The GNU Affero General Public License is a separate license.";
  const eplV2 =
    "Eclipse Public License - v 2.0\n\n" +
    "Secondary License means either the GNU General Public License, " +
    "Version 2.0, or any later versions of that license.";
  const mplV2 =
    "Mozilla Public License Version 2.0\n\n" +
    "Secondary licenses include the GNU General Public License, " +
    "Version 2.0, and the GNU Lesser General Public License, Version 2.1.";
  assert.equal(licenseKind(gplV2), "GPL");
  assert.equal(licenseKind(gplV3), "GPL");
  assert.equal(licenseKind(eplV2), "EPL-2.0");
  assert.equal(licenseKind(mplV2), "MPL-2.0");
});

test("GPL mentions require title evidence", () => {
  assert.equal(
    licenseKind(
      "Proprietary software. It is not licensed under the GNU General Public License.",
    ),
    null,
  );
  assert.equal(
    licenseKind(
      "Permission is hereby granted, free of charge, to any person. " +
        "This notice references the GNU General Public License.",
    ),
    "MIT",
  );
  assert.equal(
    licenseKind(
      "The Artistic License 2.0\nCopyright (c) 2000-2006. " +
        "The GNU General Public License is not the governing license.",
    ),
    "Artistic-2.0",
  );
});

test("a nested license does not mask a missing repository license", () => {
  const report = auditRepository({
    files: ["README.md", "examples/LICENSE"],
    contents: {
      "README.md": "# Demo\n\nA small public example.\n",
      "examples/LICENSE":
        "Permission is hereby granted, free of charge, to any person obtaining a copy.",
    },
  });
  const license = report.signals.find((signal) => signal.id === "license");

  assert.equal(license.status, "fail");
  assert.equal(license.points, 0);
  assert.equal(license.evidence, "No license file found");
});

test("a third-party license notice does not mask a missing project license", () => {
  const report = auditRepository({
    files: ["LICENSE-THIRD-PARTY.txt"],
    contents: {
      "LICENSE-THIRD-PARTY.txt":
        "Permission is hereby granted, free of charge, to any person obtaining a copy.",
    },
  });
  const license = report.signals.find((signal) => signal.id === "license");

  assert.equal(license.status, "fail");
  assert.equal(license.evidence, "No license file found");
});

test("quickstart does not borrow shell blocks from a later section", () => {
  const report = auditRepository({
    files: ["README.md"],
    contents: {
      "README.md":
        "# Project\n\n" +
        "This project explains a real outcome for a visitor who is trying it for the first time.\n\n" +
        "## Quickstart\n\n" +
        "Read the setup notes below before continuing.\n\n" +
        "## Reference\n\n" +
        "```bash\npython3 demo.py\n```\n",
    },
  });
  const quickstart = report.signals.find(
    (signal) => signal.id === "quickstart",
  );

  assert.equal(quickstart.status, "warn");
  assert.equal(quickstart.points, 4);
});

test("nested workflow directories and fixture files are not positive evidence", () => {
  const report = auditRepository({
    files: [
      "README.md",
      ".github/workflows/archive/old.yml",
      "tests/README.md",
      "tests/fixtures/test_fixture.py",
      "tests/fixtures/output.png",
    ],
    contents: {
      "README.md":
        "# Fixture\n\nA project without a documented verification path.\n",
      ".github/workflows/archive/old.yml":
        "jobs:\n  test:\n    steps:\n      - run: echo old\n",
      "tests/README.md": "Testing notes, not an executable check.\n",
      "tests/fixtures/test_fixture.py": "import unittest\n",
      "tests/fixtures/output.png": "not a code test\n",
    },
  });
  const ci = report.signals.find((signal) => signal.id === "ci");
  const verification = report.signals.find(
    (signal) => signal.id === "verification",
  );

  assert.equal(ci.status, "fail");
  assert.equal(ci.points, 0);
  assert.equal(verification.status, "fail");
  assert.equal(verification.points, 0);
});

test("source file names starting with Security do not satisfy support evidence", () => {
  const report = auditRepository({
    files: ["README.md", "src/main/SecurityConfig.java"],
    contents: {
      "README.md":
        "# Source Fixture\n\nA project with no documented help route.\n",
      "src/main/SecurityConfig.java": "final class SecurityConfig {}\n",
    },
  });
  const support = report.signals.find((signal) => signal.id === "support");

  assert.equal(support.status, "fail");
  assert.equal(support.points, 0);
});

test("support headings use word boundaries", () => {
  for (const [title, expected] of [
    ["Support", "pass"],
    ["Security", "pass"],
    ["Help", "pass"],
    ["FAQ", "pass"],
    ["FAQs", "pass"],
    ["Getting Help", "pass"],
    ["Support and security", "fail"],
    ["Supported Python versions", "fail"],
    ["Helpers", "fail"],
    ["Need help", "fail"],
    ["Security policy", "fail"],
    ["FAQ archive", "fail"],
  ]) {
    const report = auditRepository({
      files: ["README.md"],
      contents: {
        "README.md": `# ${title}\n\nA project README with a clearly named section.\n`,
      },
    });
    const support = report.signals.find((signal) => signal.id === "support");
    assert.equal(support.status, expected, title);
  }
});

test("manifest support routes pass without exposing their URLs", () => {
  const cases = [
    [
      "pyproject.toml",
      '[project]\nname = "demo"\ndescription = "Demo package."\n\n' +
        "[project.urls]\n" +
        '"Issue Tracker" = "https://example.invalid/issues?token=py-secret"\n',
      "pyproject.toml: project.urls Issue Tracker",
      "py-secret",
    ],
    [
      "package.json",
      JSON.stringify({
        name: "demo",
        description: "Demo package.",
        bugs: {
          url: "https://example.invalid/issues?token=js-secret",
        },
      }),
      "package.json: bugs.url",
      "js-secret",
    ],
    [
      "composer.json",
      JSON.stringify({
        name: "vendor/demo",
        description: "Demo package.",
        support: {
          security: "https://example.invalid/security?token=php-secret",
        },
      }),
      "composer.json: support.security",
      "php-secret",
    ],
  ];
  for (const [manifest, content, expected, secret] of cases) {
    const report = auditRepository({
      files: ["README.md", manifest],
      contents: {
        "README.md":
          "# Demo\n\nA project README without a dedicated support section.\n",
        [manifest]: content,
      },
    });
    const support = report.signals.find((signal) => signal.id === "support");

    assert.equal(support.status, "pass", manifest);
    assert.equal(support.points, 6, manifest);
    assert.equal(support.evidence, expected, manifest);
    assert.ok(!support.evidence.includes(secret), manifest);
  }
});

test("unrelated manifest URLs and fake TOML tables do not satisfy support", () => {
  const cases = [
    [
      "pyproject.toml",
      '[project]\nname = "demo"\ndescription = "Demo package."\n\n' +
        '[project.urls]\nHomepage = "https://example.invalid"\n',
    ],
    [
      "pyproject.toml",
      '[project]\nnotes = """\n[project.urls]\n' +
        'Support = "https://example.invalid/help"\n"""\n',
    ],
    ["package.json", '{"name": "demo", "bugs": {}}\n'],
    [
      "composer.json",
      '{"name": "vendor/demo", "support": {"source": ' +
        '"https://example.invalid/source"}}\n',
    ],
  ];
  for (const [manifest, content] of cases) {
    const report = auditRepository({
      files: ["README.md", manifest],
      contents: {
        "README.md":
          "# Demo\n\nA project README without a support route.\n",
        [manifest]: content,
      },
    });
    const support = report.signals.find((signal) => signal.id === "support");

    assert.equal(support.status, "fail", manifest);
    assert.equal(support.points, 0, manifest);
  }
});

test("TOML metadata requires accepted sections and deep JSON does not crash", () => {
  const emptyDescription = auditRepository({
    files: ["pyproject.toml"],
    contents: {
      "pyproject.toml":
        '[project]\nname = "sample"\ndescription = ""\n',
    },
  });
  assert.equal(
    emptyDescription.signals.find((signal) => signal.id === "metadata").status,
    "warn",
  );

  const scoped = auditRepository({
    files: ["pyproject.toml"],
    contents: {
      "pyproject.toml":
        '[tool.notes]\nname = "sample"\ndescription = "Not project metadata."\n',
    },
  });
  assert.equal(
    scoped.signals.find((signal) => signal.id === "metadata").status,
    "warn",
  );

  const deepArray = `${"[".repeat(50_000)}${"]".repeat(50_000)}`;
  const deep = auditRepository({
    files: ["package.json"],
    contents: {
      "package.json": `{"name": ${deepArray}}\n`,
    },
  });
  const metadata = deep.signals.find((signal) => signal.id === "metadata");
  assert.equal(metadata.status, "warn");
  assert.equal(metadata.points, 4);
});

test("workflow run detection does not consume a value from the next line", () => {
  const report = auditRepository({
    files: [".github/workflows/ci.yml"],
    contents: {
      ".github/workflows/ci.yml":
        "name: ci\njobs:\n  test:\n    steps:\n      - run:\n\n        uses: actions/checkout@v4\n",
    },
  });
  const ci = report.signals.find((signal) => signal.id === "ci");

  assert.equal(ci.status, "warn");
});

test("workflow detection requires commands and reports the matching file", () => {
  for (const workflow of [
    "jobs:\n  test:\n    steps:\n      - run: # TODO\n",
    'jobs:\n  test:\n    steps:\n      - run: ""\n',
    "jobs:\n  test:\n    steps:\n      - run: ''\n",
    "jobs:\n  test:\n    steps:\n      - run: null\n",
    "jobs:\n  test:\n    steps:\n      - run: |\n          # comment only\n",
    "jobs:\n  call:\n    uses: example/repo/.github/workflows/ci.yml@main\n" +
      "    env:\n      run: setting\n",
    "jobs:\n  test:\n    steps:\n      - name: Demo\n" +
      "        env:\n          run: setting\n",
  ]) {
    const report = auditRepository({
      files: [".github/workflows/ci.yml"],
      contents: { ".github/workflows/ci.yml": workflow },
    });
    assert.equal(
      report.signals.find((signal) => signal.id === "ci").status,
      "warn",
    );
  }

  const report = auditRepository({
    files: [
      ".github/workflows/a-reusable.yml",
      ".github/workflows/b-test.yml",
    ],
    contents: {
      ".github/workflows/a-reusable.yml":
        "name: reusable\non: [push]\njobs:\n  call:\n" +
        "    uses: example/repo/.github/workflows/ci.yml@main\n",
      ".github/workflows/b-test.yml":
        "name: test\non: [push]\njobs:\n  test:\n" +
        "    runs-on: ubuntu-latest\n    steps:\n" +
        "      - run: echo ready\n",
    },
  });
  const ci = report.signals.find((signal) => signal.id === "ci");
  assert.equal(ci.status, "pass");
  assert.equal(ci.evidence, ".github/workflows/b-test.yml");
});

test("fixes are ranked by available points and Markdown includes limits", () => {
  const report = {
    tool: "shipskeptic-browser-preview",
    version: "0.4.0",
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
    ".github/workflows/archive/old.yml",
    "CHANGELOG.md",
    "CONTRIBUTING.md",
    "composer.json",
    "examples/LICENSE",
    "examples/SKILL.md",
    "examples/composer.json",
    "LICENSE",
    "LICENSE-THIRD-PARTY.txt",
    "README.md",
    "SKILL.md",
    "package.json",
    "site/package.json",
  ];
  const selected = selectContentPaths(files);

  assert.ok(selected.paths.includes("README.md"));
  assert.ok(selected.paths.includes("LICENSE"));
  assert.ok(!selected.paths.includes("LICENSE-THIRD-PARTY.txt"));
  assert.ok(selected.paths.includes("SKILL.md"));
  assert.ok(selected.paths.includes("package.json"));
  assert.ok(selected.paths.includes("composer.json"));
  assert.ok(!selected.paths.includes("site/package.json"));
  assert.ok(!selected.paths.includes("examples/composer.json"));
  assert.ok(!selected.paths.includes("examples/SKILL.md"));
  assert.ok(!selected.paths.includes("examples/LICENSE"));
  assert.ok(!selected.paths.includes(".github/workflows/archive/old.yml"));
  assert.ok(selected.paths.includes(".github/workflows/a.yml"));
  assert.equal(selected.omittedWorkflowCount, 0);
});

test("content selection accepts README aliases and caps inspected test files", () => {
  for (const readme of ["README.markdown", "README.rest"]) {
    const selected = selectContentPaths([readme]);
    assert.ok(selected.paths.includes(readme), readme);
  }

  const candidates = Array.from(
    { length: 27 },
    (_, index) => `tests/test_${String(index).padStart(2, "0")}.py`,
  );
  const selected = selectContentPaths([
    "README.rest",
    "LICENCE.txt",
    "license_check.py",
    "LICENSE-THIRD-PARTY.txt",
    "tests/__init__.py",
    "tests/conftest.py",
    "tests/fixtures/test_fixture.py",
    ...candidates,
  ]);

  assert.ok(selected.paths.includes("README.rest"));
  assert.ok(selected.paths.includes("LICENCE.txt"));
  assert.ok(!selected.paths.includes("license_check.py"));
  assert.ok(!selected.paths.includes("LICENSE-THIRD-PARTY.txt"));
  assert.ok(!selected.paths.includes("tests/__init__.py"));
  assert.ok(!selected.paths.includes("tests/conftest.py"));
  assert.ok(!selected.paths.includes("tests/fixtures/test_fixture.py"));
  assert.equal(
    selected.paths.filter((path) => path.startsWith("tests/test_")).length,
    24,
  );
  assert.ok(selected.paths.includes(candidates[23]));
  assert.ok(!selected.paths.includes(candidates[24]));
  assert.equal(selected.omittedTestCount, 3);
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

test("public repository loading warns when extra test files are skipped", async () => {
  const testPaths = Array.from(
    { length: 26 },
    (_, index) => `tests/test_${String(index).padStart(2, "0")}.py`,
  );
  const rawRequests = [];
  const fetchImpl = async (url) => {
    const href = String(url);
    if (href === "https://api.github.com/repos/owner/demo") {
      return jsonResponse({ default_branch: "main", private: false });
    }
    if (href.includes("/git/trees/main?recursive=1")) {
      return jsonResponse({
        sha: "tree-sha",
        truncated: false,
        tree: testPaths.map((path) => ({
          path,
          type: "blob",
          mode: "100644",
        })),
      });
    }
    if (href.startsWith("https://raw.githubusercontent.com/owner/demo/main/")) {
      rawRequests.push(href);
      return new Response("assert True\n", { status: 200 });
    }
    throw new Error(`Unexpected URL: ${href}`);
  };

  const result = await loadPublicRepository({
    owner: "owner",
    repo: "demo",
    fetchImpl,
    onStage: () => {},
  });

  assert.equal(rawRequests.length, 24);
  assert.deepEqual(result.warnings, [
    "Only the first 24 test files were read; 2 more were not inspected.",
  ]);
});

test("public repository reads stop at the byte limit and preserve UTF-8", async () => {
  const readmeEntry = { path: "README.md", type: "blob", mode: "100644" };
  const loadWith = async (tree, responses) => {
    const fetchImpl = async (url) => {
      const href = String(url);
      if (href === "https://api.github.com/repos/owner/demo") {
        return jsonResponse({
          default_branch: "main",
          private: false,
          stargazers_count: 0,
        });
      }
      if (href.includes("/git/trees/main?recursive=1")) {
        return jsonResponse({ sha: "tree-sha", truncated: false, tree });
      }
      for (const [suffix, response] of responses) {
        if (href.endsWith(`/${suffix}`)) {
          return response;
        }
      }
      throw new Error(`Unexpected URL: ${href}`);
    };
    return loadPublicRepository({
      owner: "owner",
      repo: "demo",
      fetchImpl,
      onStage: () => {},
    });
  };

  const exact = await loadWith([readmeEntry], [
    ["README.md", new Response("a".repeat(MAX_TEXT_BYTES))],
  ]);
  assert.equal(exact.contents["README.md"].length, MAX_TEXT_BYTES);
  assert.deepEqual(exact.truncatedFiles, []);
  assert.deepEqual(exact.warnings, []);

  let cancelled = false;
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(
        new TextEncoder().encode("a".repeat(MAX_TEXT_BYTES + 100)),
      );
    },
    pull(controller) {
      controller.enqueue(new TextEncoder().encode("tail"));
    },
    cancel() {
      cancelled = true;
    },
  });
  const oversized = await loadWith([readmeEntry], [
    ["README.md", new Response(stream)],
  ]);
  assert.ok(cancelled);
  assert.equal(oversized.contents["README.md"].length, MAX_TEXT_BYTES);
  assert.deepEqual(oversized.truncatedFiles, ["README.md"]);
  assert.deepEqual(oversized.warnings, [
    `1 file was truncated at ${MAX_TEXT_BYTES} bytes; content beyond that limit was ignored (first: README.md).`,
  ]);

  const multibyteSource =
    "a" + "é".repeat(MAX_TEXT_BYTES / 2) + "tail";
  const multibyte = await loadWith([readmeEntry], [
    [
      "README.md",
      new Response(Buffer.from(multibyteSource, "utf8")),
    ],
  ]);
  assert.ok(multibyte.truncatedFiles.includes("README.md"));
  assert.ok(!multibyte.contents["README.md"].includes("\uFFfd"));
  assert.ok(multibyte.contents["README.md"].startsWith("aé"));
  assert.ok(multibyte.contents["README.md"].endsWith("é"));
  assert.equal(multibyte.contents["README.md"].length, MAX_TEXT_BYTES / 2);

  const aggregate = await loadWith(
    [
      readmeEntry,
      { path: "LICENSE", type: "blob", mode: "100644" },
    ],
    [
      ["README.md", new Response("a".repeat(MAX_TEXT_BYTES + 5))],
      ["LICENSE", new Response("b".repeat(MAX_TEXT_BYTES + 5))],
    ],
  );
  assert.equal(aggregate.truncatedFiles.length, 2);
  assert.ok(aggregate.truncatedFiles.includes("README.md"));
  assert.ok(aggregate.truncatedFiles.includes("LICENSE"));
  assert.equal(aggregate.warnings.length, 1);
  assert.match(
    aggregate.warnings[0],
    new RegExp(
      `^2 files were truncated at ${MAX_TEXT_BYTES} bytes; content beyond that limit was ignored \\(first: ${aggregate.truncatedFiles[0]}\\)\\.$`,
    ),
  );
});

test("the public site exposes canonical, social, and crawler metadata", () => {
  const site = path.join(ROOT, "site");
  const html = readFileSync(path.join(site, "index.html"), "utf8");
  const robots = readFileSync(path.join(site, "robots.txt"), "utf8");
  const sitemap = readFileSync(path.join(site, "sitemap.xml"), "utf8");
  const canonical = "https://forrestsweet.github.io/shipskeptic/";
  const socialImage =
    "https://forrestsweet.github.io/shipskeptic/assets/social-card.png";
  const compactHtml = html.replace(/\s+/g, " ");

  assert.ok(
    compactHtml.includes(`<link rel="canonical" href="${canonical}" />`),
  );
  assert.ok(
    compactHtml.includes(
      `<meta property="og:url" content="${canonical}" />`,
    ),
  );
  assert.ok(
    compactHtml.includes(
      `<meta property="og:image" content="${socialImage}" />`,
    ),
  );
  assert.ok(
    compactHtml.includes(
      '<meta name="twitter:card" content="summary_large_image" />',
    ),
  );
  const structuredData = html.match(
    /<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/,
  );
  assert.ok(structuredData, "expected JSON-LD metadata");
  const application = JSON.parse(structuredData[1]);
  assert.equal(application["@type"], "SoftwareApplication");
  assert.equal(application.url, canonical);
  assert.equal(application.image, socialImage);
  assert.equal(application.softwareVersion, "0.4.40");
  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Allow: \/$/m);
  assert.ok(robots.includes(`Sitemap: ${canonical}sitemap.xml`));
  assert.ok(sitemap.includes(`<loc>${canonical}</loc>`));
});

test("the social card is a real 1200 by 760 PNG", () => {
  const image = readFileSync(
    path.join(ROOT, "site", "assets", "social-card.png"),
  );
  const signature = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ]);

  assert.ok(image.subarray(0, 8).equals(signature));
  assert.equal(image.readUInt32BE(16), 1200);
  assert.equal(image.readUInt32BE(20), 760);
  assert.ok(image.length > 50_000);
});

test("the bundled browser example matches the public incomplete fixture", () => {
  const fixture = path.join(ROOT, "examples", "sample-incomplete-repo");
  const { files, contents } = loadDirectory(fixture);
  const report = auditRepository({
    files: SAMPLE_ANALYSIS.files,
    contents: SAMPLE_ANALYSIS.contents,
    target: SAMPLE_TARGET.fullName,
  });

  assert.deepEqual(SAMPLE_ANALYSIS.files, files);
  assert.deepEqual(SAMPLE_ANALYSIS.contents, contents);
  assert.equal(report.target, SAMPLE_TARGET.fullName);
  assert.equal(report.score, 32);
  assert.equal(report.verdict, "Not ready for a cold visitor");
  assert.deepEqual(report.counts, { pass: 4, warn: 0, fail: 9 });
});

test("the public site offers the bundled example without the API", () => {
  const site = path.join(ROOT, "site");
  const html = readFileSync(path.join(site, "index.html"), "utf8");
  const app = readFileSync(path.join(site, "app.js"), "utf8");

  assert.match(html, /id="load-example"/);
  assert.match(app, /query\.get\("example"\) === "1"/);
  assert.match(app, /No GitHub API request was made\./);
});

test("latest request controller aborts superseded and cancelled requests", () => {
  class FakeController {
    aborted = false;

    abort() {
      this.aborted = true;
    }
  }

  const requests = createLatestRequestController(FakeController);
  const first = requests.begin();
  const second = requests.begin();

  assert.equal(first.aborted, true);
  assert.equal(second.aborted, false);
  assert.equal(requests.isCurrent(first), false);
  assert.equal(requests.isCurrent(second), true);

  requests.cancel();
  assert.equal(second.aborted, true);
  assert.equal(requests.isCurrent(second), false);
});

test("finishing stale requests never clears or controls the latest request", () => {
  class FakeController {
    aborted = false;

    abort() {
      this.aborted = true;
    }
  }

  const requests = createLatestRequestController(FakeController);
  const first = requests.begin();
  const second = requests.begin();

  assert.equal(requests.finish(first), false);
  assert.equal(requests.isCurrent(second), true);
  assert.equal(requests.finish(second), true);
  assert.equal(requests.isCurrent(second), false);
  assert.equal(requests.finish(second), false);
});

test("README security boundary matches the subprocess-free scanner", () => {
  const readme = readFileSync(path.join(ROOT, "README.md"), "utf8");
  const scanner = readFileSync(
    path.join(ROOT, "skills", "shipskeptic", "scripts", "preflight.py"),
    "utf8",
  );

  assert.doesNotMatch(scanner, /^import subprocess$/m);
  assert.doesNotMatch(readme, /git tag --list/);
  assert.match(
    readme,
    /does not spawn subprocesses or invoke Git\. It reads\s+tag refs directly from `\.git\/packed-refs` and `\.git\/refs\/tags`/,
  );
});

test("CommonJS and Node test commands distinguish test flags from target arguments", () => {
  const verification = (file, content) =>
    auditRepository({
      files: [file],
      contents: { [file]: content },
    }).signals.find((signal) => signal.id === "verification");

  assert.equal(
    verification(
      "tests/add.test.cjs",
      "const test = require('node:test');\n" +
        "test('fixture', () => {});\n",
    ).status,
    "pass",
  );

  for (const command of [
    "node --test tests/add.test.cjs",
    "node --test-only tests/add.test.cjs",
  ]) {
    const signal = verification("README.md", `Run \`${command}\`.\n`);
    assert.equal(signal.status, "pass", command);
    assert.equal(signal.evidence, "README.md: documented test command", command);
  }

  const rejected = verification(
    "README.md",
    "Run `node script.js -- --test`.\n",
  );
  assert.equal(rejected.status, "fail");
});

test("documented verification accepts argument-free test runners", () => {
  for (const runner of ["rspec", "phpunit", "tox", "nox"]) {
    const signal = auditRepository({
      files: ["README.md"],
      contents: { "README.md": `Run \`${runner}\`.\n` },
    }).signals.find((candidate) => candidate.id === "verification");

    assert.equal(signal.status, "pass", runner);
    assert.equal(signal.evidence, "README.md: documented test command", runner);
  }
});

test("PowerShell Pester markers require real calls", () => {
  const verification = (source) =>
    auditRepository({
      files: ["tests/helper.ps1"],
      contents: { "tests/helper.ps1": source },
    }).signals.find((signal) => signal.id === "verification");

  for (const source of [
    'Describe "fixture" { It "works" { $true | Should -Be $true } }\n',
    'Context "fixture" { It "works" { $true } }\n',
  ]) {
    assert.equal(verification(source).status, "pass", source);
  }
  for (const source of [
    'function Describe { It "fixture" { $true } }\n',
    'Write-Output \'Describe "fixture" { It "quoted" { } }\'\n',
    '# Describe "fixture" { It "comment" { $true } }\n',
  ]) {
    assert.equal(verification(source).status, "fail", source);
  }
});

test("Python test detection follows top-level markers, aliases, and inheritance", () => {
  const verification = (source) =>
    auditRepository({
      files: ["tests/helper.py"],
      contents: { "tests/helper.py": source },
    }).signals.find((signal) => signal.id === "verification");
  const cases = [
    [
      "class ExampleTests:\n" +
        "    def test_real(self):\n" +
        "        pass\n",
      "fail",
    ],
    [
      "class TestExample:\n" +
        "    def test_real(self):\n" +
        "        pass\n",
      "pass",
    ],
    [
      "from unittest import TestCase as Base\n" +
        "class Example(Base):\n" +
        "    def test_real(self):\n" +
        "        pass\n",
      "pass",
    ],
    [
      "import unittest as u\n" +
        "class Example(u.TestCase):\n" +
        "    def test_real(self):\n" +
        "        pass\n",
      "pass",
    ],
    [
      "import unittest\n" +
        "class Base(unittest.TestCase):\n" +
        "    def test_base(self):\n" +
        "        pass\n" +
        "class Child(Base):\n" +
        "    def test_child(self):\n" +
        "        pass\n",
      "pass",
    ],
    ["async def test_module():\n    pass\n", "pass"],
    ["def testbroken(:\n    pass\n", "fail"],
  ];

  for (const [source, expected] of cases) {
    assert.equal(verification(source).status, expected, source);
  }
});

test("JavaScript helpers, declarations, and object methods are not assertions", () => {
  const verification = (source) =>
    auditRepository({
      files: ["tests/helper.js"],
      contents: { "tests/helper.js": source },
    }).signals.find((signal) => signal.id === "verification");

  for (const source of [
    "const helper = () => assert(value);\n",
    "const assert = undefined;\n",
    "export default function expect(value) { return value; }\n",
    "const object = { assert(value) { return value; } };\n",
  ]) {
    assert.equal(verification(source).status, "fail", source);
  }
  for (const source of [
    "assert(value === expected);\n",
    "expect(value).toBe(expected);\n",
  ]) {
    assert.equal(verification(source).status, "pass", source);
  }
});

test("Rust inline test attributes ignore comments and literals", () => {
  const verification = (source) =>
    auditRepository({
      files: ["src/lib.rs"],
      contents: { "src/lib.rs": source },
    }).signals.find((signal) => signal.id === "verification");

  for (const source of [
    "#[test]\nfn works() {}\n",
  ]) {
    assert.equal(verification(source).status, "pass", source);
  }
  for (const source of [
    "// #[test]\nfn helper() {}\n",
    "/* #[test] */\nfn helper() {}\n",
    'const LABEL: &str = "#[test]";\n',
    'const LABEL: &str = r#"#[test]"#;\n',
    "fn helper(value: u8) { test(value); }\n",
  ]) {
    assert.equal(verification(source).status, "fail", source);
  }
});

test("shell, Ruby, and PHP heredoc bodies are masked before test detection", () => {
  const verification = (file, content) =>
    auditRepository({
      files: [file],
      contents: { [file]: content },
    }).signals.find((signal) => signal.id === "verification");
  const hiddenCases = [
    ["tests/helper.sh", "cat <<'EOF'\npytest -q\nEOF\n"],
    ["tests/helper.sh", "cat <<-EOF\n\tpytest -q\n\tEOF\n"],
    ["tests/helper.rb", "value = <<~EOF\nrspec\nEOF\n"],
    ["tests/helper.php", "<?php\n$value = <<<'EOF';\npytest -q\nEOF;\n"],
    ["tests/helper.sh", "cat <<EOF\npytest -q\n"],
    ["tests/helper.rb", "value = <<EOF\nrspec\n"],
    ["tests/helper.php", "<?php\n$value = <<<EOF\npytest -q\n"],
  ];

  for (const [file, content] of hiddenCases) {
    assert.equal(verification(file, content).status, "fail", file);
  }

  const hiddenReadme = verification(
    "README.md",
    "## Verification\n\n```bash\ncat <<'EOF'\npytest -q\nEOF\n```\n",
  );
  assert.equal(hiddenReadme.status, "fail");

  const visibleReadme = verification(
    "README.md",
    "## Verification\n\n```bash\ncat <<'EOF'\nquiet\nEOF\npytest -q\n```\n",
  );
  assert.equal(visibleReadme.status, "pass");
  assert.equal(visibleReadme.evidence, "README.md: documented test command");
});

test("JavaScript regex context survives block boundaries and stays bounded", () => {
  const verification = (source) =>
    auditRepository({
      files: ["tests/helper.js"],
      contents: { "tests/helper.js": source },
    }).signals.find((signal) => signal.id === "verification");

  for (const source of [
    "if (ready) {} /test(value)/.exec(input);",
    "while (ready) {} /test(value)/.exec(input);",
    "for (;;) {} /test(value)/.exec(input);",
    "try {} finally {} /test(value)/.exec(input);",
    "try {} catch {} /test(value)/.exec(input);",
    "function run() {} /test(value)/.exec(input);",
    "class Runner {} /test(value)/.exec(input);",
    "async function run() {} /test(value)/.exec(input);",
    "export function run() {} /test(value)/.exec(input);",
  ]) {
    assert.equal(verification(source).status, "fail", source);
  }
  assert.equal(verification("const ratio = {} / test(value);").status, "pass");
  assert.equal(verification("const helper = { test(value) {} };").status, "fail");

  const hostile = "value = / [\n".repeat(10_000);
  const started = performance.now();
  const signal = verification(hostile);
  const elapsed = performance.now() - started;

  assert.equal(signal.status, "fail");
  assert.ok(elapsed < 3_000, `expected bounded regex scan, took ${elapsed}ms`);
});

test("Markdown rejects tab-indented ATX headings and retains inline literals", () => {
  assert.deepEqual(markdownHeadings("\t## Support"), []);
  assert.deepEqual(markdownHeadings("###\tSupport"), ["Support"]);
  assert.equal(
    renderedReadmeText("Use `sqlite-utils` now."),
    "Use sqlite-utils now.",
  );

  const overview =
    (
      "This project helps maintainers inspect `sqlite-utils` safely and quickly " +
      "while keeping setup simple. "
    ).repeat(4);
  const report = auditRepository({
    files: ["README.md"],
    contents: { "README.md": `# Fixture\n\n${overview}\n` },
  });
  assert.equal(
    report.signals.find((signal) => signal.id === "readme_overview").status,
    "pass",
  );
});

test("unclosed Markdown fences are recorded and masked when rendered", () => {
  const markdown = "```python\npytest -q\n";
  assert.deepEqual(fencedBlocks(markdown), [["python", "pytest -q"]]);
  assert.equal(renderedReadmeText(markdown, "markdown"), "");
});

test("HTML image attributes honor complete attribute-name boundaries", () => {
  const overview =
    "This project explains a concrete result for a first-time visitor. ".repeat(
      6,
    );
  const assess = (files, contents) =>
    auditRepository({ files, contents }).signals.find(
      (signal) => signal.id === "visible_proof",
    );

  assert.equal(
    assess(
      ["README.md"],
      {
        "README.md":
          `# Fixture\n\n${overview}\n\n` +
          '<img data-src="demo.png" data-alt="demo">\n',
      },
    ).status,
    "fail",
  );
  assert.equal(
    assess(
      ["README.md", "demo.png"],
      {
        "README.md":
          `# Fixture\n\n${overview}\n\n` +
          '<img src="demo.png" data-alt="demo">\n',
        "demo.png": "image fixture",
      },
    ).status,
    "pass",
  );
});

test("read here-string assignment probing fails closed within its budget", () => {
  const targets = Array.from({ length: 65 }, (_, index) => `VALUE_${index}`).join(
    " ",
  );
  const operands = Array.from(
    { length: 65 },
    () => "<<< 'ordinary'",
  ).join(" ");
  const command = `read -r ${targets} ${operands}`;
  const started = performance.now();
  const evidence = sanitizeEvidence(command, 500);
  const elapsed = performance.now() - started;

  assert.equal(evidence, "[REDACTED]");
  assert.ok(elapsed < 3_000, `expected bounded assignment scan, took ${elapsed}ms`);
});

test("cross-block credential context keeps quickstart evidence fixed", () => {
  const readme =
    "# Cross Block Fixture\n\n" +
    "Cross Block Fixture explains a continued shell sequence for a reviewer " +
    "checking credential handling.\n\n" +
    "## Quickstart\n\n" +
    "```bash\n" +
    "LOGIN=alice:ReviewCanary42; python3 prepare.py\n" +
    "```\n\n" +
    "```bash\n" +
    'curl -u "$LOGIN" https://example.invalid\n' +
    "```\n";
  const report = auditRepository({
    files: ["README.md"],
    contents: { "README.md": readme },
  });
  const quickstart = report.signals.find(
    (signal) => signal.id === "quickstart",
  );
  const runnable = report.signals.find(
    (signal) => signal.id === "runnable_command",
  );

  assert.equal(quickstart.status, "pass");
  assert.equal(
    quickstart.evidence,
    "README.md: quickstart section: copy-paste command present",
  );
  assert.equal(runnable.status, "pass");
  assert.equal(runnable.evidence, "README.md: copy-paste command present");
  assert.ok(
    report.signals.every((signal) => !signal.evidence.includes("ReviewCanary42")),
  );
});

test("shell variable propagation and OpenSSL password options redact secrets", () => {
  const variableCases = [
    [
      'LOGIN=alice:fixture-variable; curl -u "$LOGIN" https://example.invalid',
      "LOGIN=[REDACTED]; curl -u [REDACTED] https://example.invalid",
    ],
    [
      'LOGIN=alice:fixture-variable; curl -u "${LOGIN}" https://example.invalid',
      "LOGIN=[REDACTED]; curl -u [REDACTED] https://example.invalid",
    ],
    [
      "LOGIN='alice:fixture-variable'; " +
        'curl -u "$LOGIN" https://example.invalid',
      "LOGIN=[REDACTED]; curl -u [REDACTED] https://example.invalid",
    ],
    [
      'LOGIN=alice:fixture-variable; ALIAS="$LOGIN"; ' +
        'curl -u "$ALIAS" https://example.invalid',
      "LOGIN=[REDACTED]; ALIAS=[REDACTED]; " +
        "curl -u [REDACTED] https://example.invalid",
    ],
    [
      "LOGIN=$(printf 'alice:fixture-variable'); " +
        'curl -u "$LOGIN" https://example.invalid',
      "LOGIN=[REDACTED]; curl -u [REDACTED] https://example.invalid",
    ],
    [
      "sh -c 'LOGIN=alice:fixture-variable; " +
        'curl -u "$LOGIN" https://example.invalid\'',
      "sh -c 'LOGIN=[REDACTED]; curl -u [REDACTED] " +
        "https://example.invalid'",
    ],
    [
      'export LOGIN=alice:fixture-export-secret; ' +
        'curl -u "$LOGIN" https://example.invalid',
      "export LOGIN=[REDACTED]; curl -u [REDACTED] https://example.invalid",
    ],
    [
      '$ local LOGIN=alice:fixture-local-secret; ' +
        'curl -u "$LOGIN" https://example.invalid',
      "$ local LOGIN=[REDACTED]; curl -u [REDACTED] https://example.invalid",
    ],
    [
      'LOGIN=alice:fixture-mixed-secret; echo "$LOGIN"; ' +
        'curl -u "$LOGIN" https://example.invalid',
      'LOGIN=[REDACTED]; echo "$LOGIN"; curl -u [REDACTED] ' +
        "https://example.invalid",
    ],
    [
      "read -r LOGIN <<< 'alice:ReadCanary42'; " +
        'curl -u "$LOGIN" https://example.invalid',
      "read -r LOGIN <<< [REDACTED]; curl -u [REDACTED] " +
        "https://example.invalid",
    ],
    [
      'LOGIN=alice:IndirectCanary42; NAME=LOGIN; ' +
        'curl -u "${!NAME}" https://example.invalid',
      "LOGIN=[REDACTED]; NAME=[REDACTED]; " +
        "curl -u [REDACTED] https://example.invalid",
    ],
    [
      "LOGIN=alice:NamerefCanary42; declare -n ALIAS=LOGIN; " +
        'curl -u "$ALIAS" https://example.invalid',
      "LOGIN=[REDACTED]; declare -n ALIAS=[REDACTED]; " +
        "curl -u [REDACTED] https://example.invalid",
    ],
  ];

  for (const [command, expected] of variableCases) {
    const evidence = sanitizeEvidence(command, 1_000);
    assert.equal(evidence, expected, command);
    assert.doesNotMatch(evidence, /fixture-|ReadCanary42|Canary42/, command);
  }

  const opensslCases = [
    [
      "LOGIN=alice:OpenSSLCanary42; openssl enc -aes-256-cbc -pass env:LOGIN",
      "LOGIN=[REDACTED]; openssl enc -aes-256-cbc -pass [REDACTED]",
    ],
    [
      "openssl enc -aes-256-cbc -passin pass:fixture-openssl",
      "openssl enc -aes-256-cbc -passin [REDACTED]",
    ],
    [
      "openssl pkcs12 -export -passout pass:fixture-openssl",
      "openssl pkcs12 -export -passout [REDACTED]",
    ],
    ["openssl enc -K fixture-openssl", "openssl enc -K [REDACTED]"],
    ["openssl enc -iv fixture-iv -k fixture-openssl", "openssl enc -iv fixture-iv -k [REDACTED]"],
  ];

  for (const [command, expected] of opensslCases) {
    const evidence = sanitizeEvidence(command, 1_000);
    assert.equal(evidence, expected, command);
    assert.doesNotMatch(evidence, /OpenSSLCanary42|fixture-openssl/);
  }
  assert.equal(
    sanitizeEvidence('DIR=build; cd "$DIR"', 1_000),
    'DIR=build; cd "$DIR"',
  );
});

test("Python inheritance traversal handles deep TestCase chains", () => {
  const lines = [
    "import unittest",
    "class Base(unittest.TestCase):",
    "    pass",
  ];
  let parent = "Base";
  for (let index = 0; index < 1_500; index += 1) {
    const name = `Layer${index}`;
    lines.push(`class ${name}(${parent}):`, "    pass");
    parent = name;
  }
  lines.push(
    `class TestLeaf(${parent}):`,
    "    def test_deep(self):",
    "        pass",
  );
  const started = performance.now();
  const report = auditRepository({
    files: ["tests/test_chain.py"],
    contents: { "tests/test_chain.py": `${lines.join("\n")}\n` },
  });
  const elapsed = performance.now() - started;
  const verification = report.signals.find(
    (signal) => signal.id === "verification",
  );

  assert.equal(verification.status, "pass");
  assert.ok(elapsed < 3_000, `expected linear inheritance walk, took ${elapsed}ms`);
});

test("nested JavaScript arrows stay bounded without false test evidence", () => {
  const source =
    "const nested = " +
    "const f = () => {".repeat(28_000) +
    "assert(value);" +
    "}".repeat(28_000) +
    ";";
  const started = performance.now();
  const report = auditRepository({
    files: ["tests/helper.js"],
    contents: { "tests/helper.js": source },
  });
  const elapsed = performance.now() - started;
  const verification = report.signals.find(
    (signal) => signal.id === "verification",
  );

  assert.ok(source.length > 500_000);
  assert.equal(verification.status, "fail");
  assert.ok(elapsed < 3_000, `expected linear arrow scan, took ${elapsed}ms`);
});

test("JavaScript and TypeScript runner calls exclude declarations", () => {
  const assess = (file, source) =>
    auditRepository({
      files: [file],
      contents: { [file]: source },
    }).signals.find((signal) => signal.id === "verification");

  for (const [file, source] of [
    ["tests/helper.js", "function test(value) {}\n"],
    ["tests/helper.js", "function describe(value) {}\n"],
    ["tests/helper.js", "class Runner { test(value) {} }\n"],
    ["tests/helper.js", "class Runner { it(value) {} }\n"],
    ["tests/helper.js", "const helper = { describe(value) {} };\n"],
    [
      "tests/helper.ts",
      "class Runner { test(value: string): void {} }\n",
    ],
  ]) {
    assert.equal(assess(file, source).status, "fail", `${file}: ${source}`);
  }

  for (const source of [
    'describe("suite", () => {});\n',
    'test("works", () => assert(true));\n',
    'it("works", () => {});\n',
  ]) {
    assert.equal(assess("tests/helper.js", source).status, "pass", source);
  }
});

test("Go verification accepts only real Test signatures", () => {
  const assess = (source) =>
    auditRepository({
      files: ["tests/add_test.go"],
      contents: { "tests/add_test.go": source },
    }).signals.find((signal) => signal.id === "verification");

  for (const source of [
    "package fixture\nfunc TestAdd(t *testing.T) {}\n",
    "package fixture\nfunc TestNamed(t *testing.T) {}\n",
    "package fixture\nfunc TestMain(m *testing.M) {}\n",
  ]) {
    assert.equal(assess(source).status, "pass", source);
  }
  for (const source of [
    "package fixture\nfunc testHelper() {}\n",
    "package fixture\nfunc TestWrong() {}\n",
    "package fixture\nfunc TestExtra(t *testing.T, value int) {}\n",
    "package fixture\nfunc Helper(t *testing.T) {}\n",
  ]) {
    assert.equal(assess(source).status, "fail", source);
  }
});

test("truncated test candidates are skipped in favor of complete files", () => {
  const report = auditRepository({
    files: ["README.md", "tests/huge.js", "tests/small.js"],
    contents: {
      "README.md": "# Demo\n\nA short but honest project README.\n",
      "tests/huge.js": 'test("truncated", () => {});\n',
      "tests/small.js": 'test("complete", () => assert(true));\n',
    },
    truncatedFiles: ["tests/huge.js"],
  });
  const verification = report.signals.find(
    (signal) => signal.id === "verification",
  );

  assert.equal(verification.status, "pass");
  assert.equal(verification.evidence, "tests/small.js");
});

test("local image proof requires an image extension and valid encoding", () => {
  const overview =
    "This project explains a concrete result for a first-time visitor. ".repeat(
      6,
    );
  const assess = (image, files, contents = {}) =>
    auditRepository({
      files: ["README.md", ...files],
      contents: {
        "README.md": `# Demo\n\n${overview}\n\n![Output](${image})\n`,
        ...contents,
      },
    }).signals.find((signal) => signal.id === "visible_proof");

  assert.equal(
    assess("docs/screen.txt", ["docs/screen.txt"], {
      "docs/screen.txt": "not an image",
    }).status,
    "fail",
  );
  assert.equal(
    assess(
      "docs/screen%20shot.png",
      ["docs/screen shot.png"],
      { "docs/screen shot.png": "image fixture" },
    ).status,
    "pass",
  );
  assert.equal(
    assess("docs/screen%ZZ.png", ["docs/screen%ZZ.png"], {
      "docs/screen%ZZ.png": "image fixture",
    }).status,
    "warn",
  );
});

test("Markdown reference definitions require a real visible use", () => {
  const overview =
    "This project explains a concrete result for a first-time visitor. ".repeat(
      6,
    );
  const unused = auditRepository({
    files: ["README.md"],
    contents: {
      "README.md":
        `# Demo\n\n${overview}\n\n` +
        "[demo]: https://example.com/playground\n",
    },
  }).signals.find((signal) => signal.id === "visible_proof");
  const used = auditRepository({
    files: ["README.md", "docs/dashboard.png"],
    contents: {
      "README.md":
        `# Demo\n\n${overview}\n\n` +
        "![Dashboard][shot]\n\n" +
        "[shot]: docs/dashboard.png\n",
      "docs/dashboard.png": "image fixture",
    },
  }).signals.find((signal) => signal.id === "visible_proof");

  assert.equal(unused.status, "fail");
  assert.equal(used.status, "pass");
});

test("rendered README text decodes HTML entities after stripping tags", () => {
  assert.equal(
    renderedReadmeText("<p>API&nbsp;guide &amp; literal &lt;tag&gt;</p>"),
    "API guide & literal <tag>",
  );
  assert.equal(
    renderedReadmeText("&lt;script&gt;alert(1)&lt;/script&gt;"),
    "<script>alert(1)</script>",
  );
  assert.equal(renderedReadmeText("&#65;&#x42;"), "AB");
  assert.equal(
    renderedReadmeText("&#55296;&#1114112;&unknown;"),
    "&#55296;&#1114112;&unknown;",
  );
});

test("RST interpreted links are visible while double-backtick code stays masked", () => {
  const assess = (body) =>
    auditRepository({
      files: ["README.rst"],
      contents: { "README.rst": `Demo\n====\n\n${body}\n` },
    }).signals.find((signal) => signal.id === "visible_proof");

  assert.equal(
    assess("Try `the live demo <https://example.com/playground>`_.").status,
    "pass",
  );
  assert.equal(
    assess("Syntax example: ``https://example.com/playground``.").status,
    "fail",
  );
});

test("Ruby block comment scanning stays linear across many blocks", () => {
  const source = "=begin\npytest -q\n=end\n".repeat(20_000);
  const started = performance.now();
  const report = auditRepository({
    files: ["tests/helper.rb"],
    contents: { "tests/helper.rb": source },
  });
  const elapsed = performance.now() - started;
  const verification = report.signals.find(
    (signal) => signal.id === "verification",
  );

  assert.equal(verification.status, "fail");
  assert.ok(elapsed < 3_000, `expected linear Ruby comment scan, took ${elapsed}ms`);
});

test("issue templates count only direct usable template files or valid contact links", () => {
  const support = (files, contents = {}, truncatedFiles = []) =>
    auditRepository({ files, contents, truncatedFiles }).signals.find(
      (signal) => signal.id === "support",
    );

  assert.equal(
    support(
      [".github/ISSUE_TEMPLATE/config.yml"],
      {
        ".github/ISSUE_TEMPLATE/config.yml":
          "blank_issues_enabled: false\n",
      },
    ).status,
    "fail",
  );
  assert.equal(
    support([".github/ISSUE_TEMPLATE/screenshot.png"]).status,
    "fail",
  );
  assert.equal(
    support([".github/ISSUE_TEMPLATE/nested/bug.md"]).status,
    "fail",
  );

  for (const path of [
    ".github/ISSUE_TEMPLATE/bug.md",
    ".github/ISSUE_TEMPLATE/bug.yml",
    ".github/ISSUE_TEMPLATE/bug.yaml",
  ]) {
    const signal = support([path], { [path]: "name: Bug\n" });
    assert.equal(signal.status, "pass", path);
    assert.equal(signal.evidence, path, path);
    assert.ok(!signal.evidence.includes("name:"), path);
  }

  const contact = support(
    [".github/ISSUE_TEMPLATE/config.yml"],
    {
      ".github/ISSUE_TEMPLATE/config.yml":
        "blank_issues_enabled: false\n" +
        "contact_links:\n" +
        "  - name: Security\n" +
        "    url: https://example.com/security?token=TemplateCanary42\n",
    },
  );
  assert.equal(contact.status, "pass");
  assert.equal(contact.evidence, ".github/ISSUE_TEMPLATE/config.yml");
  assert.ok(!JSON.stringify(contact).includes("TemplateCanary42"));

  for (const config of [
    "contact_links:\n  - name: \"\"\n    url: https://example.com/help\n",
    "contact_links:\n  - name: Help\n    url: \"\"\n",
    "contact_links:\n  - name: Help\n    url: javascript:alert(1)\n",
  ]) {
    assert.equal(
      support(
        [".github/ISSUE_TEMPLATE/config.yml"],
        { ".github/ISSUE_TEMPLATE/config.yml": config },
      ).status,
      "fail",
      config,
    );
  }

  assert.equal(
    support(
      [".github/ISSUE_TEMPLATE/config.yml"],
      {
        ".github/ISSUE_TEMPLATE/config.yml":
          "contact_links:\n" +
          "  - name: Security\n" +
          "    url: https://example.com/security\n",
      },
      [".github/ISSUE_TEMPLATE/config.yml"],
    ).status,
    "fail",
    "truncated config must not provide support evidence",
  );
});

test("report targets and evidence filenames are sanitized before serialization", () => {
  const token = "ghp_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const report = auditRepository({
    files: [],
    contents: {},
    target: token,
  });
  assert.equal(report.target, "[REDACTED]");
  assert.ok(!JSON.stringify(report).includes(token));
  assert.ok(!toMarkdown(report).includes(token));

  const longTemplate =
    ".github/ISSUE_TEMPLATE/" + "a".repeat(500) + ".md";
  const longReport = auditRepository({
    files: [longTemplate],
    contents: { [longTemplate]: "name: Bug\n" },
  });
  const support = longReport.signals.find(
    (signal) => signal.id === "support",
  );
  assert.equal(support.status, "pass");
  assert.ok(support.evidence.length <= 180);
  assert.ok(support.evidence.endsWith("..."));
  assert.ok(!JSON.stringify(longReport).includes("a".repeat(400)));
  assert.ok(!toMarkdown(longReport).includes("a".repeat(400)));
});
