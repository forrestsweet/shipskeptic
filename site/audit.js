export const VERSION = "0.4.41";
export const MAX_TEXT_BYTES = 262_144;

const README_NAMES = new Set([
  "readme.md",
  "readme.markdown",
  "readme.rst",
  "readme.rest",
  "readme.txt",
  "readme",
]);
const NESTED_MANIFEST_NAMES = new Set([
  "skill.md",
  "package.json",
  "pyproject.toml",
  "cargo.toml",
  "plugin.json",
  "setup.cfg",
  "setup.py",
  "go.mod",
  "gemfile",
  "composer.json",
]);
const SHELL_LANGS = new Set([
  "",
  "bash",
  "sh",
  "shell",
  "zsh",
  "console",
  "powershell",
  "ps1",
  "cmd",
]);
const PERMISSIVE_SHELL_LANGS = new Set(
  [...SHELL_LANGS].filter(
    (language) => language !== "" && language !== "console",
  ),
);
const PROMPT_PREFIX = /^(?:\$|>)\s+/;
const QUICKSTART_HEADING =
  /(?<![A-Za-z0-9_])(?:quick\s*start|getting\s+started|installation|installing|installer|install|set\s*up|setup|first\s+run)(?![A-Za-z0-9_])/i;
const COMMAND_HINT =
  /^(?:python3?|pipx?|uv|npm|npx|pnpm|yarn|bun|cargo|go|make|docker|git|curl|brew|apt|winget|deno|just)\b/m;
const WORKFLOW_RUN_KEY =
  /^([^\S\r\n]*)(?:-[^\S\r\n]+)?(run):(.*)$/;
const WORKFLOW_KEY =
  /^([^\S\r\n]*)(?:-[^\S\r\n]+)?([A-Za-z0-9_.-]+):(.*)$/;
const BLOCK_SCALAR =
  /^[|>](?:[+-]?[1-9]?|[1-9]?[+-]?)[^\S\r\n]*(?:#.*)?$/;
const TEST_CONTENT =
  /(?:^|[\s;])(?:import|from)[ \t]+(?:pytest|unittest)\b|(?:^|\s)(?:async[ \t]+)?def[ \t]+test[_A-Za-z0-9]*[ \t]*\(|(?:^|\s)def[ \t]+test[_A-Za-z0-9]*[ \t]*(?:\r?\n|$)|@(?:Test|ParameterizedTest|TestMethod)\b|#\[test\]|\[(?:Fact|Theory|TestMethod|Test)\]|(?<![.])\b(?:describe|it|test)[ \t]*\(|\b(?:void|fun|function)[ \t]+test[_A-Za-z0-9]*[ \t]*\(|\b(?:assert[A-Za-z_]*|expect)[ \t]*\(|\bfunc[ \t]+Test[A-Za-z0-9_]*[ \t]*\(/i;
const PYTHON_TEST_CONTENT =
  /(?:^|\s)(?:async[ \t]+)?def[ \t]+test[_A-Za-z0-9]*[ \t]*\(/i;
const CONTROL_CHARACTERS =
  /[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;
const CONTROL_CHARACTERS_PRESERVING_NEWLINES =
  /[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;
const SECRET_NAMES =
  "[A-Za-z0-9_-]*(?:authorization|auth[-_]?token|secret[-_]?key|secretkey|secret|passphrase|password|passwd|pgpassword|mysql_pwd|credentials?|api[-_]?key|openai[-_]?key|access[-_]?key|private[-_]?key|signing[-_]?key|encryption[-_]?key|oauth2[-_]?bearer|token|auth(?![A-Za-z0-9_-]))";
const SECRET_NAME_ONLY = new RegExp(`^${SECRET_NAMES}$`, "i");
const SECRET_VALUE =
  "(?:(?:\"(?:\\\\[^\\r\\n]|[^\"\\\\\\r\\n])*\"|'[^'\\r\\n]*'|\\\\[^\\r\\n]|[^\\s\"'\\\\;&|<>()])+)";
const SENSITIVE_URL_QUERY_KEYS = new Set([
  "access_token",
  "auth",
  "code",
  "key",
  "password",
  "secret",
  "sig",
  "signature",
  "subscription-key",
  "token",
  "x-amz-credential",
  "x-amz-security-token",
  "x-amz-signature",
  "x-goog-credential",
  "x-goog-security-token",
  "x-goog-signature",
]);
const PERCENT_ENCODED_URL_QUERY_PATTERN = new RegExp(
  `[?&](?<key>` +
    `(?:[A-Za-z0-9._~-]|%[0-9A-Fa-f]{2})+` +
    `)=(?:"[^"\\r\\n]*"|'[^'\\r\\n]*'|[^&\\s"']+)`,
  "gi",
);
const SECRET_ARGUMENT_PREFIX = new RegExp(
  `(?:` +
    `(?<![A-Za-z0-9_-])["']?--?${SECRET_NAMES}["']?(?:[ \\t]*[:=][ \\t]*)` +
    `|(?<![A-Za-z0-9_-])--?${SECRET_NAMES}[^\\S\\r\\n]+` +
    `|(?<![A-Za-z0-9_-])["']?${SECRET_NAMES}["']?(?:[ \\t]*[:=][ \\t]*)` +
    `|[?&](?:access_token|auth|token|key|secret|password|subscription-key|sig|signature|` +
    `x-amz-signature|x-amz-credential|x-amz-security-token|` +
    `x-goog-signature|x-goog-credential|x-goog-security-token)=` +
    `)`,
  "gi",
);
const URI_USERINFO =
  /((?:^|[^a-z0-9+.-])[a-z][a-z0-9+.-]*:\/\/)[^/?#\s]*@/gi;
const SENSITIVE_HEADER_NAME =
  /^(?:[ \t]*(?:proxy-)?authorization[ \t]*:|[ \t]*(?:set-)?cookie[ \t]*:|[ \t]*x(?:-api-key|-auth-token)[ \t]*:|[ \t]*ocp-apim-subscription-key[ \t]*:)/i;
const CURL_CREDENTIAL_OPTION =
  /(?<![\w-])(?:-u(?=[\s=]|[^\s-])|-U(?=[\s=]|[^\s-])|-b(?=[\s=]|[^\s-])|--(?:proxy-)?user(?![A-Za-z0-9_-])|--http-password(?![A-Za-z0-9_-])|--oauth2-bearer(?![A-Za-z0-9_-])|--cookie(?![A-Za-z0-9_-]))/gi;
const WGET_CREDENTIAL_OPTION =
  /(?<![\w-])(?:--user(?![A-Za-z0-9_-])|--password(?![A-Za-z0-9_-])|--http-user(?![A-Za-z0-9_-])|--http-password(?![A-Za-z0-9_-])|--ftp-user(?![A-Za-z0-9_-])|--ftp-password(?![A-Za-z0-9_-]))/gi;
const NPM_AUTH_TOKEN_OPTION =
  /(?<![A-Za-z0-9_.:/-])(\/\/[^\s"'`/:]+(?::[0-9]+)?\/:(?:_authToken|_password|_auth))(?![A-Za-z0-9_-])(?:[ \t]*=[ \t]*|[ \t]+)/gi;
const DOCKER_PASSWORD_OPTION =
  /(?<![\w-])(?:-p(?=[\s=]|[^\s-])|--password(?![A-Za-z0-9_-]))/gi;
const MYSQL_PASSWORD_OPTION = /(?<![\w-])-p(?=[^\s])/g;
const CURL_SHORT_VALUE_OPTIONS = new Set(
  "AbCdDeEFHKmoPQrTtuUwxXyYz".split(""),
);
const CURL_LONG_CREDENTIAL_OPTIONS = new Set([
  "--user",
  "--proxy-user",
  "--http-password",
  "--oauth2-bearer",
  "--cookie",
]);
const CURL_SHORT_CREDENTIAL_OPTIONS = new Set(["u", "U", "b"]);
const WGET_LONG_CREDENTIAL_OPTIONS = new Set([
  "--user",
  "--password",
  "--http-user",
  "--http-password",
  "--ftp-user",
  "--ftp-password",
]);
const AWS_CONFIGURE_SET_SECRET_KEYS = new Set([
  "aws_access_key_id",
  "aws_secret_access_key",
  "aws_session_token",
  "aws_security_token",
]);
const POSITIONAL_PARAMETER_REFERENCE =
  /\$(?:[0-9]+|\{(?:[0-9]+|[@*])[^}]*\}|[@*])/;
const MAX_SHELL_DEPTH = 32;
const MAX_SHELL_ASSIGNMENTS = 4096;
const MAX_SHELL_VARIABLE_REFERENCES = 4096;
const SHELL_VARIABLE_PROBE_PREFIX =
  "LOGICAL_SHELL_VARIABLE_VALUE_SENTINEL";
const SHELL_VARIABLE_PROBE_ATTEMPTS = 16;
const OPENSSL_ENV_VARIABLE_REFERENCE =
  /\benv:([A-Za-z_][A-Za-z0-9_]*)\b/gi;
const PYTHON_COMMAND_NAME = /^python(?:\d+(?:\.\d+)*)?$/;
const SHELL_IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/;
const READ_ARGUMENT_OPTIONS = new Set(["a", "d", "i", "n", "N", "p", "t", "u"]);
const READ_FLAG_OPTIONS = new Set(["e", "r", "s"]);
const SHELL_DECLARATION_COMMANDS = new Set([
  "export",
  "readonly",
  "declare",
  "typeset",
  "local",
]);
const SHELL_WRAPPER_NAMES = new Set([
  "sudo",
  "env",
  "time",
  "timeout",
  "command",
  "nohup",
  "exec",
  "xargs",
]);
const REDIRECTION_OPERATORS = [
  "&>>",
  "&>",
  ">>",
  ">|",
  ">&",
  "<&",
  "<<<",
  "<<-",
  "<<",
  "<",
  ">",
];
const SECRET_PATTERNS = [
  {
    pattern: /\b(?:gh[pousr]_[A-Za-z0-9_]{10,}|github_pat_[A-Za-z0-9_]{20,})\b/g,
    replacement: "[REDACTED]",
  },
  {
    pattern:
      /\b(?:xox[abprs]-[A-Za-z0-9-]{10,}|xapp-[0-9]+-[A-Za-z0-9-]{10,})\b/g,
    replacement: "[REDACTED]",
  },
  {
    pattern: /\bsk-(?:(?:proj|svcacct)-)?[A-Za-z0-9_-]{20,}\b/g,
    replacement: "[REDACTED]",
  },
  {
    pattern: /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}\b/g,
    replacement: "[REDACTED]",
  },
  {
    pattern: /\bgl(?:pat|rt|dt|ptt|ft)-[A-Za-z0-9_-]{20,}\b/g,
    replacement: "[REDACTED]",
  },
  { pattern: /\bAKIA[0-9A-Z]{16}\b/g, replacement: "[REDACTED]" },
  {
    pattern: new RegExp(
      `((?:^|[\\s;|&])(?:-H|--header)(?:[ \\t]*=[ \\t]*|[ \\t]*|[ \\t]+)?` +
        `["']?(?:(?:proxy-)?authorization|(?:set-)?cookie|x-api-key|x-auth-token|` +
        `ocp-apim-subscription-key)["']?[^\\S\\r\\n]*:)[^\\S\\r\\n]*${SECRET_VALUE}`,
      "gi",
    ),
    replacement: "$1[REDACTED]",
  },
  {
    pattern: new RegExp(
      `(?<![\\w-])(["']?(?:(?:proxy-)?authorization|(?:set-)?cookie|` +
        `x-api-key|x-auth-token|ocp-apim-subscription-key)["']?` +
        `[^\\S\\r\\n]*:)[^\\S\\r\\n]*${SECRET_VALUE}`,
      "gi",
    ),
    replacement: "$1[REDACTED]",
  },
  {
    pattern: new RegExp(
      `(?<![A-Za-z0-9_-])(["']?(?:--?)?${SECRET_NAMES}["']?` +
        `[^\\S\\r\\n]*[:=][^\\S\\r\\n]*)${SECRET_VALUE}`,
      "gi",
    ),
    replacement: "$1[REDACTED]",
  },
  {
    pattern: new RegExp(
      `(?<![A-Za-z0-9_-])(--?${SECRET_NAMES}[^\\S\\r\\n]+)${SECRET_VALUE}`,
      "gi",
    ),
    replacement: "$1[REDACTED]",
  },
  {
    pattern:
      /([?&](?:access_token|token|key|secret|password|auth|subscription-key)=)(?:"[^"\r\n]*"|'[^'\r\n]*'|[^&\s"']+)/gi,
    replacement: "$1[REDACTED]",
  },
  {
    pattern:
      /([?&](?:sig|signature|x-amz-signature|x-amz-credential|x-amz-security-token|x-goog-signature|x-goog-credential|x-goog-security-token)=)(?:"[^"\r\n]*"|'[^'\r\n]*'|[^&\s"']+)/gi,
    replacement: "$1[REDACTED]",
  },
  {
    pattern: new RegExp(
      `(?<quote>["'])(?<prefix>[^"'\\r\\n]{0,128}?` +
        `(?:(?:proxy-)?authorization|(?:set-)?cookie|x-api-key|` +
        `x-auth-token|ocp-apim-subscription-key)[ \\t]*:)` +
        `(?:\\\\[^\\r\\n]|(?!\\k<quote>)[^\\\\\\r\\n])*?\\k<quote>`,
      "gi",
    ),
    replacement: "$<quote>$<prefix>[REDACTED]$<quote>",
  },
  {
    pattern: new RegExp(
      `(?<![\\w'"-])(?<prefix>(?:(?:proxy-)?authorization|(?:set-)?cookie|` +
        `x-api-key|x-auth-token|ocp-apim-subscription-key)[ \\t]*:)` +
        `(?![ \\t]*\\[REDACTED\\]["']?)[^\\r\\n]*`,
      "gi",
    ),
    replacement: "$<prefix>[REDACTED]",
  },
  {
    pattern: PERCENT_ENCODED_URL_QUERY_PATTERN,
    replacement(match, _encodedKey, _offset, _input, groups) {
      try {
        if (
          SENSITIVE_URL_QUERY_KEYS.has(
            decodeURIComponent(groups.key).toLowerCase(),
          )
        ) {
          return `${match.slice(0, match.indexOf("=") + 1)}[REDACTED]`;
        }
      } catch {
        return match;
      }
      return match;
    },
  },
];

const SIGNAL_LABELS = {
  readme_overview: "README with overview",
  readme_structure: "Scannable README",
  quickstart: "Quickstart section with command",
  runnable_command: "Copy-paste command",
  visible_proof: "Product visual or live demo",
  verification: "Verification path",
  ci: "CI workflow",
  license: "Recognized license",
  metadata: "Project metadata",
  contribution: "Contribution path",
  support: "Support and security route",
  release: "Release evidence",
  hygiene: "Repository hygiene",
};

function cleanPath(path) {
  return String(path ?? "")
    .replace(/\\/g, "/")
    .replace(/^\.\/+/, "")
    .replace(/^\/+/, "")
    .replace(/\/+/g, "/");
}

function lname(path) {
  const clean = cleanPath(path);
  return clean.slice(clean.lastIndexOf("/") + 1).toLowerCase();
}

function firstMatch(files, predicate) {
  return files.find((name) => predicate(cleanPath(name)));
}

function normalizeFiles(files) {
  return [...new Set((files ?? []).map(cleanPath).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b),
  );
}

function contentIndex(contents) {
  const index = new Map();
  if (contents instanceof Map) {
    for (const [path, text] of contents) {
      index.set(cleanPath(path).toLowerCase(), String(text ?? ""));
    }
    return index;
  }
  for (const [path, text] of Object.entries(contents ?? {})) {
    index.set(cleanPath(path).toLowerCase(), String(text ?? ""));
  }
  return index;
}

function readText(index, path) {
  return path ? (index.get(cleanPath(path).toLowerCase()) ?? "") : "";
}

export function parseRepositoryTarget(input) {
  let raw = String(input ?? "").trim();
  if (!raw) {
    throw new TypeError("Enter a public GitHub repository.");
  }

  let owner = "";
  let repo = "";

  const withProtocol = /^https?:\/\//i.test(raw);
  const looksLikeHost = /^(?:www\.)?github\.com\//i.test(raw);

  if (withProtocol || looksLikeHost) {
    const url = new URL(withProtocol ? raw : `https://${raw}`);
    if (!["github.com", "www.github.com"].includes(url.hostname.toLowerCase())) {
      throw new TypeError("Only public repositories hosted on github.com are supported.");
    }
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 2) {
      throw new TypeError("Use owner/repository or a full GitHub repository URL.");
    }
    [owner, repo] = parts;
  } else {
    const parts = raw.replace(/^\/+|\/+$/g, "").split("/");
    if (parts.length < 2 || !parts[0] || !parts[1]) {
      throw new TypeError("Use the form owner/repository.");
    }
    [owner, repo] = parts;
  }

  owner = owner.trim();
  repo = repo.replace(/\.git$/i, "").trim();

  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(owner)) {
    throw new TypeError("That GitHub owner name is not valid.");
  }
  if (
    !repo ||
    repo.length > 100 ||
    repo === "." ||
    repo === ".." ||
    !/^[A-Za-z0-9._-]+$/.test(repo)
  ) {
    throw new TypeError("That GitHub repository name is not valid.");
  }

  return {
    owner,
    repo,
    fullName: `${owner}/${repo}`,
    canonicalUrl: `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
  };
}

export function frontmatter(text) {
  const lines = String(text ?? "").split(/\r?\n/);
  if (!lines.length || !/^---[ \t]*$/.test(lines[0])) {
    return {};
  }
  const end = lines.findIndex(
    (line, index) => index > 0 && /^---[ \t]*$/.test(line),
  );
  if (end < 0) {
    return {};
  }
  const meta = {};
  let index = 1;
  while (index < end) {
    const line = lines[index];
    if (!line.includes(":") || /^\s/.test(line)) {
      index += 1;
      continue;
    }
    const pivot = line.indexOf(":");
    const key = line.slice(0, pivot).trim().toLowerCase();
    const rawValue = line.slice(pivot + 1).trim();
    if (BLOCK_SCALAR.test(rawValue)) {
      const block = [];
      index += 1;
      while (index < end) {
        const candidate = lines[index];
        if (candidate.trim() && !/^[ \t]/.test(candidate)) {
          break;
        }
        block.push(candidate);
        index += 1;
      }
      const nonempty = block.filter((item) => item.trim());
      if (nonempty.length) {
        const indent = Math.min(
          ...nonempty.map((item) => {
            const match = /^[ \t]*/.exec(item);
            return match ? match[0].length : 0;
          }),
        );
        meta[key] = block
          .map((item) => item.slice(indent))
          .join("\n")
          .trim();
      } else {
        meta[key] = "";
      }
      continue;
    }
    meta[key] = yamlScalarValue(rawValue);
    index += 1;
  }
  return meta;
}

function plainYamlValue(raw) {
  let value = raw.replace(/^[ \t]+/, "").replace(/[ \t]+$/, "");
  if (!value || value.startsWith("#")) {
    return "";
  }
  if (value[0] === "[" || value[0] === "{") {
    return "";
  }
  for (let index = 0; index < value.length; index += 1) {
    if (
      value[index] === "#" &&
      (index === 0 || /\s/.test(value[index - 1]))
    ) {
      value = value.slice(0, index).trimEnd();
      break;
    }
  }
  const lowered = value.toLowerCase();
  if (
    new Set([
      "null",
      "~",
      "true",
      "false",
      ".nan",
      ".inf",
      "-.inf",
      "+.inf",
    ]).has(lowered)
  ) {
    return "";
  }
  if (
    /^[-+]?(?:0|[1-9][0-9_]*)(?:\.[0-9_]+)?(?:[eE][-+]?[0-9_]+)?$/.test(
      value,
    )
  ) {
    return "";
  }
  return value;
}

function yamlScalarValue(raw) {
  raw = raw.replace(/^[ \t]+/, "");
  if (!raw || raw.startsWith("#")) {
    return "";
  }
  if (raw.startsWith('"')) {
    let escaped = false;
    for (let index = 1; index < raw.length; index += 1) {
      const character = raw[index];
      if (escaped) {
        escaped = false;
      } else if (character === "\\") {
        escaped = true;
      } else if (character === '"') {
        const fragment = raw.slice(0, index + 1);
        let decoded;
        try {
          decoded = JSON.parse(fragment);
        } catch {
          decoded = fragment.slice(1, -1);
        }
        return typeof decoded === "string" && decoded.trim() ? decoded : "";
      }
    }
    return "";
  }
  if (raw.startsWith("'")) {
    let index = 1;
    while (index < raw.length) {
      if (raw[index] === "'") {
        if (index + 1 < raw.length && raw[index + 1] === "'") {
          index += 2;
          continue;
        }
        const value = raw.slice(1, index).replace(/''/g, "'");
        return value.trim() ? value : "";
      }
      index += 1;
    }
    return "";
  }
  return plainYamlValue(raw);
}

function parseAtxHeading(line) {
  let index = 0;
  while (index < line.length && index < 3 && line[index] === " ") {
    index += 1;
  }
  if (index >= line.length || line[index] !== "#") {
    return null;
  }
  const markerStart = index;
  while (index < line.length && line[index] === "#") {
    index += 1;
  }
  const level = index - markerStart;
  if (
    level > 6 ||
    index >= line.length ||
    (line[index] !== " " && line[index] !== "\t")
  ) {
    return null;
  }
  while (index < line.length && (line[index] === " " || line[index] === "\t")) {
    index += 1;
  }
  const title = line
    .slice(index)
    .replace(/[ \t]+$/, "")
    .replace(/#+$/, "")
    .replace(/[ \t]+$/, "");
  return title ? [level, title] : null;
}

function markdownFenceOpen(line) {
  const match = /^ {0,3}(`{3,}|~{3,})([^\r\n]*)$/.exec(line);
  if (!match) {
    return null;
  }
  const marker = match[1];
  const info = match[2].trim();
  if (marker[0] === "`" && info.includes("`")) {
    return null;
  }
  return [marker[0], marker.length, info ? info.split(/\s+/)[0].toLowerCase() : ""];
}

function markdownFenceCloses(line, character, minimumLength) {
  const match = /^ {0,3}(`+|~+)[ \t]*$/.exec(line);
  return Boolean(
    match &&
      match[1][0] === character &&
      match[1].length >= minimumLength,
  );
}

const MARKDOWN_SETEXT_UNDERLINE = /^( {0,3})(=+|-+)[ \t]*$/;
const MARKDOWN_THEMATIC_BREAK =
  /^ {0,3}(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/;
const MARKDOWN_LIST_ITEM =
  /^ {0,3}(?:[-+*]|[0-9]{1,9}[.)])(?:[ \t]+|$)/;

function normalizedNewlines(text) {
  return String(text ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
}

function markdownFencedLineRanges(text) {
  const lines = normalizedNewlines(text).split("\n");
  const ranges = [];
  let fence = null;
  let openedAt = 0;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (fence !== null) {
      if (markdownFenceCloses(line, fence[0], fence[1])) {
        ranges.push([openedAt, index + 1]);
        fence = null;
      }
      continue;
    }
    const opening = markdownFenceOpen(line);
    if (opening !== null) {
      fence = [opening[0], opening[1]];
      openedAt = index;
    }
  }
  if (fence !== null) {
    ranges.push([openedAt, lines.length]);
  }
  return ranges;
}

function rangeLineSet(ranges) {
  const lines = new Set();
  for (const [start, end] of ranges) {
    for (let index = start; index < end; index += 1) {
      lines.add(index);
    }
  }
  return lines;
}

function markdownIndentedBlockRecords(text, excludedLines = new Set()) {
  const lines = normalizedNewlines(text).split("\n");
  const records = [];
  let paragraphOpen = false;
  let index = 0;
  while (index < lines.length) {
    if (excludedLines.has(index)) {
      paragraphOpen = false;
      index += 1;
      continue;
    }
    const line = lines[index];
    if (!line.trim()) {
      paragraphOpen = false;
      index += 1;
      continue;
    }
    if (indentWidth(line) >= 4) {
      if (paragraphOpen) {
        index += 1;
        continue;
      }
      const start = index;
      const body = [];
      while (index < lines.length && !excludedLines.has(index)) {
        const candidate = lines[index];
        if (!candidate.trim()) {
          body.push("");
          index += 1;
          continue;
        }
        const expanded = expandTabs(candidate);
        const width = expanded.length - expanded.replace(/^ +/, "").length;
        if (width < 4) {
          break;
        }
        body.push(expanded.slice(4));
        index += 1;
      }
      while (body.length && !body[body.length - 1].trim()) {
        body.pop();
      }
      if (body.length) {
        records.push([start, index, "", body.join("\n")]);
      }
      paragraphOpen = false;
      continue;
    }
    if (
      parseAtxHeading(line) !== null ||
      MARKDOWN_SETEXT_UNDERLINE.test(line) ||
      MARKDOWN_THEMATIC_BREAK.test(line)
    ) {
      paragraphOpen = false;
    } else {
      paragraphOpen = true;
    }
    index += 1;
  }
  return records;
}

function markdownCodeLineRanges(text) {
  const fencedRanges = markdownFencedLineRanges(text);
  const indented = markdownIndentedBlockRecords(
    text,
    rangeLineSet(fencedRanges),
  );
  return [
    ...fencedRanges,
    ...indented.map(([start, end]) => [start, end]),
  ].sort((left, right) => left[0] - right[0] || left[1] - right[1]);
}

function lineMask(text, ranges) {
  const mask = new Uint8Array(text.length);
  const starts = [0];
  for (let index = 0; index < text.length; index += 1) {
    if (text[index] === "\n") {
      starts.push(index + 1);
    }
  }
  for (const [start, end] of ranges) {
    if (start < 0 || start >= starts.length) {
      continue;
    }
    const charStart = starts[start];
    const charEnd = end < starts.length ? starts[end] : text.length;
    if (charEnd > charStart) {
      mask.fill(1, charStart, charEnd);
    }
  }
  return mask;
}

function markInlineCodeSpans(
  text,
  mask,
  delimiterLength = null,
  maskContent = true,
) {
  let index = 0;
  while (index < text.length) {
    if (mask[index] || text[index] !== "`") {
      index += 1;
      continue;
    }
    let runEnd = index + 1;
    while (runEnd < text.length && text[runEnd] === "`") {
      runEnd += 1;
    }
    const runLength = runEnd - index;
    if (delimiterLength !== null && runLength !== delimiterLength) {
      index = runEnd;
      continue;
    }
    let cursor = runEnd;
    let closingStart = -1;
    let closingEnd = -1;
    while (cursor < text.length) {
      if (mask[cursor]) {
        break;
      }
      if (text[cursor] !== "`") {
        cursor += 1;
        continue;
      }
      let candidateEnd = cursor + 1;
      while (candidateEnd < text.length && text[candidateEnd] === "`") {
        candidateEnd += 1;
      }
      if (candidateEnd - cursor === runLength) {
        closingStart = cursor;
        closingEnd = candidateEnd;
        break;
      }
      cursor = candidateEnd;
    }
    if (closingEnd < 0) {
      index = runEnd;
      continue;
    }
    if (maskContent) {
      mask.fill(1, index, closingEnd);
    } else {
      mask.fill(1, index, runEnd);
      mask.fill(1, closingStart, closingEnd);
    }
    index = closingEnd;
  }
}

function readmeCodeMask(text, formatHint = null) {
  const formatKind = formatHint || readmeFormat(null, text);
  const ranges =
    formatKind === "rst"
      ? rstCodeBlockRecords(text).map(([start, end]) => [start, end])
      : markdownCodeLineRanges(text);
  const mask = lineMask(text, ranges);
  markInlineCodeSpans(
    text,
    mask,
    formatKind === "rst" ? 2 : null,
  );
  return mask;
}

function stripHtmlComments(text, formatHint = null) {
  const normalized = normalizedNewlines(text);
  const formatKind = formatHint || readmeFormat(null, normalized);
  const protectedRanges = readmeCodeMask(normalized, formatKind);
  const pieces = [];
  let index = 0;
  while (index < normalized.length) {
    if (protectedRanges[index]) {
      pieces.push(normalized[index]);
      index += 1;
      continue;
    }
    if (normalized.startsWith("<!--", index)) {
      const closing = normalized.indexOf("-->", index + 4);
      const end = closing < 0 ? normalized.length : closing + 3;
      for (let cursor = index; cursor < end; cursor += 1) {
        pieces.push(normalized[cursor] === "\n" ? "\n" : " ");
      }
      index = end;
      continue;
    }
    pieces.push(normalized[index]);
    index += 1;
  }
  return pieces.join("");
}

const RST_EXPLICIT_DIRECTIVE =
  /^[A-Za-z0-9][A-Za-z0-9_.:-]*::(?:[ \t]|$)/;

function rstIsCommentOpener(line) {
  const stripped = line.replace(/^[ \t]+/, "");
  if (!stripped.startsWith("..")) {
    return false;
  }
  const remainder = stripped.slice(2);
  if (remainder && remainder[0] !== " " && remainder[0] !== "\t") {
    return false;
  }
  const body = remainder.replace(/^[ \t]+/, "");
  if (!body) {
    return true;
  }
  if (RST_EXPLICIT_DIRECTIVE.test(body)) {
    return false;
  }
  return !["_", "|", "["].includes(body[0]);
}

function stripRstComments(text) {
  const normalized = normalizedNewlines(text);
  const lines = normalized.split("\n");
  const codeBlocks = new Map(
    rstCodeBlockRecords(normalized).map(([start, end]) => [start, end]),
  );
  const visible = [];
  let index = 0;
  while (index < lines.length) {
    const blockEnd = codeBlocks.get(index);
    if (blockEnd !== undefined) {
      visible.push(...lines.slice(index, blockEnd));
      index = blockEnd;
      continue;
    }
    const line = lines[index];
    if (!rstIsCommentOpener(line)) {
      visible.push(line);
      index += 1;
      continue;
    }
    const baseIndent = indentWidth(line);
    visible.push(" ".repeat(line.length));
    index += 1;
    while (index < lines.length) {
      const candidate = lines[index];
      if (candidate.trim() && indentWidth(candidate) <= baseIndent) {
        break;
      }
      visible.push(" ".repeat(candidate.length));
      index += 1;
    }
  }
  return visible.join("\n");
}

function visibleReadme(text, formatHint = null) {
  let normalized = normalizedNewlines(text);
  const formatKind = formatHint || readmeFormat(null, normalized);
  if (formatKind === "rst") {
    normalized = stripRstComments(normalized);
  }
  return stripHtmlComments(normalized, formatKind);
}

function maskedReadmeCode(text, formatHint = null) {
  const visible = visibleReadme(text, formatHint);
  const formatKind = formatHint || readmeFormat(null, visible);
  const protectedRanges = readmeCodeMask(visible, formatKind);
  const pieces = [];
  for (let index = 0; index < visible.length; index += 1) {
    pieces.push(
      protectedRanges[index] && visible[index] !== "\n" ? " " : visible[index],
    );
  }
  return pieces.join("");
}

const RST_RENDERED_INTERPRETED_LINK = /`([^`\r\n]+)`_+/g;
const RST_RENDERED_ROLE = /:([A-Za-z][A-Za-z0-9_-]*):`([^`\r\n]*)`/g;

function markdownLinkDestinationEnd(text, start) {
  let index = start;
  let depth = 1;
  let quote = "";
  while (index < text.length) {
    const character = text[index];
    if (character === "\r" || character === "\n") {
      return null;
    }
    if (character === "\\") {
      index += 2;
      continue;
    }
    if (quote) {
      if (character === quote) {
        quote = "";
      }
      index += 1;
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      index += 1;
      continue;
    }
    if (character === "(") {
      depth += 1;
    } else if (character === ")") {
      depth -= 1;
      if (depth === 0) {
        return index + 1;
      }
    }
    index += 1;
  }
  return null;
}

function stripMarkdownLinkDestinations(text) {
  const pieces = [];
  let cursor = 0;
  let search = 0;
  const length = text.length;
  while (search < length) {
    const opening = text.indexOf("[", search);
    if (opening < 0) {
      break;
    }
    const closing = text.indexOf("]", opening + 1);
    if (closing < 0) {
      break;
    }
    let lineBreak = text.indexOf("\n", opening + 1);
    const carriageReturn = text.indexOf("\r", opening + 1);
    if (
      carriageReturn >= 0 &&
      (lineBreak < 0 || carriageReturn < lineBreak)
    ) {
      lineBreak = carriageReturn;
    }
    if (lineBreak >= 0 && lineBreak < closing) {
      search = lineBreak + 1;
      if (
        text[lineBreak] === "\r" &&
        search < length &&
        text[search] === "\n"
      ) {
        search += 1;
      }
      continue;
    }
    if (closing + 1 >= length || text[closing + 1] !== "(") {
      search = closing + 1;
      continue;
    }
    const destinationEnd = markdownLinkDestinationEnd(text, closing + 2);
    if (destinationEnd === null) {
      let newline = text.indexOf("\n", closing + 2);
      if (newline < 0) {
        newline = text.indexOf("\r", closing + 2);
      }
      search = newline < 0 ? text.length : newline + 1;
      continue;
    }
    let matchStart = opening;
    if (opening > cursor && text[opening - 1] === "!") {
      matchStart = opening - 1;
    }
    pieces.push(text.slice(cursor, matchStart), text.slice(opening + 1, closing));
    cursor = destinationEnd;
    search = destinationEnd;
  }
  if (!pieces.length) {
    return text;
  }
  pieces.push(text.slice(cursor));
  return pieces.join("");
}

function stripMarkdownReferenceAndShortcutLinks(text) {
  const pieces = [];
  let cursor = 0;
  let search = 0;
  const length = text.length;
  while (search < length) {
    const opening = text.indexOf("[", search);
    if (opening < 0) {
      break;
    }
    const closing = text.indexOf("]", opening + 1);
    if (closing < 0) {
      break;
    }
    let lineBreak = text.indexOf("\n", opening + 1);
    const carriageReturn = text.indexOf("\r", opening + 1);
    if (
      carriageReturn >= 0 &&
      (lineBreak < 0 || carriageReturn < lineBreak)
    ) {
      lineBreak = carriageReturn;
    }
    if (lineBreak >= 0 && lineBreak < closing) {
      search = lineBreak + 1;
      if (
        text[lineBreak] === "\r" &&
        search < length &&
        text[search] === "\n"
      ) {
        search += 1;
      }
      continue;
    }
    if (closing === opening + 1) {
      search = closing + 1;
      continue;
    }
    let matchEnd = closing + 1;
    if (matchEnd < length && text[matchEnd] === "[") {
      const destinationClose = text.indexOf("]", matchEnd + 1);
      if (destinationClose >= 0) {
        let destinationLineBreak = text.indexOf("\n", matchEnd + 1);
        const destinationCarriage = text.indexOf("\r", matchEnd + 1);
        if (
          destinationCarriage >= 0 &&
          (destinationLineBreak < 0 ||
            destinationCarriage < destinationLineBreak)
        ) {
          destinationLineBreak = destinationCarriage;
        }
        if (
          destinationLineBreak < 0 ||
          destinationClose < destinationLineBreak
        ) {
          matchEnd = destinationClose + 1;
        }
      }
    }
    let matchStart = opening;
    if (opening > cursor && text[opening - 1] === "!") {
      matchStart = opening - 1;
    }
    pieces.push(text.slice(cursor, matchStart), text.slice(opening + 1, closing));
    cursor = matchEnd;
    search = matchEnd;
  }
  if (!pieces.length) {
    return text;
  }
  pieces.push(text.slice(cursor));
  return pieces.join("");
}

function stripHtmlRenderTags(text) {
  const pieces = [];
  let cursor = 0;
  let search = 0;
  const length = text.length;
  while (search < length) {
    const opening = text.indexOf("<", search);
    if (opening < 0) {
      break;
    }
    let letter = opening + 1;
    if (letter < length && text[letter] === "/") {
      letter += 1;
    }
    if (
      letter >= length ||
      !(
        ("A" <= text[letter] && text[letter] <= "Z") ||
        ("a" <= text[letter] && text[letter] <= "z")
      )
    ) {
      search = opening + 1;
      continue;
    }
    let end = letter + 1;
    while (
      end < length &&
      text[end] !== ">" &&
      text[end] !== "\r" &&
      text[end] !== "\n"
    ) {
      end += 1;
    }
    if (end < length && text[end] === ">") {
      pieces.push(text.slice(cursor, opening), " ");
      cursor = end + 1;
      search = cursor;
    } else {
      search = end;
    }
  }
  if (!pieces.length) {
    return text;
  }
  pieces.push(text.slice(cursor));
  return pieces.join("");
}

function rstInterpretedLinkLabel(match, content) {
  const pivot = content.lastIndexOf("<");
  if (pivot >= 0 && content.endsWith(">")) {
    return content.slice(0, pivot).replace(/[ \t]+$/, "");
  }
  return content;
}

function stripRenderedReferenceDefinitions(text, formatKind) {
  const definition =
    formatKind === "rst"
      ? /^[ \t]*\.\.[ \t]+_[^:\r\n]+:/
      : /^[ ]{0,3}\[[^\]\r\n]+\]:/;
  return text
    .split("\n")
    .map((line) => (definition.test(line) ? "" : line))
    .join("\n");
}

const HTML_NAMED_ENTITIES = Object.freeze({
  amp: "&",
  apos: "'",
  gt: ">",
  lt: "<",
  nbsp: "\u00a0",
  quot: '"',
  copy: "\u00a9",
  reg: "\u00ae",
  trade: "\u2122",
  deg: "\u00b0",
  plusmn: "\u00b1",
  para: "\u00b6",
  sect: "\u00a7",
  middot: "\u00b7",
  laquo: "\u00ab",
  raquo: "\u00bb",
  times: "\u00d7",
  divide: "\u00f7",
  micro: "\u00b5",
  cent: "\u00a2",
  pound: "\u00a3",
  yen: "\u00a5",
  euro: "\u20ac",
  ndash: "\u2013",
  mdash: "\u2014",
  lsquo: "\u2018",
  rsquo: "\u2019",
  ldquo: "\u201c",
  rdquo: "\u201d",
  bull: "\u2022",
  hellip: "\u2026",
  larr: "\u2190",
  uarr: "\u2191",
  rarr: "\u2192",
  darr: "\u2193",
  harr: "\u2194",
});

function decodeHtmlEntities(text) {
  return text.replace(
    /&(?:#([0-9]+)|#x([0-9A-Fa-f]+)|([A-Za-z][A-Za-z0-9]+));/g,
    (entity, decimal, hexadecimal, named) => {
      if (named !== undefined) {
        return HTML_NAMED_ENTITIES[named] ?? entity;
      }
      const codePoint = Number.parseInt(
        decimal !== undefined ? decimal : hexadecimal,
        decimal !== undefined ? 10 : 16,
      );
      if (
        !Number.isFinite(codePoint) ||
        codePoint < 0 ||
        codePoint > 0x10ffff ||
        (codePoint >= 0xd800 && codePoint <= 0xdfff)
      ) {
        return entity;
      }
      return String.fromCodePoint(codePoint);
    },
  );
}

function renderedCodeMasked(text, formatKind) {
  const ranges =
    formatKind === "rst"
      ? rstCodeBlockRecords(text).map(([start, end]) => [start, end])
      : markdownCodeLineRanges(text);
  const delimiterLength = formatKind === "rst" ? 2 : null;
  const mask = lineMask(text, ranges);
  markInlineCodeSpans(text, mask, delimiterLength, false);
  const pieces = [];
  for (let index = 0; index < text.length; index += 1) {
    pieces.push(
      mask[index] && text[index] !== "\n" ? " " : text[index],
    );
  }
  return pieces.join("");
}

export function renderedReadmeText(text, formatHint = null) {
  text = normalizedNewlines(text);
  const formatKind = formatHint || readmeFormat(null, text);
  text = stripRenderedReferenceDefinitions(text, formatKind);
  if (formatKind === "rst") {
    RST_RENDERED_ROLE.lastIndex = 0;
    text = text.replace(RST_RENDERED_ROLE, "$2");
    RST_RENDERED_INTERPRETED_LINK.lastIndex = 0;
    text = text.replace(
      RST_RENDERED_INTERPRETED_LINK,
      rstInterpretedLinkLabel,
    );
  }
  text = renderedCodeMasked(text, formatKind);
  if (formatKind !== "rst") {
    text = stripMarkdownLinkDestinations(text);
    text = stripMarkdownReferenceAndShortcutLinks(text);
  }
  text = stripHtmlRenderTags(text);
  if (formatKind !== "rst") {
    text = decodeHtmlEntities(text);
  }
  const lines = [];
  for (let line of text.split("\n")) {
    if (formatKind === "rst") {
      if (RST_ADORNMENT.test(line)) {
        lines.push("");
        continue;
      }
      line = line.replace(
        /^[ \t]*(?:[*+-]|[0-9]+[.)])[ \t]+/,
        "",
      );
    } else {
      line = line.replace(
        /^[ \t]{0,3}(?:#{1,6}[ \t]*|>[ \t]?)/,
        "",
      );
      line = line.replace(
        /^[ \t]*(?:(?:[*+-]|[0-9]+[.)])[ \t]+|\[[ xX]\][ \t]+)/,
        "",
      );
    }
    line = line.replace(/[*~`]/g, "");
    line = line.replace(
      /(?<![A-Za-z0-9])_+|_(?![A-Za-z0-9])/g,
      "",
    );
    lines.push(line);
  }
  return lines.join("\n").replace(/\s+/g, " ").trim();
}

function inlineCodeSpanRecords(text, blockRanges, delimiterLength = null) {
  const protectedRanges = lineMask(text, blockRanges);
  const records = [];
  let index = 0;
  while (index < text.length) {
    if (protectedRanges[index] || text[index] !== "`") {
      index += 1;
      continue;
    }
    let runEnd = index + 1;
    while (runEnd < text.length && text[runEnd] === "`") {
      runEnd += 1;
    }
    const runLength = runEnd - index;
    if (delimiterLength !== null && runLength !== delimiterLength) {
      index = runEnd;
      continue;
    }
    let cursor = runEnd;
    let closingStart = -1;
    let closingEnd = -1;
    while (cursor < text.length) {
      if (protectedRanges[cursor]) {
        break;
      }
      if (text[cursor] !== "`") {
        cursor += 1;
        continue;
      }
      let candidateEnd = cursor + 1;
      while (candidateEnd < text.length && text[candidateEnd] === "`") {
        candidateEnd += 1;
      }
      if (candidateEnd - cursor === runLength) {
        closingStart = cursor;
        closingEnd = candidateEnd;
        break;
      }
      cursor = candidateEnd;
    }
    if (closingStart < 0) {
      index = runEnd;
      continue;
    }
    records.push([runEnd, closingStart, text.slice(runEnd, closingStart)]);
    index = closingEnd;
  }
  return records;
}

const INLINE_CODE_LANGUAGE = "inline";
const INLINE_PROSE_PREFIX_LIMIT = 512;
const INLINE_PROSE_SUFFIX_LIMIT = 512;
const INLINE_CLAUSE_BREAK = /[.!?;]\s+/;
const INLINE_NO_ARGUMENT_COMMANDS = new Set([
  "nox",
  "phpunit",
  "pytest",
  "rspec",
  "tox",
]);
const INLINE_PROSE_HEADS = new Set([
  "and",
  "choose",
  "copy",
  "follow",
  "install",
  "note",
  "open",
  "or",
  "read",
  "require",
  "requires",
  "run",
  "see",
  "start",
  "then",
  "use",
  "visit",
]);
const INLINE_VERSION_ARGUMENT =
  /^(?:(?:[~^<>!=]=?|[vV]))?[0-9]+(?:\.[0-9A-Za-z-]+)*(?:\+[A-Za-z0-9.-]+)?$/;
const INLINE_PREREQUISITE_CUE =
  /\b(?:requires?|required|prerequisites?|needs?|dependencies|dependency|assumes?|must[ \t]+have|to[ \t]+run[ \t]+this)\b/i;
const INLINE_REQUIREMENT_TAIL =
  /^(?:(?:version[ \t]+)?v?[0-9]+(?:[.+\-][0-9A-Za-z]+)*(?:[ \t]*\+)?(?=$|[\s,.;:])|at[ \t]+least\b|minimum\b|or[ \t]+(?:later|newer|higher)\b|is[ \t]+(?:a[ \t]+)?(?:required|needed)\b|(?:a[ \t]+)?(?:required|needed)(?:[ \t]+dependency)?\b|prerequisite\b)/i;

function upperBound(values, target) {
  let low = 0;
  let high = values.length;
  while (low < high) {
    const middle = low + Math.floor((high - low) / 2);
    if (values[middle] <= target) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }
  return low;
}

function lowerBound(values, target) {
  let low = 0;
  let high = values.length;
  while (low < high) {
    const middle = low + Math.floor((high - low) / 2);
    if (values[middle] < target) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }
  return low;
}

function inlineLineBoundaries(text) {
  const starts = [0];
  const ends = [];
  for (let index = 0; index < text.length; index += 1) {
    if (text[index] === "\n") {
      ends.push(index);
      starts.push(index + 1);
    }
  }
  ends.push(text.length);
  return { starts, ends };
}

function inlineProseContext(text, start, end, starts, ends) {
  const lineIndex = upperBound(starts, start) - 1;
  const lineStart = starts[lineIndex];
  const lineEnd = ends[lineIndex];
  const prefixStart = Math.max(
    lineStart,
    start - INLINE_PROSE_PREFIX_LIMIT,
  );
  const prefix = text
    .slice(prefixStart, start)
    .replace(/[` \t]+$/, "");
  const prefixTruncated =
    prefixStart > lineStart && !INLINE_CLAUSE_BREAK.test(prefix);
  const suffixEnd = Math.min(
    lineEnd,
    end + INLINE_PROSE_SUFFIX_LIMIT,
  );
  const suffix = text
    .slice(end, suffixEnd)
    .replace(/^[` \t]+/, "");
  const suffixTruncated = suffixEnd < lineEnd && !suffix;
  return {
    prefix,
    suffix: suffix.slice(0, 120),
    truncated: prefixTruncated || suffixTruncated,
  };
}

function inlineCommandCandidate(
  body,
  prosePrefix = "",
  proseSuffix = "",
  contextTruncated = false,
) {
  if (contextTruncated) {
    return null;
  }
  const clause = prosePrefix.split(/[.!?;]\s+/).pop();
  if (INLINE_PREREQUISITE_CUE.test(clause)) {
    return null;
  }
  const suffix = proseSuffix.replace(/^[ \t\r`]+/, "").slice(0, 120);
  if (INLINE_REQUIREMENT_TAIL.test(suffix)) {
    return null;
  }
  const found = commandLine(body, false);
  if (!found) {
    return null;
  }
  const records = shellWordRecords(found);
  if (records === null) {
    return null;
  }
  let commandIndex = 0;
  while (
    commandIndex < records.length &&
    isShellAssignment(records[commandIndex].decoded)
  ) {
    commandIndex += 1;
  }
  if (commandIndex >= records.length) {
    return null;
  }
  const executable = records[commandIndex].decoded;
  const executableLower = commandBasename(executable);
  if (
    executableLower === null ||
    INLINE_PROSE_HEADS.has(executableLower)
  ) {
    return null;
  }
  const argumentsList = records.slice(commandIndex + 1);
  if (!argumentsList.length) {
    if (executable.startsWith("./") || executable.startsWith("../")) {
      return found;
    }
    if (INLINE_NO_ARGUMENT_COMMANDS.has(executableLower)) {
      return found;
    }
    return null;
  }
  const firstArgument = argumentsList[0].decoded.toLowerCase();
  if (PROSE_CONNECTORS.has(firstArgument)) {
    return null;
  }
  if (INLINE_VERSION_ARGUMENT.test(firstArgument)) {
    return null;
  }
  return found;
}

function inlineCommandEntries(text, blockRanges, delimiterLength = null) {
  const starts = inlineLineBoundaries(text).starts;
  const ends = inlineLineBoundaries(text).ends;
  const entries = [];
  for (const [start, end, body] of inlineCodeSpanRecords(
    text,
    blockRanges,
    delimiterLength,
  )) {
    if (!body.trim()) {
      continue;
    }
    const { prefix, suffix, truncated } = inlineProseContext(
      text,
      start,
      end,
      starts,
      ends,
    );
    const candidate = inlineCommandCandidate(
      body,
      prefix,
      suffix,
      truncated,
    );
    if (candidate === null) {
      continue;
    }
    const startLine = upperBound(starts, start) - 1;
    const endLine =
      upperBound(starts, Math.max(start, end - 1)) - 1;
    entries.push([
      startLine,
      endLine,
      INLINE_CODE_LANGUAGE,
      candidate,
    ]);
  }
  return entries;
}

function stripMarkdownFencedCode(text) {
  const lines = normalizedNewlines(text).split("\n");
  const visible = [];
  let fence = null;
  for (const line of lines) {
    if (fence !== null) {
      if (markdownFenceCloses(line, fence[0], fence[1])) {
        fence = null;
      }
      visible.push("");
      continue;
    }
    const opening = markdownFenceOpen(line);
    if (opening !== null) {
      fence = [opening[0], opening[1]];
      visible.push("");
      continue;
    }
    visible.push(line);
  }
  return visible.join("\n");
}

function markdownFencedBlockRecords(text) {
  const lines = normalizedNewlines(text).split("\n");
  const records = [];
  let fence = null;
  let openedAt = 0;
  let body = [];
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (fence === null) {
      const opening = markdownFenceOpen(line);
      if (opening !== null) {
        fence = opening;
        openedAt = index;
        body = [];
      }
      continue;
    }
    if (markdownFenceCloses(line, fence[0], fence[1])) {
      records.push([openedAt, index + 1, fence[2], body.join("\n")]);
      fence = null;
      body = [];
    } else {
      body.push(line);
    }
  }
  if (fence !== null) {
    const unclosedBody =
      body.length && body[body.length - 1] === "" ? body.slice(0, -1) : body;
    records.push([
      openedAt,
      lines.length,
      fence[2],
      unclosedBody.join("\n"),
    ]);
  }
  return records;
}

function markdownCodeBlockRecords(text) {
  const fencedRanges = markdownFencedLineRanges(text);
  const indented = markdownIndentedBlockRecords(
    text,
    rangeLineSet(fencedRanges),
  );
  return [...markdownFencedBlockRecords(text), ...indented].sort(
    (left, right) => left[0] - right[0] || left[1] - right[1],
  );
}

function markdownSetextTitle(line) {
  if (line.startsWith("\t") || line.startsWith("    ")) {
    return null;
  }
  const stripped = line.trim();
  if (
    !stripped ||
    parseAtxHeading(line) !== null ||
    MARKDOWN_THEMATIC_BREAK.test(line) ||
    MARKDOWN_LIST_ITEM.test(line) ||
    stripped.startsWith(">") ||
    stripped.startsWith("<!--")
  ) {
    return null;
  }
  return stripped;
}

function markdownHeadingRecords(text) {
  const lines = normalizedNewlines(text).split("\n");
  const records = [];
  let fence = null;
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (fence !== null) {
      if (markdownFenceCloses(line, fence[0], fence[1])) {
        fence = null;
      }
      index += 1;
      continue;
    }
    const opening = markdownFenceOpen(line);
    if (opening !== null) {
      fence = [opening[0], opening[1]];
      index += 1;
      continue;
    }
    const parsed = parseAtxHeading(line);
    if (parsed !== null) {
      records.push([index, index + 1, parsed[0], parsed[1]]);
      index += 1;
      continue;
    }
    if (index + 1 < lines.length) {
      const underline = MARKDOWN_SETEXT_UNDERLINE.exec(lines[index + 1]);
      const title = markdownSetextTitle(line);
      if (underline !== null && title !== null) {
        records.push([
          index,
          index + 2,
          underline[2].startsWith("=") ? 1 : 2,
          title,
        ]);
        index += 2;
        continue;
      }
    }
    index += 1;
  }
  return records;
}

export function markdownHeadings(text) {
  return markdownHeadingRecords(visibleReadme(text)).map(
    (record) => record[3],
  );
}

export function fencedBlocks(text) {
  return markdownFencedBlockRecords(visibleReadme(text)).map(
    (record) => [record[2], record[3]],
  );
}

export function markdownCodeBlocks(text) {
  return markdownCodeBlockRecords(visibleReadme(text)).map((record) => [
    record[2],
    record[3],
  ]);
}

const RST_ADORNMENT = /^([ \t]*)([=~\-^_*+#<>`:'"])\2{1,}[ \t]*$/;
const RST_CODE_DIRECTIVE =
  /^([ \t]*)\.\.[ \t]+(?:code-block|code)::[ \t]*([^\s]*)/i;

function expandTabs(raw) {
  let expanded = "";
  let column = 0;
  for (const character of String(raw ?? "")) {
    if (character === "\t") {
      const count = 8 - (column % 8);
      expanded += " ".repeat(count);
      column += count;
    } else {
      expanded += character;
      column += 1;
    }
  }
  return expanded;
}

function indentWidth(raw) {
  const expanded = expandTabs(raw);
  return expanded.length - expanded.replace(/^ +/, "").length;
}

function normalizedLines(text) {
  return String(text ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n");
}

function rstCodeBlockRecords(text) {
  const lines = normalizedLines(text);
  const records = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    const directive = RST_CODE_DIRECTIVE.exec(line);
    const literalMarker =
      !line.trimStart().startsWith("..") && line.trimEnd().endsWith("::");
    if (!directive && !literalMarker) {
      index += 1;
      continue;
    }
    const baseIndent = line.length - line.replace(/^ +/, "").length;
    let cursor = index + 1;
    while (
      cursor < lines.length &&
      /^[ \t]+:[A-Za-z0-9_-]+:/.test(lines[cursor])
    ) {
      cursor += 1;
    }
    while (cursor < lines.length && !lines[cursor].trim()) {
      cursor += 1;
    }
    if (cursor >= lines.length || indentWidth(lines[cursor]) <= baseIndent) {
      index += 1;
      continue;
    }
    const contentStart = cursor;
    let contentEnd = cursor;
    while (contentEnd < lines.length) {
      const candidate = lines[contentEnd];
      if (candidate.trim() && indentWidth(candidate) <= baseIndent) {
        break;
      }
      contentEnd += 1;
    }
    const contentLines = lines.slice(contentStart, contentEnd);
    const nonempty = contentLines.filter((item) => item.trim());
    if (!nonempty.length) {
      index += 1;
      continue;
    }
    const minimumIndent = Math.min(...nonempty.map(indentWidth));
    const bodyLines = contentLines.map((item) =>
      item.trim() ? expandTabs(item).slice(minimumIndent) : "",
    );
    while (bodyLines.length && !bodyLines[0]) {
      bodyLines.shift();
    }
    while (bodyLines.length && !bodyLines[bodyLines.length - 1]) {
      bodyLines.pop();
    }
    const language = directive ? directive[2].trim().toLowerCase() : "";
    records.push([index, contentEnd, language, bodyLines.join("\n")]);
    index = contentEnd;
  }
  return records;
}

function rstHeadingRecords(text) {
  const lines = normalizedLines(text);
  const codeLines = new Set();
  for (const [start, end] of rstCodeBlockRecords(text)) {
    for (let lineIndex = start; lineIndex < end; lineIndex += 1) {
      codeLines.add(lineIndex);
    }
  }
  const rawHeadings = [];
  let index = 0;
  while (index < lines.length) {
    if (codeLines.has(index)) {
      index += 1;
      continue;
    }
    const line = lines[index];
    const overline = RST_ADORNMENT.exec(line);
    if (
      overline &&
      index + 2 < lines.length &&
      !codeLines.has(index + 1) &&
      !codeLines.has(index + 2)
    ) {
      const title = lines[index + 1];
      const underline = RST_ADORNMENT.exec(lines[index + 2]);
      if (
        title.trim() &&
        underline &&
        underline[1] === overline[1] &&
        underline[2] === overline[2] &&
        lines[index + 2].trim().length >= title.trim().length
      ) {
        rawHeadings.push([
          index,
          index + 1,
          index + 3,
          title.trim(),
          [overline[2], true],
        ]);
        index += 3;
        continue;
      }
    }
    if (line.trim() && index + 1 < lines.length) {
      const underline = RST_ADORNMENT.exec(lines[index + 1]);
      if (
        underline &&
        !RST_ADORNMENT.exec(line) &&
        !line.trimStart().startsWith("..") &&
        !codeLines.has(index + 1) &&
        lines[index + 1].trim().length >= line.trim().length
      ) {
        rawHeadings.push([
          index,
          index,
          index + 2,
          line.trim(),
          [underline[2], false],
        ]);
        index += 2;
        continue;
      }
    }
    index += 1;
  }

  const styleLevels = new Map();
  const leveled = [];
  for (const [start, titleLine, headingEnd, title, style] of rawHeadings) {
    const styleKey = `${style[0]}:${style[1]}`;
    if (!styleLevels.has(styleKey)) {
      styleLevels.set(styleKey, styleLevels.size + 1);
    }
    leveled.push([start, titleLine, headingEnd, styleLevels.get(styleKey), title]);
  }
  const records = [];
  for (let headingIndex = 0; headingIndex < leveled.length; headingIndex += 1) {
    const record = leveled[headingIndex];
    let sectionEnd = lines.length;
    let laterIndex = headingIndex + 1;
    while (laterIndex < leveled.length) {
      const later = leveled[laterIndex];
      if (later[3] <= record[3]) {
        sectionEnd = later[0];
        break;
      }
      laterIndex += 1;
    }
    records.push([
      record[0],
      record[2],
      sectionEnd,
      record[3],
      record[4],
    ]);
  }
  return records;
}

export function rstHeadings(text) {
  return rstHeadingRecords(visibleReadme(text)).map((record) => record[4]);
}

function rstCodeBlocks(text) {
  return rstCodeBlockRecords(visibleReadme(text)).map((record) => [
    record[2],
    record[3],
  ]);
}

function firstParagraphRst(text) {
  text = visibleReadme(text);
  const lines = normalizedLines(text);
  const headingLines = new Set();
  for (const heading of rstHeadingRecords(text)) {
    for (let index = heading[0]; index < heading[1]; index += 1) {
      headingLines.add(index);
    }
  }
  const codeLines = new Set();
  for (const [start, end] of rstCodeBlockRecords(text)) {
    for (let index = start; index < end; index += 1) {
      codeLines.add(index);
    }
  }
  const paragraph = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    const stripped = line.trim();
    if (
      !stripped ||
      headingLines.has(index) ||
      codeLines.has(index) ||
      RST_ADORNMENT.test(line)
    ) {
      if (paragraph.length) {
        break;
      }
      index += 1;
      continue;
    }
    const indentation = line.length - line.replace(/^[ \t]+/, "").length;
    if (
      /^(?:\.\. |:|[*+-] )/.test(stripped) ||
      /^[0-9]+[.)] /.test(stripped)
    ) {
      if (paragraph.length) {
        break;
      }
      index += 1;
      while (index < lines.length) {
        const candidate = lines[index];
        if (!candidate.trim()) {
          index += 1;
          continue;
        }
        const candidateIndent =
          candidate.length - candidate.replace(/^[ \t]+/, "").length;
        if (candidateIndent <= indentation) {
          break;
        }
        index += 1;
      }
      continue;
    }
    paragraph.push(stripped);
    index += 1;
  }
  return paragraph.join(" ");
}

function rstQuickstartBlockSections(text) {
  const headingRecords = rstHeadingRecords(text);
  const codeRecords = rstCodeBlockRecords(text);
  const inlineEntries = inlineCommandEntries(
    text,
    codeRecords.map(([start, end]) => [start, end]),
    2,
  );
  const selected = [];
  let coveredUntil = -1;
  for (const [start, headingEnd, sectionEnd, , title] of headingRecords) {
    if (!QUICKSTART_HEADING.test(title) || start < coveredUntil) {
      continue;
    }
    selected.push([start, sectionEnd, headingEnd, title]);
    coveredUntil = sectionEnd;
  }
  const result = [];
  let blockIndex = 0;
  let inlineIndex = 0;
  for (const [, sectionEnd, headingEnd, title] of selected) {
    while (
      blockIndex < codeRecords.length &&
      codeRecords[blockIndex][0] < headingEnd
    ) {
      blockIndex += 1;
    }
    while (
      inlineIndex < inlineEntries.length &&
      inlineEntries[inlineIndex][0] < headingEnd
    ) {
      inlineIndex += 1;
    }
    const entries = [];
    while (
      blockIndex < codeRecords.length &&
      codeRecords[blockIndex][0] < sectionEnd
    ) {
      const [blockStart, , language, body] = codeRecords[blockIndex];
      if (SHELL_LANGS.has(language)) {
        entries.push([blockStart, language, body]);
      }
      blockIndex += 1;
    }
    while (
      inlineIndex < inlineEntries.length &&
      inlineEntries[inlineIndex][0] < sectionEnd
    ) {
      const [startLine, endLine, language, body] =
        inlineEntries[inlineIndex];
      inlineIndex += 1;
      if (endLine < sectionEnd) {
        entries.push([startLine, language, body]);
      }
    }
    entries.sort((left, right) => left[0] - right[0]);
    result.push([
      title,
      entries.map(([, language, body]) => [language, body]),
    ]);
  }
  return result;
}

function rstQuickstartSections(text) {
  return rstQuickstartBlockSections(visibleReadme(text)).map(
    ([title, entries]) => [title, entries.map(([, body]) => body)],
  );
}

function readmeFormat(path, text) {
  const name = path ? lname(path) : "";
  if (name.endsWith(".rst") || name.endsWith(".rest")) {
    return "rst";
  }
  if (name.endsWith(".md") || name.endsWith(".markdown")) {
    return "markdown";
  }
  if (normalizedLines(text).some((line) => markdownFenceOpen(line) !== null)) {
    return "markdown";
  }
  if (
    /(?:^|\n)[^\n]+\n[=~\-^_*+#<>`:'"]{3,}[ \t]*(?:\n|$)/.test(
      String(text ?? ""),
    )
  ) {
    return "rst";
  }
  return "markdown";
}

export function firstParagraph(text) {
  const visible = visibleReadme(text);
  const lines = visible.split("\n");
  const headingLines = new Set();
  for (const [start, end] of markdownHeadingRecords(visible)) {
    for (let index = start; index < end; index += 1) {
      headingLines.add(index);
    }
  }
  const codeLines = rangeLineSet(markdownCodeLineRanges(visible));
  const paragraph = [];
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (codeLines.has(index)) {
      if (paragraph.length) {
        break;
      }
      continue;
    }
    const stripped = line.trim();
    if (!stripped) {
      if (paragraph.length && !headingLines.has(index)) {
        break;
      }
      continue;
    }
    if (headingLines.has(index)) {
      if (paragraph.length) {
        break;
      }
      continue;
    }
    if (
      ["#", "```", "~~~", "![", "<img", "[![", "---"].some((prefix) =>
        stripped.startsWith(prefix),
      ) ||
      MARKDOWN_THEMATIC_BREAK.test(line)
    ) {
      if (paragraph.length) {
        break;
      }
      continue;
    }
    paragraph.push(stripped);
  }
  return paragraph.join(" ");
}

function stripControlCharacters(value) {
  return String(value ?? "").replace(CONTROL_CHARACTERS, " ");
}

function shellContinuationLines(body) {
  const normalized = String(body ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n");
  const logical = [];
  let buffer = "";
  for (const line of normalized.split("\n")) {
    const trailingBackslashes = (line.match(/\\+$/) ?? [""])[0].length;
    if (trailingBackslashes % 2 === 1) {
      buffer += line.slice(0, -1);
      continue;
    }
    buffer += line;
    if (shellBufferRequiresContinuation(buffer)) {
      buffer += "\n";
      continue;
    }
    logical.push(buffer);
    buffer = "";
  }
  if (buffer) {
    logical.push(buffer);
  }
  return logical;
}

function shellBufferRequiresContinuation(text) {
  let quote = "";
  const grouping = [];
  let expectsCommand = false;
  let index = 0;
  while (index < text.length) {
    const character = text[index];
    if (quote !== "") {
      if (character === "\\" && quote !== "'") {
        if (index + 1 >= text.length) {
          return true;
        }
        index += 2;
        continue;
      }
      if (character === quote) {
        quote = "";
      } else if (
        quote === '"' &&
        character === "$" &&
        text.startsWith("$(", index)
      ) {
        grouping.push("(");
        expectsCommand = true;
        quote = "";
        index += 2;
        continue;
      }
      index += 1;
      continue;
    }

    if (character === "\\") {
      if (index + 1 >= text.length) {
        return true;
      }
      index += 2;
      continue;
    }
    if (
      character === "#" &&
      (index === 0 ||
        /\s/.test(text[index - 1]) ||
        ";&|(){}".includes(text[index - 1]))
    ) {
      const newline = text.indexOf("\n", index);
      if (newline < 0) {
        break;
      }
      index = newline;
      continue;
    }
    if (
      character === "$" &&
      index + 1 < text.length &&
      (text[index + 1] === "'" || text[index + 1] === '"')
    ) {
      quote = text[index + 1];
      index += 2;
      continue;
    }
    if (character === "'" || character === '"') {
      quote = character;
      index += 1;
      continue;
    }
    if (character === "`") {
      let closing = index + 1;
      while (closing < text.length) {
        if (text[closing] === "\\") {
          closing += 2;
          continue;
        }
        if (text[closing] === "`") {
          break;
        }
        closing += 1;
      }
      if (closing >= text.length) {
        return true;
      }
      index = closing + 1;
      if (expectsCommand) {
        expectsCommand = false;
      }
      continue;
    }
    if (character === "$" && text.startsWith("$(", index)) {
      grouping.push("(");
      expectsCommand = true;
      index += 2;
      continue;
    }
    if (character === "(" || character === "{") {
      grouping.push(character === "(" ? ")" : "}");
      if (character === "{" && expectsCommand) {
        expectsCommand = false;
      }
      index += 1;
      continue;
    }
    if (character === ")" || character === "}") {
      if (grouping.length && grouping[grouping.length - 1] === character) {
        grouping.pop();
      }
      index += 1;
      continue;
    }
    if (
      text.startsWith("|&", index) ||
      text.startsWith("&&", index) ||
      text.startsWith("||", index)
    ) {
      expectsCommand = true;
      index += 2;
      continue;
    }
    if (character === "|") {
      expectsCommand = true;
      index += 1;
      continue;
    }
    if (character === ";" || character === "\n" || character === "\r") {
      index += 1;
      continue;
    }
    if (!/\s/.test(character)) {
      expectsCommand = false;
    }
    index += 1;
  }
  return Boolean(quote !== "" || grouping.length || expectsCommand);
}

function consumeQuotedShell(
  text,
  start,
  quote,
  ansiC = false,
  depth = 0,
) {
  if (depth >= MAX_SHELL_DEPTH) {
    return [text.length, false];
  }
  let index = start + 1;
  if (quote === "'" && !ansiC) {
    const closing = text.indexOf("'", index);
    return closing < 0 ? [text.length, false] : [closing + 1, true];
  }
  while (index < text.length) {
    const character = text[index];
    if (character === "\\") {
      if (index + 1 >= text.length) {
        return [text.length, false];
      }
      index += 2;
      continue;
    }
    if (character === quote) {
      return [index + 1, true];
    }
    if (quote === '"' && character === "$" && text.startsWith("$(", index)) {
      const [nextIndex, complete] = consumeCommandSubstitution(
        text,
        index,
        depth + 1,
      );
      if (!complete) {
        return [text.length, false];
      }
      index = nextIndex;
      continue;
    }
    if (quote === '"' && character === "`") {
      return [text.length, false];
    }
    index += 1;
  }
  return [text.length, false];
}

function consumeBacktick(text, start, depth = 0) {
  if (depth >= MAX_SHELL_DEPTH) {
    return [text.length, false];
  }
  let index = start + 1;
  while (index < text.length) {
    const character = text[index];
    if (character === "\\") {
      if (index + 1 >= text.length) {
        return [text.length, false];
      }
      index += 2;
      continue;
    }
    if (character === "`") {
      return [index + 1, true];
    }
    if (character === "$" && text.startsWith("$(", index)) {
      const [nextIndex, complete] = consumeCommandSubstitution(
        text,
        index,
        depth + 1,
      );
      if (!complete) {
        return [text.length, false];
      }
      index = nextIndex;
      continue;
    }
    index += 1;
  }
  return [text.length, false];
}

function consumeCommandSubstitution(text, start, depth = 0) {
  if (depth >= MAX_SHELL_DEPTH) {
    return [text.length, false];
  }
  let index = start + 2;
  let nesting = 1;
  while (index < text.length) {
    const character = text[index];
    if (character === "\\") {
      if (index + 1 >= text.length) {
        return [text.length, false];
      }
      index += 2;
      continue;
    }
    if (character === "$" && text.startsWith("$'", index)) {
      const [nextIndex, complete] = consumeQuotedShell(
        text,
        index + 1,
        "'",
        true,
        depth + nesting,
      );
      if (!complete) {
        return [text.length, false];
      }
      index = nextIndex;
      continue;
    }
    if (character === "'" || character === '"') {
      const [nextIndex, complete] = consumeQuotedShell(
        text,
        index,
        character,
        false,
        depth + nesting,
      );
      if (!complete) {
        return [text.length, false];
      }
      index = nextIndex;
      continue;
    }
    if (character === "`") {
      const [nextIndex, complete] = consumeBacktick(
        text,
        index,
        depth + nesting,
      );
      if (!complete) {
        return [text.length, false];
      }
      index = nextIndex;
      continue;
    }
    if (character === "(") {
      nesting += 1;
    } else if (character === ")") {
      nesting -= 1;
      if (nesting === 0) {
        return [index + 1, true];
      }
    }
    index += 1;
  }
  return [text.length, false];
}

function consumeShellArgumentChecked(
  text,
  start,
  outerQuote = "",
  depth = 0,
) {
  if (depth >= MAX_SHELL_DEPTH) {
    return [text.length, false];
  }
  let index = start;
  while (index < text.length) {
    const character = text[index];
    if (text.startsWith("<(", index) || text.startsWith(">(", index)) {
      const [nextIndex, complete] = consumeCommandSubstitution(
        text,
        index,
        depth + 1,
      );
      if (!complete) {
        return [text.length, false];
      }
      index = nextIndex;
      continue;
    }
    if (" \t\r\n;&|<>()".includes(character)) {
      break;
    }
    if (outerQuote && character === outerQuote) {
      break;
    }
    if (character === "\\") {
      if (index + 1 >= text.length) {
        return [text.length, false];
      }
      index += 2;
      continue;
    }
    if (character === "$" && text.startsWith("$'", index)) {
      const [nextIndex, complete] = consumeQuotedShell(
        text,
        index + 1,
        "'",
        true,
        depth + 1,
      );
      if (!complete) {
        return [text.length, false];
      }
      index = nextIndex;
      continue;
    }
    if (character === "'" || character === '"') {
      const [nextIndex, complete] = consumeQuotedShell(
        text,
        index,
        character,
        false,
        depth + 1,
      );
      if (!complete) {
        return [text.length, false];
      }
      index = nextIndex;
      continue;
    }
    if (character === "$" && text.startsWith("$(", index)) {
      const [nextIndex, complete] = consumeCommandSubstitution(
        text,
        index,
        depth + 1,
      );
      if (!complete) {
        return [text.length, false];
      }
      index = nextIndex;
      continue;
    }
    if (character === "`") {
      return [text.length, false];
    }
    index += 1;
  }
  return [index, true];
}

function consumeShellArgument(text, start, depth = 0) {
  return consumeShellArgumentChecked(text, start, "", depth)[0];
}

function advanceShellQuoteContext(
  text,
  start,
  end,
  initialQuote = "",
  depth = 0,
) {
  if (depth >= MAX_SHELL_DEPTH) {
    return initialQuote;
  }
  let quote = initialQuote;
  let index = start;
  while (index < end) {
    const character = text[index];
    if (quote === "'") {
      if (character === "'") {
        quote = "";
      }
      index += 1;
      continue;
    }
    if (quote === '"') {
      if (character === "\\") {
        index += 2;
        continue;
      }
      if (character === '"') {
        quote = "";
        index += 1;
        continue;
      }
      if (character === "$" && text.startsWith("$(", index)) {
        const [nextIndex, complete] = consumeCommandSubstitution(
          text,
          index,
          depth + 1,
        );
        if (!complete) {
          return quote;
        }
        index = nextIndex;
        continue;
      }
      if (character === "`") {
        const [nextIndex, complete] = consumeBacktick(text, index, depth + 1);
        if (!complete) {
          return quote;
        }
        index = nextIndex;
        continue;
      }
      index += 1;
      continue;
    }
    if (character === "\\") {
      index += 2;
      continue;
    }
    if (character === "'" || character === '"') {
      quote = character;
      index += 1;
      continue;
    }
    if (character === "$" && text.startsWith("$(", index)) {
      const [nextIndex, complete] = consumeCommandSubstitution(
        text,
        index,
        depth + 1,
      );
      if (!complete) {
        return quote;
      }
      index = nextIndex;
      continue;
    }
    if (character === "`") {
      const [nextIndex, complete] = consumeBacktick(text, index, depth + 1);
      if (!complete) {
        return quote;
      }
      index = nextIndex;
      continue;
    }
    index += 1;
  }
  return quote;
}

function redactSecretArguments(text, depth = 0) {
  if (depth >= MAX_SHELL_DEPTH) {
    return "[REDACTED]";
  }
  const pieces = [];
  let cursor = 0;
  let search = 0;
  let contextCursor = 0;
  let outerQuote = "";
  while (search < text.length) {
    outerQuote = advanceShellQuoteContext(
      text,
      contextCursor,
      search,
      outerQuote,
      depth + 1,
    );
    contextCursor = search;
    SECRET_ARGUMENT_PREFIX.lastIndex = search;
    const match = SECRET_ARGUMENT_PREFIX.exec(text);
    if (!match) {
      break;
    }
    outerQuote = advanceShellQuoteContext(
      text,
      contextCursor,
      match.index,
      outerQuote,
      depth + 1,
    );
    contextCursor = match.index;
    const prefix = match[0];
    const quote = prefix[0] === '"' || prefix[0] === "'" ? prefix[0] : "";
    if (quote && text.startsWith(quote, match.index)) {
      const [end, complete] = consumeQuotedShell(
        text,
        match.index,
        quote,
        false,
        depth + 1,
      );
      const redactEnd = complete && end > match.index ? end - 1 : end;
      if (redactEnd > match.index + match[0].length) {
        pieces.push(text.slice(cursor, match.index + match[0].length), "[REDACTED]");
        cursor = redactEnd;
        search = end;
        continue;
      }
    }
    const valueStart = match.index + match[0].length;
    const [consumedEnd, complete] = consumeShellArgumentChecked(
      text,
      valueStart,
      outerQuote,
      depth + 1,
    );
    const valueEnd = complete ? consumedEnd : text.length;
    if (valueEnd === valueStart) {
      search = valueStart;
      continue;
    }
    pieces.push(text.slice(cursor, valueStart), "[REDACTED]");
    cursor = valueEnd;
    search = valueEnd;
  }
  if (!pieces.length) {
    return text;
  }
  pieces.push(text.slice(cursor));
  return pieces.join("");
}

function redactOptionValues(segment, pattern, depth = 0) {
  const pieces = [];
  let cursor = 0;
  let search = 0;
  let contextCursor = 0;
  let outerQuote = "";
  let changed = false;
  while (search < segment.length) {
    outerQuote = advanceShellQuoteContext(
      segment,
      contextCursor,
      search,
      outerQuote,
      depth + 1,
    );
    contextCursor = search;
    pattern.lastIndex = search;
    const match = pattern.exec(segment);
    if (!match) {
      break;
    }
    let valueStart = match.index + match[0].length;
    while (
      valueStart < segment.length &&
      (segment[valueStart] === " " || segment[valueStart] === "\t")
    ) {
      valueStart += 1;
    }
    if (segment[valueStart] === "=") {
      valueStart += 1;
      while (
        valueStart < segment.length &&
        (segment[valueStart] === " " || segment[valueStart] === "\t")
      ) {
        valueStart += 1;
      }
    }
    outerQuote = advanceShellQuoteContext(
      segment,
      contextCursor,
      valueStart,
      outerQuote,
      depth + 1,
    );
    contextCursor = valueStart;
    let [valueEnd, complete] = consumeShellArgumentChecked(
      segment,
      valueStart,
      outerQuote,
      depth + 1,
    );
    if (!complete) {
      valueEnd = segment.length;
    }
    if (valueEnd <= valueStart) {
      search = match.index + match[0].length;
      continue;
    }
    let quotePrefix = "";
    let closingQuote = "";
    if (valueEnd - valueStart >= 2) {
      if (segment.startsWith("$'", valueStart)) {
        quotePrefix = "$'";
        closingQuote = "'";
      } else if (
        segment[valueStart] === "'" ||
        segment[valueStart] === '"'
      ) {
        quotePrefix = segment[valueStart];
        closingQuote = quotePrefix;
      }
    }
    if (
      closingQuote &&
      segment[valueEnd - 1] === closingQuote &&
      valueEnd - closingQuote.length >
        valueStart + quotePrefix.length
    ) {
      pieces.push(segment.slice(cursor, valueStart));
      pieces.push(quotePrefix, "[REDACTED]", closingQuote);
    } else {
      pieces.push(segment.slice(cursor, valueStart), "[REDACTED]");
    }
    cursor = valueEnd;
    search = valueEnd;
    changed = true;
  }
  if (!changed) {
    return segment;
  }
  pieces.push(segment.slice(cursor));
  return pieces.join("");
}

function decodeShellWordWithPositions(raw) {
  const windowsPath =
    raw.length >= 2 &&
    raw[0] === raw[raw.length - 1] &&
    (raw[0] === "'" || raw[0] === '"')
      ? raw.slice(1, -1)
      : raw;
  if (/^[A-Za-z]:[\\/]/.test(windowsPath)) {
    const innerStart =
      raw.length >= 2 && (raw[0] === "'" || raw[0] === '"') ? 1 : 0;
    const starts = Array.from(
      { length: windowsPath.length },
      (_, offset) => innerStart + offset,
    );
    return { decoded: windowsPath, starts, end: raw.length };
  }
  const decoded = [];
  const starts = [];
  const emit = (character, rawStart) => {
    decoded.push(character);
    starts.push(rawStart);
  };
  let index = 0;
  const escapes = {
    a: "\x07",
    b: "\b",
    e: "\x1b",
    E: "\x1b",
    f: "\f",
    n: "\n",
    r: "\r",
    t: "\t",
    v: "\v",
    "\\": "\\",
    "'": "'",
    '"': '"',
  };
  while (index < raw.length) {
    const character = raw[index];
    if (character === "'") {
      const closing = raw.indexOf("'", index + 1);
      if (closing < 0) {
        return null;
      }
      for (let offset = index + 1; offset < closing; offset += 1) {
        emit(raw[offset], offset);
      }
      index = closing + 1;
      continue;
    }
    if (raw.startsWith("$'", index)) {
      index += 2;
      let closed = false;
      while (index < raw.length) {
        const current = raw[index];
        if (current === "'") {
          index += 1;
          closed = true;
          break;
        }
        if (current === "\\" && index + 1 < raw.length) {
          const following = raw[index + 1];
          if (Object.hasOwn(escapes, following)) {
            emit(escapes[following], index);
            index += 2;
            continue;
          }
          return null;
        }
        emit(current, index);
        index += 1;
      }
      if (!closed) {
        return null;
      }
      continue;
    }
    if (character === '"') {
      index += 1;
      let closed = false;
      while (index < raw.length) {
        const current = raw[index];
        if (current === "\\" && index + 1 < raw.length) {
          const following = raw[index + 1];
          if ('"\\`$'.includes(following)) {
            emit(following, index);
            index += 2;
            continue;
          }
          if (following === "\n") {
            index += 2;
            continue;
          }
          emit("\\", index);
          index += 1;
          continue;
        }
        if (current === '"') {
          index += 1;
          closed = true;
          break;
        }
        if (current === "`") {
          return null;
        }
        emit(current, index);
        index += 1;
      }
      if (!closed) {
        return null;
      }
      continue;
    }
    if (character === "\\") {
      if (index + 1 >= raw.length) {
        return null;
      }
      emit(raw[index + 1], index);
      index += 2;
      continue;
    }
    emit(character, index);
    index += 1;
  }
  return { decoded: decoded.join(""), starts, end: raw.length };
}

function decodeShellWord(raw) {
  return decodeShellWordWithPositions(raw)?.decoded ?? null;
}

function shellWordRecords(segment, depth = 0) {
  if (depth >= MAX_SHELL_DEPTH) {
    return null;
  }
  const words = [];
  let index = 0;
  while (index < segment.length && (segment[index] === " " || segment[index] === "\t")) {
    index += 1;
  }
  if (
    index + 1 < segment.length &&
    (segment[index] === "$" || segment[index] === ">") &&
    (segment[index + 1] === " " || segment[index + 1] === "\t")
  ) {
    index += 1;
  }
  while (index < segment.length) {
    while (
      index < segment.length &&
      (segment[index] === " " || segment[index] === "\t")
    ) {
      index += 1;
    }
    if (index >= segment.length) {
      break;
    }
    if (segment.startsWith("<(", index) || segment.startsWith(">(", index)) {
      const start = index;
      const [end, complete] = consumeShellArgumentChecked(
        segment,
        index,
        "",
        depth + 1,
      );
      if (!complete) {
        return null;
      }
      const decoded = decodeShellWord(segment.slice(index, end));
      if (decoded === null) {
        return null;
      }
      words.push({ start, end, decoded });
      index = end;
      continue;
    }
    const redirectionEnd = skipShellRedirection(segment, index, depth + 1);
    if (
      redirectionEnd !== null &&
      segment[index] !== "|" &&
      segment[index] !== ";"
    ) {
      index = redirectionEnd;
      continue;
    }
    if ("|;(){}<>".includes(segment[index])) {
      index += 1;
      continue;
    }
    const start = index;
    const [end, complete] = consumeShellArgumentChecked(
      segment,
      index,
      "",
      depth + 1,
    );
    if (!complete || end <= index) {
      return null;
    }
    const decoded = decodeShellWord(segment.slice(index, end));
    if (decoded === null) {
      return null;
    }
    words.push({ start, end, decoded });
    index = end;
  }
  return words;
}

function shellAssignmentParts(word) {
  const match = /^([A-Za-z_][A-Za-z0-9_]*)(\+?=)/.exec(word);
  if (match === null) {
    return null;
  }
  return [match[1], word.slice(match[0].length), match[0].length];
}

function isShellAssignment(word) {
  return shellAssignmentParts(word) !== null;
}

function commandWithoutLeadingAssignments(line, depth = 0) {
  const records = shellWordRecords(line, depth);
  if (records === null) {
    return null;
  }
  let assignmentCount = 0;
  while (
    assignmentCount < records.length &&
    isShellAssignment(records[assignmentCount].decoded)
  ) {
    assignmentCount += 1;
  }
  if (assignmentCount === records.length) {
    return null;
  }
  if (!assignmentCount) {
    return line;
  }
  return line.slice(records[assignmentCount].start);
}

function skipWrapperOptions(words, index, argumentOptions, flagOptions) {
  let cursor = index;
  while (cursor < words.length) {
    const word = words[cursor];
    if (word === "--") {
      return cursor + 1;
    }
    if (word === "-" || !word.startsWith("-")) {
      return cursor;
    }
    if (word.startsWith("--")) {
      const option = word.split("=")[0];
      if (argumentOptions.has(option)) {
        cursor += word.includes("=") ? 1 : 2;
        if (!word.includes("=") && cursor > words.length) {
          return null;
        }
        continue;
      }
      if (flagOptions.has(option) && !word.includes("=")) {
        cursor += 1;
        continue;
      }
      return null;
    }
    let offset = 1;
    let consumedNext = false;
    while (offset < word.length) {
      const option = `-${word[offset]}`;
      if (argumentOptions.has(option)) {
        if (offset + 1 < word.length) {
          offset = word.length;
          break;
        }
        if (cursor + 1 >= words.length) {
          return null;
        }
        consumedNext = true;
        break;
      }
      if (!flagOptions.has(option)) {
        return null;
      }
      offset += 1;
    }
    cursor += consumedNext ? 2 : 1;
  }
  return cursor;
}

function commandBasename(word) {
  if (!word || word.includes("$") || word.includes("`")) {
    return null;
  }
  const raw = word.split(/[/\\]/).pop().toLowerCase();
  return raw.endsWith(".exe") ? raw.slice(0, -4) : raw;
}

function pythonModuleName(commandText, depth = 0) {
  const records = shellWordRecords(commandText, depth);
  if (records === null) {
    return null;
  }
  let index = 1;
  while (index < records.length) {
    const decoded = records[index].decoded;
    if (decoded === "--" || decoded === "-" || !decoded.startsWith("-")) {
      return null;
    }
    if (decoded === "-m") {
      return index + 1 < records.length
        ? commandBasename(records[index + 1].decoded)
        : null;
    }
    if (decoded.startsWith("--")) {
      index += 1;
      continue;
    }
    const flags = decoded.slice(1);
    const moduleOffset = flags.indexOf("m");
    if (moduleOffset >= 0) {
      const suffix = flags.slice(moduleOffset + 1);
      if (suffix) {
        return commandBasename(suffix.replace(/^=+/, ""));
      }
      return index + 1 < records.length
        ? commandBasename(records[index + 1].decoded)
        : null;
    }
    if (flags && "WX".includes(flags[flags.length - 1])) {
      index += 2;
    } else {
      index += 1;
    }
  }
  return null;
}

function isEnvSplitStringOption(word) {
  if (word.startsWith("--")) {
    return word.split("=", 1)[0] === "--split-string";
  }
  return word.startsWith("-") && word.length > 1 && word.slice(1).includes("S");
}

const SUDO_ARGUMENT_OPTIONS = new Set([
  "-u",
  "--user",
  "-g",
  "--group",
  "-h",
  "--host",
  "-p",
  "--prompt",
  "-C",
  "--close-from",
  "-T",
  "--command-timeout",
  "-r",
  "--role",
  "-t",
  "--type",
  "-U",
  "--other-user",
  "-D",
  "--chdir",
  "-R",
  "--chroot",
]);
const SUDO_FLAG_OPTIONS = new Set([
  "-A",
  "--askpass",
  "-B",
  "--bell",
  "-E",
  "--preserve-env",
  "-H",
  "--set-home",
  "-i",
  "--login",
  "-K",
  "--remove-timestamp",
  "-k",
  "--reset-timestamp",
  "-n",
  "--non-interactive",
  "-N",
  "--no-update",
  "-P",
  "--preserve-groups",
  "-s",
  "--shell",
  "-V",
  "--version",
  "-v",
  "--validate",
  "--help",
  "--background",
  "--list",
]);
const ENV_ARGUMENT_OPTIONS = new Set([
  "-u",
  "--unset",
  "-C",
  "--chdir",
  "-S",
  "--split-string",
  "--argv0",
  "--default-signal",
  "--ignore-signal",
  "--block-signal",
]);
const ENV_FLAG_OPTIONS = new Set([
  "-i",
  "--ignore-environment",
  "-0",
  "--null",
  "-v",
  "--debug",
  "--list-signal-handling",
  "--help",
  "--version",
]);
const TIME_ARGUMENT_OPTIONS = new Set([
  "-f",
  "--format",
  "-o",
  "--output",
]);
const TIME_FLAG_OPTIONS = new Set([
  "-a",
  "--append",
  "-p",
  "--portability",
  "-v",
  "--verbose",
  "-q",
  "--quiet",
  "--help",
  "--version",
]);
const TIMEOUT_ARGUMENT_OPTIONS = new Set([
  "-k",
  "--kill-after",
  "-s",
  "--signal",
]);
const TIMEOUT_FLAG_OPTIONS = new Set([
  "--preserve-status",
  "--foreground",
  "-v",
  "--verbose",
]);
const COMMAND_WRAPPER_FLAG_OPTIONS = new Set([
  "-p",
  "-v",
  "-V",
  "--help",
  "--version",
]);
const EXEC_ARGUMENT_OPTIONS = new Set(["-a"]);
const EXEC_FLAG_OPTIONS = new Set(["-c", "-l"]);
const XARGS_ARGUMENT_OPTIONS = new Set([
  "-a",
  "--arg-file",
  "-d",
  "--delimiter",
  "-E",
  "-e",
  "--eof",
  "-I",
  "--replace",
  "-L",
  "--max-lines",
  "-n",
  "--max-args",
  "-P",
  "--max-procs",
  "-s",
  "--max-chars",
  "--process-slot-var",
]);
const XARGS_FLAG_OPTIONS = new Set([
  "-0",
  "--null",
  "-i",
  "-l",
  "-p",
  "--interactive",
  "-r",
  "--no-run-if-empty",
  "-t",
  "--verbose",
  "-x",
  "--exit",
  "--show-limits",
  "--help",
  "--version",
]);

function shellWrapperNextIndex(command, words, index) {
  let nextIndex;
  if (command === "sudo") {
    nextIndex = skipWrapperOptions(
      words,
      index,
      SUDO_ARGUMENT_OPTIONS,
      SUDO_FLAG_OPTIONS,
    );
  } else if (command === "env") {
    nextIndex = skipWrapperOptions(
      words,
      index,
      ENV_ARGUMENT_OPTIONS,
      ENV_FLAG_OPTIONS,
    );
    if (
      nextIndex !== null &&
      words
        .slice(index, Math.max(index, Math.min(nextIndex, words.length)))
        .some(isEnvSplitStringOption)
    ) {
      return null;
    }
  } else if (command === "time") {
    nextIndex = skipWrapperOptions(
      words,
      index,
      TIME_ARGUMENT_OPTIONS,
      TIME_FLAG_OPTIONS,
    );
  } else if (command === "timeout") {
    nextIndex = skipWrapperOptions(
      words,
      index,
      TIMEOUT_ARGUMENT_OPTIONS,
      TIMEOUT_FLAG_OPTIONS,
    );
    if (nextIndex !== null && nextIndex < words.length) {
      nextIndex += 1;
    }
  } else if (command === "command" || command === "nohup") {
    nextIndex = skipWrapperOptions(
      words,
      index,
      new Set(),
      COMMAND_WRAPPER_FLAG_OPTIONS,
    );
  } else if (command === "exec") {
    nextIndex = skipWrapperOptions(
      words,
      index,
      EXEC_ARGUMENT_OPTIONS,
      EXEC_FLAG_OPTIONS,
    );
  } else if (command === "xargs") {
    nextIndex = skipWrapperOptions(
      words,
      index,
      XARGS_ARGUMENT_OPTIONS,
      XARGS_FLAG_OPTIONS,
    );
  } else {
    return index;
  }
  return nextIndex;
}

function commandToken(segment, depth = 0) {
  if (depth >= MAX_SHELL_DEPTH) {
    return null;
  }
  const records = shellWordRecords(segment, depth);
  if (records === null) {
    return null;
  }
  const words = records.map((record) => record.decoded);
  let index = 0;
  while (index < words.length && isShellAssignment(words[index])) {
    index += 1;
  }
  if (index >= words.length) {
    return { command: "", start: 0, end: 0 };
  }
  const shellKeywords = new Set([
    "if",
    "then",
    "elif",
    "else",
    "fi",
    "for",
    "while",
    "until",
    "do",
    "done",
    "case",
    "esac",
    "function",
    "select",
    "eval",
    "!",
    "cmd",
    "powershell",
    "pwsh",
  ]);
  while (index < words.length) {
    const command = commandBasename(words[index]);
    if (command === null) {
      return null;
    }
    if (shellKeywords.has(command)) {
      return null;
    }
    if (!SHELL_WRAPPER_NAMES.has(command)) {
      return {
        command,
        start: records[index].start,
        end: records[index].end,
      };
    }
    const nextIndex = shellWrapperNextIndex(command, words, index + 1);
    if (nextIndex === null || nextIndex >= words.length) {
      return null;
    }
    index = nextIndex;
    while (index < words.length && isShellAssignment(words[index])) {
      index += 1;
    }
  }
  return null;
}

function commandName(segment) {
  return commandToken(segment)?.command ?? null;
}

function applyTextEdits(text, edits) {
  if (!edits.length) {
    return text;
  }
  const ordered = [...edits].sort((left, right) => left[0] - right[0]);
  const pieces = [];
  let cursor = 0;
  for (const [start, end, replacement] of ordered) {
    if (start < cursor || end < start || end > text.length) {
      return null;
    }
    pieces.push(text.slice(cursor, start), replacement);
    cursor = end;
  }
  pieces.push(text.slice(cursor));
  return pieces.join("");
}

function skipShellRedirection(segment, start, depth = 0) {
  if (depth >= MAX_SHELL_DEPTH) {
    return null;
  }
  let index = start;
  if (
    index < segment.length &&
    (/[0-9]/.test(segment[index]) || segment[index] === "*")
  ) {
    while (index < segment.length && /[0-9]/.test(segment[index])) {
      index += 1;
    }
    if (index < segment.length && segment[index] === "*") {
      index += 1;
    }
  }
  const operator = REDIRECTION_OPERATORS.find((item) =>
    segment.startsWith(item, index),
  );
  if (operator === undefined) {
    return null;
  }
  index += operator.length;
  while (
    index < segment.length &&
    (segment[index] === " " || segment[index] === "\t")
  ) {
    index += 1;
  }
  if (operator === ">&" || operator === "<&") {
    const targetStart = index;
    if (index < segment.length && /[0-9]/.test(segment[index])) {
      while (index < segment.length && /[0-9]/.test(segment[index])) {
        index += 1;
      }
      if (index < segment.length && segment[index] === "-") {
        index += 1;
      }
    } else if (index < segment.length && segment[index] === "-") {
      index += 1;
    }
    if (
      index === targetStart ||
      (index < segment.length &&
        !" \t;&|<>()".includes(segment[index]))
    ) {
      return null;
    }
    return index;
  }
  if (
    index >= segment.length ||
    segment[index] === ";" ||
    segment[index] === "&" ||
    segment[index] === "|" ||
    segment[index] === "<" ||
    segment[index] === ">" ||
    segment[index] === "(" ||
    segment[index] === ")"
  ) {
    return index;
  }
  const [end, complete] = consumeShellArgumentChecked(
    segment,
    index,
    "",
    depth + 1,
  );
  return complete ? end : null;
}

function shellReadTargets(records, commandIndex) {
  const targets = [];
  let index = commandIndex + 1;
  while (index < records.length) {
    const decoded = records[index].decoded;
    if (decoded === "--") {
      index += 1;
      break;
    }
    if (decoded === "-" || !decoded.startsWith("-")) {
      break;
    }
    if (decoded.startsWith("--")) {
      return null;
    }
    let offset = 1;
    let consumesNext = false;
    while (offset < decoded.length) {
      const option = decoded[offset];
      if (READ_ARGUMENT_OPTIONS.has(option)) {
        let value;
        if (offset + 1 < decoded.length) {
          value = decoded.slice(offset + 1);
        } else {
          if (index + 1 >= records.length) {
            return null;
          }
          value = records[index + 1].decoded;
          consumesNext = true;
        }
        if (option === "a") {
          if (!SHELL_IDENTIFIER.test(value)) {
            return null;
          }
          targets.push(value);
        }
        offset = decoded.length;
        break;
      }
      if (READ_FLAG_OPTIONS.has(option)) {
        offset += 1;
        continue;
      }
      return null;
    }
    index += consumesNext ? 2 : 1;
  }
  while (index < records.length) {
    const word = records[index].decoded;
    if (!SHELL_IDENTIFIER.test(word)) {
      return null;
    }
    targets.push(word);
    index += 1;
  }
  if (!targets.length) {
    targets.push("REPLY");
  }
  return targets;
}

function shellHereStringOperandRanges(segment, depth = 0) {
  if (depth >= MAX_SHELL_DEPTH) {
    return null;
  }
  const ranges = [];
  let index = 0;
  const length = segment.length;
  while (
    index < length &&
    (segment[index] === " " || segment[index] === "\t")
  ) {
    index += 1;
  }
  if (
    index + 1 < length &&
    (segment[index] === "$" || segment[index] === ">") &&
    (segment[index + 1] === " " || segment[index + 1] === "\t")
  ) {
    index += 1;
  }
  while (index < length) {
    while (
      index < length &&
      (segment[index] === " " || segment[index] === "\t")
    ) {
      index += 1;
    }
    if (index >= length) {
      break;
    }
    if (
      segment.startsWith("<(", index) ||
      segment.startsWith(">(", index)
    ) {
      const [end, complete] = consumeShellArgumentChecked(
        segment,
        index,
        "",
        depth + 1,
      );
      if (!complete || end <= index) {
        return null;
      }
      index = end;
      continue;
    }
    const operatorStart = index;
    let cursor = index;
    if (cursor < length && /[0-9]/.test(segment[cursor])) {
      while (cursor < length && /[0-9]/.test(segment[cursor])) {
        cursor += 1;
      }
    }
    if (cursor < length && segment[cursor] === "*") {
      cursor += 1;
    }
    const operator = REDIRECTION_OPERATORS.find((item) =>
      segment.startsWith(item, cursor),
    );
    if (operator !== undefined) {
      if (operator === "<<<") {
        let operandStart = cursor + operator.length;
        while (
          operandStart < length &&
          (segment[operandStart] === " " || segment[operandStart] === "\t")
        ) {
          operandStart += 1;
        }
        if (
          operandStart >= length ||
          ";&|<>()".includes(segment[operandStart])
        ) {
          return null;
        }
        const [operandEnd, complete] = consumeShellArgumentChecked(
          segment,
          operandStart,
          "",
          depth + 1,
        );
        if (!complete || operandEnd <= operandStart) {
          return null;
        }
        ranges.push([operandStart, operandEnd]);
        index = operandEnd;
        continue;
      }
      const redirectionEnd = skipShellRedirection(
        segment,
        operatorStart,
        depth + 1,
      );
      if (redirectionEnd === null) {
        return null;
      }
      index = redirectionEnd;
      continue;
    }
    if ("|;(){}<>".includes(segment[index])) {
      index += 1;
      continue;
    }
    const [end, complete] = consumeShellArgumentChecked(
      segment,
      index,
      "",
      depth + 1,
    );
    if (!complete || end <= index) {
      return null;
    }
    index = end;
  }
  return ranges;
}

function shellAssignmentRecords(text, depth = 0) {
  const assignments = [];
  const segments = commandSegments(text, depth + 1);
  const groupsByOpen = new Map();
  for (const [opened, closed] of shellGroupRecords(text, depth + 1)) {
    groupsByOpen.set(opened, [opened, closed]);
  }
  let skippedUntil = -1;
  for (const [segmentStart, segmentEnd] of segments) {
    if (segmentStart < skippedUntil) {
      continue;
    }
    const segment = text.slice(segmentStart, segmentEnd);
    if (
      !segment.includes("=") &&
      !/(?<![A-Za-z0-9_])read(?![A-Za-z0-9_])/.test(segment) &&
      !(
        /(?<![A-Za-z0-9_])set(?![A-Za-z0-9_])/.test(segment) &&
        segment.includes("--")
      )
    ) {
      continue;
    }
    const assignmentsBeforeSegment = assignments.length;
    const records = shellWordRecords(segment, depth + 1);
    if (records === null) {
      return null;
    }
    const words = records.map((record) => record.decoded);
    const consumedAssignments = new Set();
    let parseFailed = false;

    const addAssignment = (recordIndex, nameref = false) => {
      const { start, end, decoded } = records[recordIndex];
      const parts = shellAssignmentParts(decoded);
      if (parts === null) {
        parseFailed = true;
        return;
      }
      const [name, value, valueIndex] = parts;
      consumedAssignments.add(recordIndex);
      if (!value) {
        return;
      }
      let namerefTarget = null;
      if (nameref) {
        if (!SHELL_IDENTIFIER.test(value)) {
          parseFailed = true;
          return;
        }
        namerefTarget = value;
      }
      const raw = segment.slice(start, end);
      const [spanStart, spanEnd, replacement] = redactionSpanForWordValue(
        raw,
        valueIndex,
      );
      assignments.push({
        name,
        start: segmentStart + start + spanStart,
        end: segmentStart + start + spanEnd,
        replacement,
        literalValue: value,
        namerefTarget,
      });
    };

    const collectAssignments = (startIndex) => {
      let index = startIndex;
      while (index < records.length && isShellAssignment(records[index].decoded)) {
        addAssignment(index);
        index += 1;
      }
      return index;
    };

    let index = collectAssignments(0);
    const arrayGroup = groupsByOpen.get(segmentEnd);
    if (index === records.length && records.length && arrayGroup !== undefined) {
      const parts = shellAssignmentParts(records[records.length - 1].decoded);
      const firstCommand = records.length
        ? commandBasename(records[0].decoded)
        : null;
      const declarationPrefix =
        records.length === 1 ||
        (index > 0 &&
          (SHELL_DECLARATION_COMMANDS.has(firstCommand) ||
            firstCommand === "export"));
      if (parts !== null && !parts[1] && declarationPrefix) {
        const [opened, closed] = arrayGroup;
        if (closed > opened) {
          const literalValue = decodeShellWord(
            text.slice(opened + 1, closed),
          );
          if (literalValue === null) {
            return null;
          }
          assignments.push({
            name: parts[0],
            start: opened,
            end: closed + 1,
            replacement: "[REDACTED]",
            literalValue,
            namerefTarget: null,
          });
          skippedUntil = closed + 1;
          continue;
        }
      }
    }
    while (index < words.length) {
      if (parseFailed) {
        return null;
      }
      const command = commandBasename(words[index]);
      if (command === null) {
        break;
      }
      if (SHELL_DECLARATION_COMMANDS.has(command)) {
        let nameref = false;
        index += 1;
        while (index < records.length) {
          const word = records[index].decoded;
          if (word === "--") {
            index += 1;
            continue;
          }
          if (word.startsWith("-") || word.startsWith("+")) {
            if (word !== "-") {
              if (
                command === "declare" ||
                command === "typeset" ||
                command === "local"
              ) {
                if (word.startsWith("-") && word.slice(1).includes("n")) {
                  nameref = true;
                } else if (
                  word.startsWith("+") &&
                  word.slice(1).includes("n")
                ) {
                  nameref = false;
                }
              }
              index += 1;
              continue;
            }
          }
          if (isShellAssignment(word)) {
            addAssignment(index, nameref);
          }
          index += 1;
        }
        break;
      }
      if (command === "read") {
        const targets = shellReadTargets(records, index);
        if (targets === null) {
          return null;
        }
        const operandRanges = shellHereStringOperandRanges(
          segment,
          depth + 1,
        );
        if (operandRanges === null) {
          return null;
        }
        if (
          targets.length * Math.max(1, operandRanges.length) >
          MAX_SHELL_ASSIGNMENTS
        ) {
          return null;
        }
        if (!operandRanges.length) {
          for (const target of targets) {
            assignments.push({
              name: target,
              start: -1,
              end: -1,
              replacement: "[REDACTED]",
              literalValue: "",
              namerefTarget: null,
            });
          }
        }
        for (const [operandStart, operandEnd] of operandRanges) {
          const operand = segment.slice(operandStart, operandEnd);
          const literalValue = decodeShellWord(operand);
          if (literalValue === null) {
            return null;
          }
          for (const target of targets) {
            assignments.push({
              name: target,
              start: segmentStart + operandStart,
              end: segmentStart + operandEnd,
              replacement: "[REDACTED]",
              literalValue,
              namerefTarget: null,
            });
          }
        }
        break;
      }
      if (command === "set") {
        let separator = null;
        for (let candidate = index + 1; candidate < words.length; candidate += 1) {
          if (words[candidate] === "--") {
            separator = candidate;
            break;
          }
        }
        if (separator === null) {
          break;
        }
        for (
          let operandIndex = separator + 1;
          operandIndex < records.length;
          operandIndex += 1
        ) {
          const { start, end, decoded } = records[operandIndex];
          assignments.push({
            name: String(operandIndex - separator),
            start: segmentStart + start,
            end: segmentStart + end,
            replacement: "[REDACTED]",
            literalValue: decoded,
            namerefTarget: null,
          });
          consumedAssignments.add(operandIndex);
        }
        break;
      }
      if (!SHELL_WRAPPER_NAMES.has(command)) {
        break;
      }
      const nextIndex = shellWrapperNextIndex(
        command,
        words,
        index + 1,
      );
      if (nextIndex === null || nextIndex >= words.length) {
        return null;
      }
      index = collectAssignments(nextIndex);
    }
    if (parseFailed) {
      return null;
    }
    if (
      assignments.length > assignmentsBeforeSegment &&
      records.some(
        (record, recordIndex) =>
          isShellAssignment(record.decoded) &&
          !consumedAssignments.has(recordIndex),
      )
    ) {
      return null;
    }
  }
  return assignments;
}

function shellVariableTextDigest(text) {
  let first = 2_166_136_261;
  let second = 2_654_435_761;
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    first ^= code;
    first = Math.imul(first, 16_777_619);
    second ^= code + index;
    second = Math.imul(second ^ (second >>> 13), 0x5bd1e995);
  }
  return (
    (first >>> 0).toString(16).padStart(8, "0") +
    (second >>> 0).toString(16).padStart(8, "0")
  );
}

function opensslEnvVariableReferences(text) {
  const references = [];
  OPENSSL_ENV_VARIABLE_REFERENCE.lastIndex = 0;
  let match = OPENSSL_ENV_VARIABLE_REFERENCE.exec(text);
  while (match !== null) {
    references.push([
      match.index + 4,
      match.index + match[0].length,
      match[1],
    ]);
    match = OPENSSL_ENV_VARIABLE_REFERENCE.exec(text);
  }
  return references;
}

function probeShellVariableSentinel(text, textDigest, reserved, markerIndex) {
  for (let attempt = 0; attempt < SHELL_VARIABLE_PROBE_ATTEMPTS; attempt += 1) {
    const candidate =
      `${SHELL_VARIABLE_PROBE_PREFIX}_${textDigest}_` +
      `${markerIndex}_${attempt}`;
    if (!text.includes(candidate) && !reserved.has(candidate)) {
      reserved.add(candidate);
      return candidate;
    }
  }
  return null;
}

function shellIdentifierStart(character) {
  return (
    character === "_" ||
    ("A" <= character && character <= "Z") ||
    ("a" <= character && character <= "z")
  );
}

function shellIdentifierContinue(character) {
  return (
    shellIdentifierStart(character) ||
    ("0" <= character && character <= "9")
  );
}

function shellVariableReferences(text) {
  const references = [];
  const bracePositions = [];
  for (let index = 0; index < text.length; index += 1) {
    if (text[index] === "}") {
      bracePositions.push(index);
    }
  }
  const length = text.length;
  let index = 0;
  while (index < length) {
    if (text[index] !== "$") {
      index += 1;
      continue;
    }
    const start = index;
    if (index + 1 < length && text[index + 1] === "{") {
      if (index + 2 < length && text[index + 2] === "!") {
        const nameStart = index + 3;
        let cursor = nameStart;
        if (cursor < length && /[0-9]/.test(text[cursor])) {
          while (cursor < length && /[0-9]/.test(text[cursor])) {
            cursor += 1;
          }
          if (cursor < length) {
            const braceIndex = lowerBound(bracePositions, cursor);
            if (braceIndex < bracePositions.length) {
              const close = bracePositions[braceIndex];
              references.push([
                start,
                close + 1,
                text.slice(nameStart, cursor),
                true,
              ]);
              index = cursor;
              continue;
            }
          }
        }
        if (cursor < length && shellIdentifierStart(text[cursor])) {
          cursor += 1;
          while (cursor < length && shellIdentifierContinue(text[cursor])) {
            cursor += 1;
          }
          if (cursor < length) {
            const braceIndex = lowerBound(bracePositions, cursor);
            if (braceIndex < bracePositions.length) {
              const close = bracePositions[braceIndex];
              references.push([
                start,
                close + 1,
                text.slice(nameStart, cursor),
                true,
              ]);
              index = cursor;
              continue;
            }
          }
        }
      }
      const nameStart = index + 2;
      let cursor = nameStart;
      if (cursor < length && /[0-9]/.test(text[cursor])) {
        while (cursor < length && /[0-9]/.test(text[cursor])) {
          cursor += 1;
        }
        if (cursor < length) {
          const braceIndex = lowerBound(bracePositions, cursor);
          if (braceIndex < bracePositions.length) {
            const close = bracePositions[braceIndex];
            references.push([
              start,
              close + 1,
              text.slice(nameStart, cursor),
              false,
            ]);
            index = cursor;
            continue;
          }
        }
      }
      if (cursor < length && shellIdentifierStart(text[cursor])) {
        cursor += 1;
        while (cursor < length && shellIdentifierContinue(text[cursor])) {
          cursor += 1;
        }
        if (cursor < length) {
          const braceIndex = lowerBound(bracePositions, cursor);
          if (braceIndex < bracePositions.length) {
            const close = bracePositions[braceIndex];
            references.push([
              start,
              close + 1,
              text.slice(nameStart, cursor),
              false,
            ]);
            index = cursor;
            continue;
          }
        }
      }
      index = start + 1;
      continue;
    }
    let cursor = index + 1;
    if (cursor < length && /[0-9]/.test(text[cursor])) {
      cursor += 1;
      references.push([
        start,
        cursor,
        text.slice(index + 1, cursor),
        false,
      ]);
      index = cursor;
      continue;
    }
    if (cursor < length && shellIdentifierStart(text[cursor])) {
      cursor += 1;
      while (cursor < length && shellIdentifierContinue(text[cursor])) {
        cursor += 1;
      }
      references.push([
        start,
        cursor,
        text.slice(index + 1, cursor),
        false,
      ]);
      index = cursor;
      continue;
    }
    index = start + 1;
  }
  return references;
}

function redactShellVariableAssignments(text, depth = 0) {
  const assignments = shellAssignmentRecords(text, depth + 1);
  if (assignments === null) {
    return "[REDACTED]";
  }
  if (!assignments.length) {
    return text;
  }
  const names = [...new Set(assignments.map((item) => item.name))].sort();
  if (names.length > 128) {
    return "[REDACTED]";
  }
  const reserved = new Set();
  const textDigest = shellVariableTextDigest(text);
  const assignmentRanges = assignments
    .filter((assignment) => assignment.start >= 0)
    .map((assignment) => [assignment.start, assignment.end])
    .sort((left, right) => left[0] - right[0] || left[1] - right[1]);
  const assignmentStarts = assignmentRanges.map(([start]) => start);
  const nameSet = new Set(names);
  const referencesByName = new Map();
  const indirectReferenceNames = new Set();
  for (const [
    referenceStart,
    referenceEnd,
    sourceName,
    isIndirect,
  ] of shellVariableReferences(text)) {
    if (isIndirect) {
      indirectReferenceNames.add(sourceName);
    }
    if (nameSet.has(sourceName)) {
      if (!referencesByName.has(sourceName)) {
        referencesByName.set(sourceName, []);
      }
      referencesByName.get(sourceName).push([
        referenceStart,
        referenceEnd,
      ]);
    }
  }
  const foldedNameLookup = new Map();
  for (const name of names) {
    const folded = name.toLowerCase();
    if (!foldedNameLookup.has(folded)) {
      foldedNameLookup.set(folded, []);
    }
    foldedNameLookup.get(folded).push(name);
  }
  const envReferencesByName = new Map();
  for (const [referenceStart, referenceEnd, sourceName] of
    opensslEnvVariableReferences(text)) {
    for (const name of foldedNameLookup.get(sourceName.toLowerCase()) ?? []) {
      if (!envReferencesByName.has(name)) {
        envReferencesByName.set(name, []);
      }
      envReferencesByName.get(name).push([referenceStart, referenceEnd]);
    }
  }
  const referenceSentinels = [];
  const insideAssignment = (position) => {
    const index = upperBound(assignmentStarts, position) - 1;
    return index >= 0 && position < assignmentRanges[index][1];
  };
  const probeEdits = [];
  for (const name of names) {
    for (const [referenceStart, referenceEnd] of
      referencesByName.get(name) ?? []) {
      if (insideAssignment(referenceStart)) {
        continue;
      }
      if (referenceSentinels.length >= MAX_SHELL_VARIABLE_REFERENCES) {
        return "[REDACTED]";
      }
      const sentinel = probeShellVariableSentinel(
        text,
        textDigest,
        reserved,
        referenceSentinels.length,
      );
      if (sentinel === null) {
        return "[REDACTED]";
      }
      probeEdits.push([referenceStart, referenceEnd, `$${sentinel}`]);
      referenceSentinels.push([name, sentinel]);
    }
    for (const [referenceStart, referenceEnd] of
      envReferencesByName.get(name) ?? []) {
      if (insideAssignment(referenceStart)) {
        continue;
      }
      if (referenceSentinels.length >= MAX_SHELL_VARIABLE_REFERENCES) {
        return "[REDACTED]";
      }
      const sentinel = probeShellVariableSentinel(
        text,
        textDigest,
        reserved,
        referenceSentinels.length,
      );
      if (sentinel === null) {
        return "[REDACTED]";
      }
      probeEdits.push([referenceStart, referenceEnd, sentinel]);
      referenceSentinels.push([name, sentinel]);
    }
  }
  const transformed = applyTextEdits(text, probeEdits);
  if (transformed === null) {
    return "[REDACTED]";
  }
  const probed = redactCommandCredentialsCore(transformed, depth + 1);
  const sensitiveNames =
    probed === "[REDACTED]"
      ? new Set(names)
      : new Set(
          referenceSentinels
            .filter(([, sentinel]) => !probed.includes(sentinel))
            .map(([name]) => name),
        );
  const relatedVariables = new Map();
  const relate = (left, right) => {
    if (!relatedVariables.has(left)) {
      relatedVariables.set(left, new Set());
    }
    if (!relatedVariables.has(right)) {
      relatedVariables.set(right, new Set());
    }
    relatedVariables.get(left).add(right);
    relatedVariables.get(right).add(left);
  };
  for (const assignment of assignments) {
    const assignedValue =
      assignment.start >= 0
        ? text.slice(assignment.start, assignment.end)
        : "";
    const references = shellVariableReferences(assignedValue);
    if (SECRET_NAME_ONLY.test(assignment.name)) {
      sensitiveNames.add(assignment.name);
      for (const [, , sourceName] of references) {
        sensitiveNames.add(sourceName);
      }
      for (const [, , sourceName] of
        opensslEnvVariableReferences(assignedValue)) {
        sensitiveNames.add(sourceName);
      }
    }
    for (const [, , sourceName] of references) {
      relate(sourceName, assignment.name);
    }
    if (
      indirectReferenceNames.has(assignment.name) &&
      SHELL_IDENTIFIER.test(assignment.literalValue)
    ) {
      relate(assignment.literalValue, assignment.name);
    }
    if (assignment.namerefTarget !== null) {
      relate(assignment.namerefTarget, assignment.name);
    }
    for (const [, , sourceName] of
      opensslEnvVariableReferences(assignedValue)) {
      relate(sourceName, assignment.name);
    }
  }
  const pending = [...sensitiveNames];
  while (pending.length) {
    const variableName = pending.pop();
    for (const relatedName of relatedVariables.get(variableName) ?? []) {
      if (!sensitiveNames.has(relatedName)) {
        sensitiveNames.add(relatedName);
        pending.push(relatedName);
      }
    }
  }
  const editsByRange = new Map();
  for (const assignment of assignments) {
    if (!sensitiveNames.has(assignment.name)) {
      continue;
    }
    if (assignment.start < 0) {
      return "[REDACTED]";
    }
    editsByRange.set(
      `${assignment.start}:${assignment.end}`,
      [assignment.start, assignment.end, assignment.replacement],
    );
  }
  const redacted = applyTextEdits(text, [...editsByRange.values()]);
  return redacted === null ? "[REDACTED]" : redacted;
}

function redactOptionWordValues(
  segment,
  longOptions,
  shortOptions,
  shortValueOptions = new Set(),
  depth = 0,
  shortAttachedOnly = new Set(),
  caseSensitive = false,
) {
  const records = shellWordRecords(segment, depth);
  if (records === null) {
    return null;
  }
  const edits = [];
  const consumed = new Set();
  let index = 1;
  while (index < records.length) {
    if (consumed.has(index)) {
      index += 1;
      continue;
    }
    const { start, end, decoded } = records[index];
    const raw = segment.slice(start, end);
    const parsed = decodeShellWordWithPositions(raw);
    if (parsed === null) {
      return null;
    }
    const { starts, end: rawEnd } = parsed;
    const adjustedStart = (valueIndex) =>
      start + optionWordValueStart(raw, starts[valueIndex]);
    const lowered = decoded.toLowerCase();
    const shortWord = caseSensitive ? decoded : lowered;
    if (lowered === "--") {
      break;
    }
    if (lowered.startsWith("--") && decoded.length > 2) {
      const separator = lowered.indexOf("=");
      const option = separator < 0 ? lowered : lowered.slice(0, separator);
      if (longOptions.has(option)) {
        if (separator >= 0) {
          const valueIndex = separator + 1;
          if (valueIndex < decoded.length) {
            edits.push([adjustedStart(valueIndex), start + rawEnd, "[REDACTED]"]);
          }
        } else if (index + 1 < records.length) {
          edits.push([
            records[index + 1].start,
            records[index + 1].end,
            "[REDACTED]",
          ]);
          consumed.add(index + 1);
        }
      }
    } else if (decoded.startsWith("-") && decoded.length > 1) {
      let offset = 1;
      while (offset < decoded.length) {
        const option = shortWord[offset];
        if (shortOptions.has(option)) {
          if (offset + 1 < decoded.length) {
            let valueIndex = offset + 1;
            if (decoded[valueIndex] === "=") {
              valueIndex += 1;
            }
            if (valueIndex < decoded.length) {
              edits.push([
                adjustedStart(valueIndex),
                start + rawEnd,
                "[REDACTED]",
              ]);
            }
          } else if (
            !shortAttachedOnly.has(option) &&
            index + 1 < records.length
          ) {
            edits.push([
              records[index + 1].start,
              records[index + 1].end,
              "[REDACTED]",
            ]);
            consumed.add(index + 1);
          }
          break;
        }
        if (shortValueOptions.has(option)) {
          break;
        }
        offset += 1;
      }
    }
    index += 1;
  }
  return applyTextEdits(segment, edits);
}

function optionWordValueStart(raw, valueStart) {
  const quote = advanceShellQuoteContext(raw, 0, valueStart);
  if (quote && valueStart > 0 && raw[valueStart - 1] === quote) {
    if (
      quote === "'" &&
      valueStart > 1 &&
      raw[valueStart - 2] === "$"
    ) {
      return valueStart - 2;
    }
    return valueStart - 1;
  }
  return valueStart;
}

function redactionSpanForWordValue(raw, valueIndex) {
  const parsed = decodeShellWordWithPositions(raw);
  if (parsed === null || valueIndex <= 0 || valueIndex > parsed.decoded.length) {
    return [0, raw.length, "[REDACTED]"];
  }
  const { decoded, starts } = parsed;
  const equalsIndex = valueIndex - 1;
  if (decoded[equalsIndex] !== "=" || equalsIndex >= starts.length) {
    return [0, raw.length, "[REDACTED]"];
  }
  const rawEquals = starts[equalsIndex];
  if (rawEquals >= raw.length || raw[rawEquals] !== "=") {
    return [0, raw.length, "[REDACTED]"];
  }
  const valueStart = rawEquals + 1;
  const quote = advanceShellQuoteContext(raw, 0, valueStart);
  return [
    valueStart,
    raw.length,
    quote ? `[REDACTED]${quote}` : "[REDACTED]",
  ];
}

function wholeSegmentRedaction(segment) {
  const leading = (/^[ \t]*/.exec(segment) ?? [""])[0];
  const trailing = (/[ \t]*$/.exec(segment) ?? [""])[0];
  return `${leading}[REDACTED]${trailing}`;
}

const SHELL_INTERPRETERS = new Set([
  "sh",
  "bash",
  "zsh",
  "dash",
  "ksh",
  "mksh",
  "fish",
]);
const SHELL_FLAG_OPTIONS = new Set("abefhiklmnprstuvxBCEHPT".split(""));
const SHELL_ARGUMENT_OPTIONS = new Set(["-o", "+o", "-O", "+O"]);
const SHELL_LONG_FLAGS = new Set([
  "--debugger",
  "--dump-po-strings",
  "--dump-strings",
  "--help",
  "--login",
  "--noediting",
  "--noprofile",
  "--norc",
  "--posix",
  "--restricted",
  "--verbose",
  "--version",
]);
const SHELL_LONG_ARGUMENTS = new Set(["--init-file", "--rcfile"]);

function quoteShellWord(text) {
  if (/^[A-Za-z0-9_@%+=:,./-]+$/.test(text)) {
    return text;
  }
  return `'${text.replaceAll("'", `'"'"'`)}'`;
}

function redactShellCommandOperand(raw, depth = 0) {
  if (depth >= MAX_SHELL_DEPTH) {
    return null;
  }
  const decoded = decodeShellWord(raw);
  if (decoded === null) {
    return null;
  }
  return quoteShellWord(redactCommandCredentials(decoded, depth + 1));
}

function shellCommandOperandRange(commandText, depth = 0) {
  if (depth >= MAX_SHELL_DEPTH) {
    return [false, null];
  }
  const records = shellWordRecords(commandText, depth);
  if (records === null) {
    return [false, null];
  }
  let commandStringIndex = null;
  let index = 1;
  while (index < records.length) {
    const decoded = records[index].decoded;
    const lowered = decoded.toLowerCase();
    if (lowered === "--") {
      break;
    }
    if (lowered.startsWith("--")) {
      const separator = lowered.indexOf("=");
      const option = separator < 0 ? lowered : lowered.slice(0, separator);
      if (SHELL_LONG_ARGUMENTS.has(option)) {
        index += separator < 0 ? 2 : 1;
        continue;
      }
      if (SHELL_LONG_FLAGS.has(option) && separator < 0) {
        index += 1;
        continue;
      }
      return [false, null];
    }
    if (decoded.length > 1 && (decoded[0] === "-" || decoded[0] === "+")) {
      let offset = 1;
      let foundCommand = false;
      let skippedOptionArgument = false;
      while (offset < decoded.length) {
        const option = decoded[offset];
        if (option === "c" && decoded[0] === "-") {
          foundCommand = true;
          offset += 1;
          continue;
        }
        if (SHELL_ARGUMENT_OPTIONS.has(`-${option}`)) {
          index += offset + 1 < decoded.length ? 1 : 2;
          skippedOptionArgument = true;
          break;
        }
        if (!SHELL_FLAG_OPTIONS.has(option)) {
          return [false, null];
        }
        offset += 1;
      }
      if (skippedOptionArgument) {
        if (index >= records.length) {
          return [false, null];
        }
        continue;
      }
      if (foundCommand) {
        commandStringIndex = index + 1;
        break;
      }
      index += 1;
      continue;
    }
    break;
  }
  if (commandStringIndex === null) {
    return [true, null];
  }
  if (commandStringIndex >= records.length) {
    return [false, null];
  }
  return [
    true,
    [records[commandStringIndex].start, records[commandStringIndex].end],
  ];
}

function redactShellCommandString(commandText, depth = 0) {
  const [valid, operandRange] = shellCommandOperandRange(commandText, depth);
  if (!valid) {
    return null;
  }
  if (operandRange === null) {
    return commandText;
  }
  const [start, end] = operandRange;
  const rawOperand = commandText.slice(start, end);
  const decodedOperand = decodeShellWord(rawOperand);
  const redactedOperand = redactShellCommandOperand(rawOperand, depth + 1);
  if (redactedOperand === null) {
    return null;
  }
  const edits = [[start, end, redactedOperand]];
  const redactedDecoded = decodeShellWord(redactedOperand);
  if (
    decodedOperand !== null &&
    redactedDecoded !== null &&
    redactedDecoded !== decodedOperand &&
    POSITIONAL_PARAMETER_REFERENCE.test(decodedOperand)
  ) {
    const records = shellWordRecords(commandText, depth);
    if (records === null) {
      return null;
    }
    let operandSeen = false;
    for (const record of records) {
      if (record.start === start && record.end === end) {
        operandSeen = true;
        continue;
      }
      if (operandSeen) {
        edits.push([record.start, record.end, "[REDACTED]"]);
      }
    }
  }
  return applyTextEdits(commandText, edits);
}

function redactCurlSensitiveHeaders(segment, depth = 0) {
  const records = shellWordRecords(segment, depth);
  if (records === null) {
    return null;
  }
  const edits = [];
  for (let index = 0; index < records.length; index += 1) {
    const record = records[index];
    const decoded = record.decoded;
    if (decoded === "--") {
      break;
    }
    const lowered = decoded.toLowerCase();
    let headerDecoded = null;
    let headerOffset = 0;
    let rawStart = record.start;
    let rawEnd = record.end;
    if (lowered.startsWith("--")) {
      const option = lowered.split("=", 1)[0];
      if (option !== "--header" && option !== "--proxy-header") {
        continue;
      }
      if (decoded.includes("=")) {
        const equalsIndex = decoded.indexOf("=");
        headerDecoded = decoded.slice(equalsIndex + 1);
        headerOffset = equalsIndex + 1;
      } else if (index + 1 < records.length) {
        rawStart = records[index + 1].start;
        rawEnd = records[index + 1].end;
        headerDecoded = records[index + 1].decoded;
      } else {
        continue;
      }
    } else if (decoded.startsWith("-") && decoded.length > 1) {
      let offset = 1;
      let found = false;
      while (offset < decoded.length) {
        const option = decoded[offset];
        if (option === "H") {
          if (offset + 1 < decoded.length) {
            let valueOffset = offset + 1;
            if (decoded.startsWith("=", valueOffset)) {
              valueOffset += 1;
            }
            headerDecoded = decoded.slice(valueOffset);
            headerOffset = valueOffset;
          } else if (index + 1 < records.length) {
            rawStart = records[index + 1].start;
            rawEnd = records[index + 1].end;
            headerDecoded = records[index + 1].decoded;
          }
          found = true;
          break;
        }
        if (
          CURL_SHORT_CREDENTIAL_OPTIONS.has(option) ||
          CURL_SHORT_VALUE_OPTIONS.has(option)
        ) {
          break;
        }
        offset += 1;
      }
      if (!found) {
        continue;
      }
    } else {
      continue;
    }
    if (!headerDecoded) {
      continue;
    }
    const match = SENSITIVE_HEADER_NAME.exec(headerDecoded);
    if (match === null) {
      continue;
    }
    const colonIndex = match[0].lastIndexOf(":");
    const rawWord = segment.slice(rawStart, rawEnd);
    const parsed = decodeShellWordWithPositions(rawWord);
    if (parsed === null) {
      return null;
    }
    const decodedIndex = headerOffset + colonIndex;
    if (decodedIndex >= parsed.starts.length) {
      return null;
    }
    const valueIndex = decodedIndex + 1;
    if (valueIndex >= parsed.starts.length) {
      continue;
    }
    const valueRawStart = rawStart + parsed.starts[valueIndex];
    const lastRawIndex = parsed.starts[parsed.starts.length - 1];
    let valueRawEnd = rawStart + lastRawIndex + 1;
    if (
      lastRawIndex + 1 < rawWord.length &&
      rawWord[lastRawIndex] === "\\"
    ) {
      valueRawEnd += 1;
    }
    if (
      valueRawStart < 0 ||
      valueRawEnd > segment.length ||
      valueRawEnd <= valueRawStart
    ) {
      return null;
    }
    edits.push([valueRawStart, valueRawEnd, "[REDACTED]"]);
  }
  if (!edits.length) {
    return segment;
  }
  return applyTextEdits(segment, edits);
}

function redactAwsConfigureSet(commandText, depth = 0) {
  let records = shellWordRecords(commandText, depth);
  if (records === null) {
    return null;
  }
  let words = records.map((record) => record.decoded);
  if (
    words.some((word) => word.toLowerCase() === "ssm") &&
    words.some((word) => word.toLowerCase() === "put-parameter")
  ) {
    const redacted = redactOptionWordValues(
      commandText,
      new Set(["--value"]),
      new Set(),
      new Set(),
      depth + 1,
    );
    if (redacted === null) {
      return null;
    }
    commandText = redacted;
    records = shellWordRecords(commandText, depth);
    if (records === null) {
      return null;
    }
    words = records.map((record) => record.decoded);
  }
  let setIndex = -1;
  for (let index = 1; index < words.length - 1; index += 1) {
    if (
      words[index].toLowerCase() === "configure" &&
      words[index + 1].toLowerCase() === "set"
    ) {
      setIndex = index;
      break;
    }
  }
  if (setIndex < 0) {
    return commandText;
  }
  const keyIndex = setIndex + 2;
  if (keyIndex >= records.length) {
    return commandText;
  }
  const key = words[keyIndex];
  if (key.includes("=")) {
    const [name] = key.split("=", 1);
    if (
      !AWS_CONFIGURE_SET_SECRET_KEYS.has(name.toLowerCase()) &&
      !SECRET_NAME_ONLY.test(name)
    ) {
      return commandText;
    }
    const record = records[keyIndex];
    const raw = commandText.slice(record.start, record.end);
    const [spanStart, spanEnd, replacement] = redactionSpanForWordValue(
      raw,
      name.length + 1,
    );
    return applyTextEdits(commandText, [
      [record.start + spanStart, record.start + spanEnd, replacement],
    ]);
  }
  if (
    !AWS_CONFIGURE_SET_SECRET_KEYS.has(key.toLowerCase()) &&
    !SECRET_NAME_ONLY.test(key)
  ) {
    return commandText;
  }
  if (keyIndex + 1 >= records.length) {
    return commandText;
  }
  return applyTextEdits(commandText, [
    [
      records[keyIndex + 1].start,
      records[keyIndex + 1].end,
      "[REDACTED]",
    ],
  ]);
}

function redactAliasDefinitions(commandText, depth = 0) {
  const records = shellWordRecords(commandText, depth);
  if (records === null) {
    return null;
  }
  const edits = [];
  for (const { start, end, decoded } of records.slice(1)) {
    const equalsIndex = decoded.indexOf("=");
    if (equalsIndex <= 0 || equalsIndex === decoded.length - 1) {
      continue;
    }
    const name = decoded.slice(0, equalsIndex);
    const body = decoded.slice(equalsIndex + 1);
    const redactedBody = redactCommandCredentials(body, depth + 1);
    if (redactedBody === body) {
      continue;
    }
    edits.push([start, end, `${name}=${quoteShellWord(redactedBody)}`]);
  }
  return applyTextEdits(commandText, edits);
}

function redactAzureCommand(commandText, depth = 0) {
  const records = shellWordRecords(commandText, depth);
  if (records === null) {
    return null;
  }
  const words = records.map((record) => record.decoded.toLowerCase());
  let redacted = redactOptionWordValues(
    commandText,
    new Set(["--password", "--connection-string"]),
    new Set(["p"]),
    new Set(),
    depth + 1,
  );
  if (redacted === null) {
    return null;
  }
  if (
    words.includes("keyvault") &&
    words.includes("secret") &&
    words.includes("set")
  ) {
    redacted = redactOptionWordValues(
      redacted,
      new Set(["--value"]),
      new Set(),
      new Set(),
      depth + 1,
    );
  }
  return redacted;
}

function redactSshpassCommand(commandText, depth = 0) {
  const records = shellWordRecords(commandText, depth);
  if (records === null) {
    return null;
  }
  const edits = [];
  const consumed = new Set();
  let index = 1;
  while (index < records.length) {
    if (consumed.has(index)) {
      index += 1;
      continue;
    }
    const { start, end, decoded } = records[index];
    if (decoded === "--") {
      index += 1;
      break;
    }
    if (decoded === "-" || !decoded.startsWith("-")) {
      break;
    }
    if (decoded.startsWith("--")) {
      return null;
    }
    const raw = commandText.slice(start, end);
    const parsed = decodeShellWordWithPositions(raw);
    if (parsed === null) {
      return null;
    }
    let offset = 1;
    while (offset < decoded.length) {
      const option = decoded[offset];
      if (option === "p" || option === "f" || option === "d") {
        if (offset + 1 < decoded.length) {
          let valueIndex = offset + 1;
          if (decoded[valueIndex] === "=") {
            valueIndex += 1;
          }
          if (valueIndex >= decoded.length) {
            return null;
          }
          if (option === "p") {
            const valueStart = optionWordValueStart(
              raw,
              parsed.starts[valueIndex],
            );
            edits.push([
              start + valueStart,
              start + parsed.end,
              "[REDACTED]",
            ]);
          }
        } else {
          if (index + 1 >= records.length) {
            return null;
          }
          if (option === "p") {
            edits.push([
              records[index + 1].start,
              records[index + 1].end,
              "[REDACTED]",
            ]);
          }
          consumed.add(index + 1);
        }
        offset = decoded.length;
        break;
      }
      if ("ePvVh".includes(option)) {
        offset += 1;
        continue;
      }
      return null;
    }
    index += 1;
  }
  if (index < records.length) {
    const childStart = records[index].start;
    const childRedacted = redactCommandCredentials(
      commandText.slice(childStart),
      depth + 1,
    );
    edits.push([childStart, commandText.length, childRedacted]);
  }
  if (!edits.length) {
    return commandText;
  }
  return applyTextEdits(commandText, edits);
}

function redactDecodedSensitiveOptions(segment, depth = 0) {
  const records = shellWordRecords(segment, depth);
  if (records === null) {
    return null;
  }
  const edits = [];
  const consumed = new Set();
  for (let index = 0; index < records.length; index += 1) {
    if (consumed.has(index)) {
      continue;
    }
    const { start, end, decoded } = records[index];
    if (decoded === "--" || !decoded.startsWith("--") || decoded.length <= 2) {
      continue;
    }
    const option = decoded.slice(2).split("=", 1)[0];
    if (!SECRET_NAME_ONLY.test(option)) {
      continue;
    }
    if (decoded.includes("=")) {
      const valueIndex = decoded.indexOf("=") + 1;
      const raw = segment.slice(start, end);
      const [spanStart, spanEnd, replacement] = redactionSpanForWordValue(
        raw,
        valueIndex,
      );
      edits.push([start + spanStart, start + spanEnd, replacement]);
    } else if (index + 1 < records.length) {
      edits.push([
        records[index + 1].start,
        records[index + 1].end,
        "[REDACTED]",
      ]);
      consumed.add(index + 1);
    }
  }
  if (!edits.length) {
    return segment;
  }
  return applyTextEdits(segment, edits);
}

function redactDecodedSensitiveAssignments(segment, depth = 0) {
  const records = shellWordRecords(segment, depth);
  if (records === null) {
    return null;
  }
  const edits = [];
  for (const { start, end, decoded } of records) {
    const parts = shellAssignmentParts(decoded);
    if (parts === null) {
      continue;
    }
    const [name, value, valueIndex] = parts;
    if (
      !value ||
      !/^[A-Za-z_][A-Za-z0-9_]*$/.test(name) ||
      !SECRET_NAME_ONLY.test(name)
    ) {
      continue;
    }
    const raw = segment.slice(start, end);
    const [spanStart, spanEnd, replacement] = redactionSpanForWordValue(
      raw,
      valueIndex,
    );
    edits.push([start + spanStart, start + spanEnd, replacement]);
  }
  if (!edits.length) {
    return segment;
  }
  return applyTextEdits(segment, edits);
}

function redactDecodedSuffix(segment, start, end, decodedIndex) {
  const raw = segment.slice(start, end);
  const parsed = decodeShellWordWithPositions(raw);
  if (parsed === null) {
    return null;
  }
  const { decoded, starts } = parsed;
  if (
    decodedIndex <= 0 ||
    decodedIndex >= decoded.length ||
    !starts.length
  ) {
    return null;
  }
  const rawStart = starts[decodedIndex];
  let rawEnd = starts[starts.length - 1] + 1;
  if (
    rawEnd < raw.length &&
    starts[starts.length - 1] < raw.length &&
    raw[starts[starts.length - 1]] === "\\"
  ) {
    rawEnd += 1;
  }
  if (rawStart < 0 || rawEnd > raw.length || rawEnd <= rawStart) {
    return null;
  }
  return [start + rawStart, start + rawEnd, "[REDACTED]"];
}

function redactOpensslPasswordOptions(commandText, depth = 0) {
  const records = shellWordRecords(commandText, depth);
  if (records === null) {
    return null;
  }
  const options = ["-passout", "-passin", "-pass", "-k", "-K"];
  const edits = [];
  const consumed = new Set();
  for (let index = 1; index < records.length; index += 1) {
    if (consumed.has(index)) {
      continue;
    }
    const { start, end, decoded } = records[index];
    if (decoded === "--") {
      break;
    }
    for (const option of options) {
      if (decoded === option) {
        if (index + 1 < records.length) {
          edits.push([
            records[index + 1].start,
            records[index + 1].end,
            "[REDACTED]",
          ]);
          consumed.add(index + 1);
        }
        break;
      }
      if (decoded.startsWith(`${option}=`)) {
        const edit = redactDecodedSuffix(
          commandText,
          start,
          end,
          option.length + 1,
        );
        if (edit === null) {
          return null;
        }
        edits.push(edit);
        break;
      }
    }
  }
  return applyTextEdits(commandText, edits);
}

function redactCommandSegment(segment, depth = 0) {
  if (depth >= MAX_SHELL_DEPTH) {
    return wholeSegmentRedaction(segment);
  }
  const assignmentRedacted = redactDecodedSensitiveAssignments(
    segment,
    depth + 1,
  );
  if (assignmentRedacted === null) {
    return wholeSegmentRedaction(segment);
  }
  segment = assignmentRedacted;
  const token = commandToken(segment, depth);
  if (token === null) {
    return wholeSegmentRedaction(segment);
  }
  const { command, start: commandStart } = token;
  const prefix = segment.slice(0, commandStart);
  const commandText = segment.slice(commandStart);
  if (!command) {
    return segment;
  }
  const genericRedacted = redactDecodedSensitiveOptions(commandText, depth);
  if (genericRedacted === null) {
    return wholeSegmentRedaction(segment);
  }
  if (SHELL_INTERPRETERS.has(command)) {
    const redacted = redactShellCommandString(genericRedacted, depth + 1);
    return redacted === null
      ? wholeSegmentRedaction(segment)
      : prefix + redacted;
  }
  if (command === "curl") {
    let redacted = redactOptionWordValues(
      genericRedacted,
      CURL_LONG_CREDENTIAL_OPTIONS,
      CURL_SHORT_CREDENTIAL_OPTIONS,
      CURL_SHORT_VALUE_OPTIONS,
      depth + 1,
    );
    if (redacted === null) {
      return wholeSegmentRedaction(segment);
    }
    redacted = redactCurlSensitiveHeaders(redacted, depth + 1);
    if (redacted === null) {
      return wholeSegmentRedaction(segment);
    }
    redacted = redactOptionValues(
      redacted,
      CURL_CREDENTIAL_OPTION,
      depth + 1,
    );
    return prefix + redacted;
  }
  if (command === "wget") {
    let redacted = redactOptionWordValues(
      genericRedacted,
      WGET_LONG_CREDENTIAL_OPTIONS,
      new Set(),
      new Set(),
      depth + 1,
    );
    if (redacted === null) {
      return wholeSegmentRedaction(segment);
    }
    redacted = redactOptionValues(
      redacted,
      WGET_CREDENTIAL_OPTION,
      depth + 1,
    );
    return prefix + redacted;
  }
  if (command === "mongo" || command === "mongosh") {
    const redacted = redactOptionWordValues(
      genericRedacted,
      new Set(["--password"]),
      new Set(["p"]),
      new Set(),
      depth + 1,
    );
    return redacted === null
      ? wholeSegmentRedaction(segment)
      : prefix + redacted;
  }
  if (command === "oc") {
    const ocRecords = shellWordRecords(genericRedacted, depth + 1);
    if (ocRecords === null) {
      return wholeSegmentRedaction(segment);
    }
    if (
      ocRecords.some(
        (record) => record.decoded.toLowerCase() === "login",
      )
    ) {
      const redacted = redactOptionWordValues(
        genericRedacted,
        new Set(["--password"]),
        new Set(["p"]),
        new Set(),
        depth + 1,
      );
      return redacted === null
        ? wholeSegmentRedaction(segment)
        : prefix + redacted;
    }
    return prefix + genericRedacted;
  }
  if (command === "cqlsh") {
    const redacted = redactOptionWordValues(
      genericRedacted,
      new Set(["--password"]),
      new Set(["p"]),
      new Set(),
      depth + 1,
    );
    return redacted === null
      ? wholeSegmentRedaction(segment)
      : prefix + redacted;
  }
  if (["7z", "7za", "7zz", "rar"].includes(command)) {
    const redacted = redactOptionWordValues(
      genericRedacted,
      new Set(),
      new Set(["p"]),
      new Set(),
      depth + 1,
      new Set(),
      true,
    );
    return redacted === null
      ? wholeSegmentRedaction(segment)
      : prefix + redacted;
  }
  if (command === "docker" || command === "podman") {
    const loginRecords = shellWordRecords(genericRedacted, depth + 1);
    if (loginRecords === null) {
      return wholeSegmentRedaction(segment);
    }
    if (loginRecords.some((record) => record.decoded.toLowerCase() === "login")) {
      let redacted = redactOptionWordValues(
        genericRedacted,
        new Set(["--password"]),
        new Set(["p"]),
        new Set(),
        depth + 1,
      );
      if (redacted === null) {
        return wholeSegmentRedaction(segment);
      }
      redacted = redactOptionValues(
        redacted,
        DOCKER_PASSWORD_OPTION,
        depth + 1,
      );
      return prefix + redacted;
    }
    return prefix + genericRedacted;
  }
  if (command === "gh") {
    const ghRecords = shellWordRecords(genericRedacted, depth + 1);
    if (ghRecords === null) {
      return wholeSegmentRedaction(segment);
    }
    const ghWords = ghRecords.map((record) =>
      record.decoded.toLowerCase(),
    );
    if (ghWords.includes("secret") && ghWords.includes("set")) {
      const redacted = redactOptionWordValues(
        genericRedacted,
        new Set(["--body"]),
        new Set(["b"]),
        GH_SECRET_SHORT_VALUE_OPTIONS,
        depth + 1,
      );
      return redacted === null
        ? wholeSegmentRedaction(segment)
        : prefix + redacted;
    }
    return prefix + genericRedacted;
  }
  if (command === "dotnet") {
    const dotnetRecords = shellWordRecords(genericRedacted, depth + 1);
    if (dotnetRecords === null) {
      return wholeSegmentRedaction(segment);
    }
    const dotnetWords = dotnetRecords.map((record) =>
      record.decoded.toLowerCase(),
    );
    if (
      dotnetWords.includes("user-secrets") &&
      dotnetWords.includes("set")
    ) {
      return prefix + wholeSegmentRedaction(commandText);
    }
    return prefix + genericRedacted;
  }
  if (command === "npm") {
    return (
      prefix +
      redactOptionValues(
        genericRedacted,
        NPM_AUTH_TOKEN_OPTION,
        depth + 1,
      )
    );
  }
  if (command === "aws") {
    const redacted = redactAwsConfigureSet(genericRedacted, depth + 1);
    return redacted === null
      ? wholeSegmentRedaction(segment)
      : prefix + redacted;
  }
  if (command === "redis-cli") {
    const redacted = redactOptionWordValues(
      genericRedacted,
      new Set(["--pass"]),
      new Set(["a"]),
      new Set(),
      depth + 1,
    );
    return redacted === null
      ? wholeSegmentRedaction(segment)
      : prefix + redacted;
  }
  if (command === "sshpass") {
    const redacted = redactSshpassCommand(genericRedacted, depth + 1);
    return redacted === null
      ? wholeSegmentRedaction(segment)
      : prefix + redacted;
  }
  if (command.startsWith("mysql") || command.startsWith("mariadb")) {
    const redacted = redactOptionWordValues(
      genericRedacted,
      new Set(),
      new Set(["p"]),
      new Set(),
      depth + 1,
      new Set(["p"]),
    );
    return redacted === null
      ? wholeSegmentRedaction(segment)
      : prefix + redacted;
  }
  if (command === "openssl") {
    const redacted = redactOpensslPasswordOptions(
      genericRedacted,
      depth + 1,
    );
    return redacted === null
      ? wholeSegmentRedaction(segment)
      : prefix + redacted;
  }
  const pythonModule = PYTHON_COMMAND_NAME.test(command)
    ? pythonModuleName(commandText, depth + 1)
    : null;
  if (command === "alias") {
    const redacted = redactAliasDefinitions(genericRedacted, depth + 1);
    return redacted === null
      ? wholeSegmentRedaction(segment)
      : prefix + redacted;
  }
  if (command === "twine" || pythonModule === "twine") {
    const redacted = redactOptionWordValues(
      genericRedacted,
      new Set(["--password", "--connection-string"]),
      new Set(["p"]),
      new Set(),
      depth + 1,
    );
    return redacted === null
      ? wholeSegmentRedaction(segment)
      : prefix + redacted;
  }
  if (command === "az" || pythonModule === "az") {
    const redacted = redactAzureCommand(genericRedacted, depth + 1);
    return redacted === null
      ? wholeSegmentRedaction(segment)
      : prefix + redacted;
  }
  return prefix + genericRedacted;
}

const GH_SECRET_SHORT_VALUE_OPTIONS = new Set([
  "b",
  "f",
  "e",
  "o",
  "r",
  "a",
  "R",
]);
const GH_SECRET_LONG_VALUE_OPTIONS = new Set([
  "--body",
  "--env-file",
  "--org",
  "--repo",
  "--app",
  "--repos",
]);

function isStdinAlias(value) {
  return (
    ["-", "/dev/stdin", "/dev/fd/0", "/proc/self/fd/0"].includes(value) ||
    /^\/proc\/[0-9]+\/fd\/0$/.test(value)
  );
}

function valueMayResolveToStdin(value) {
  return (
    isStdinAlias(value) ||
    value.startsWith("<(") ||
    value.startsWith(">(") ||
    value.includes("$") ||
    value.includes("`")
  );
}

function ghSecretSetUsesStdin(records) {
  let foundBodyOrEnvFile = false;
  let index = 1;
  while (index < records.length) {
    const decoded = records[index].decoded;
    const lowered = decoded.toLowerCase();
    if (lowered === "--") {
      break;
    }
    if (lowered.startsWith("--")) {
      const separator = decoded.indexOf("=");
      const option = (
        separator < 0 ? decoded : decoded.slice(0, separator)
      ).toLowerCase();
      if (option === "--body" || option === "--env-file") {
        foundBodyOrEnvFile = true;
        if (separator >= 0) {
          const value = decoded.slice(separator + 1);
          if (!value || valueMayResolveToStdin(value)) {
            return true;
          }
          index += 1;
          continue;
        }
        if (index + 1 >= records.length) {
          return true;
        }
        const value = records[index + 1].decoded;
        if (!value || valueMayResolveToStdin(value)) {
          return true;
        }
        index += 2;
        continue;
      }
      if (separator < 0 && GH_SECRET_LONG_VALUE_OPTIONS.has(option)) {
        index += 2;
        continue;
      }
      index += 1;
      continue;
    }
    if (decoded.startsWith("-") && decoded.length > 1) {
      let offset = 1;
      while (offset < decoded.length) {
        const option = decoded[offset];
        if (GH_SECRET_SHORT_VALUE_OPTIONS.has(option)) {
          let value = decoded.slice(offset + 1);
          if (value.startsWith("=")) {
            value = value.slice(1);
          }
          if (option === "b" || option === "f") {
            foundBodyOrEnvFile = true;
            if (!value) {
              if (index + 1 >= records.length) {
                return true;
              }
              value = records[index + 1].decoded;
              index += 1;
            }
            if (!value || valueMayResolveToStdin(value)) {
              return true;
            }
          } else if (!value && index + 1 < records.length) {
            index += 1;
          }
          break;
        }
        offset += 1;
      }
    }
    index += 1;
  }
  return !foundBodyOrEnvFile;
}

function usesPasswordStdin(segment, command = null, depth = 0) {
  if (depth >= MAX_SHELL_DEPTH) {
    return true;
  }
  const token = commandToken(segment, depth);
  if (token === null) {
    return true;
  }
  const { command: resolvedCommand, start: commandStart } = token;
  if (command !== null && command !== resolvedCommand) {
    return false;
  }
  command = resolvedCommand;
  const commandText = segment.slice(commandStart);
  if (SHELL_INTERPRETERS.has(command)) {
    const [valid, operandRange] = shellCommandOperandRange(commandText, depth);
    if (!valid || operandRange === null) {
      return true;
    }
    const [start, end] = operandRange;
    const decoded = decodeShellWord(commandText.slice(start, end));
    if (decoded === null) {
      return true;
    }
    for (const [innerStart, innerEnd] of commandSegments(decoded, depth + 1)) {
      if (
        usesPasswordStdin(
          decoded.slice(innerStart, innerEnd),
          null,
          depth + 1,
        )
      ) {
        return true;
      }
    }
    return false;
  }
  const records = shellWordRecords(commandText, depth);
  if (records === null) {
    return true;
  }
  const words = records.map((record) => record.decoded.toLowerCase());
  if (command === "docker" || command === "podman") {
    if (!words.includes("login")) {
      return false;
    }
    return words.some((word) => {
      if (word === "--password-stdin") {
        return true;
      }
      if (word.startsWith("--password-stdin=")) {
        return ["true", "1", "yes", "on", "t"].includes(
          word.split("=")[1],
        );
      }
      return false;
    });
  }
  if (command === "gh") {
    if (words.includes("auth") && words.includes("login")) {
      return words.some(
        (word) =>
          word === "--with-token" ||
          (word.startsWith("--with-token=") &&
            ["true", "1", "yes", "on", "t"].includes(
              word.split("=")[1],
            )),
      );
    }
    if (words.includes("secret") && words.includes("set")) {
      return ghSecretSetUsesStdin(records);
    }
    return false;
  }
  if (command === "chpasswd") {
    return true;
  }
  if (command === "passwd") {
    return words.some(
      (word) =>
        word === "--stdin" ||
        (word.startsWith("--stdin=") &&
          ["true", "1", "yes", "on", "t"].includes(word.split("=")[1])),
    );
  }
  return false;
}

function commandSegments(text, depth = 0) {
  if (depth >= MAX_SHELL_DEPTH) {
    return [];
  }
  const segments = [];
  let start = 0;
  let index = 0;
  const separators = ";&|\r\n";
  const grouping = "{}()";
  const delimiters = " \t\r\n;&|()";
  let wordBoundary = true;
  while (index < text.length) {
    const character = text[index];
    if (character === "\\") {
      if (index + 1 >= text.length) {
        break;
      }
      index += 2;
      wordBoundary = false;
      continue;
    }
    if (character === "$" && text.startsWith("$'", index)) {
      const [nextIndex, complete] = consumeQuotedShell(
        text,
        index + 1,
        "'",
        true,
        depth + 1,
      );
      if (!complete) {
        break;
      }
      index = nextIndex;
      wordBoundary = false;
      continue;
    }
    if (character === "$" && text.startsWith("$(", index)) {
      const [nextIndex, complete] = consumeCommandSubstitution(
        text,
        index,
        depth + 1,
      );
      if (!complete) {
        break;
      }
      index = nextIndex;
      wordBoundary = false;
      continue;
    }
    if (character === "'" || character === '"') {
      const [nextIndex, complete] = consumeQuotedShell(
        text,
        index,
        character,
        false,
        depth + 1,
      );
      if (!complete) {
        break;
      }
      index = nextIndex;
      wordBoundary = false;
      continue;
    }
    if (character === "`") {
      break;
    }
    if (text.startsWith("<(", index) || text.startsWith(">(", index)) {
      const [nextIndex, complete] = consumeCommandSubstitution(
        text,
        index,
        depth + 1,
      );
      if (!complete) {
        break;
      }
      index = nextIndex;
      wordBoundary = false;
      continue;
    }
    if (character === "#" && wordBoundary) {
      if (index > start && text.slice(start, index).trim()) {
        segments.push([start, index]);
      }
      const newline = text.indexOf("\n", index);
      if (newline < 0) {
        break;
      }
      index = newline + 1;
      start = index;
      wordBoundary = true;
      continue;
    }
    const isRedirectionAmpersand =
      character === "&" &&
      ((index > 0 && "<>".includes(text[index - 1])) ||
        (index + 1 < text.length && text[index + 1] === ">"));
    let isGrouping = false;
    if (grouping.includes(character)) {
      if ("{}".includes(character)) {
        const previousIsDelimiter =
          index === 0 || delimiters.includes(text[index - 1]);
        const nextIsDelimiter =
          index + 1 === text.length || delimiters.includes(text[index + 1]);
        isGrouping =
          !(index > 0 && text[index - 1] === "$") &&
          previousIsDelimiter &&
          nextIsDelimiter;
      } else {
        isGrouping =
          !(character === "(" && index > 0 && text[index - 1] === "$");
      }
    }
    if (
      (separators.includes(character) && !isRedirectionAmpersand) ||
      isGrouping
    ) {
      if (index > start && text.slice(start, index).trim()) {
        segments.push([start, index]);
      }
      index += 1;
      start = index;
      wordBoundary = true;
      continue;
    }
    wordBoundary = delimiters.includes(character) || "<>".includes(character);
    index += 1;
  }
  if (start < text.length) {
    segments.push([start, text.length]);
  }
  return segments;
}

function shellGroupRecords(text, depth = 0) {
  if (depth >= MAX_SHELL_DEPTH) {
    return [];
  }
  const groups = [];
  const stack = [];
  const delimiters = " \t\r\n;&|()";
  let index = 0;
  let wordBoundary = true;
  while (index < text.length) {
    const character = text[index];
    if (character === "\\") {
      if (index + 1 >= text.length) {
        break;
      }
      index += 2;
      wordBoundary = false;
      continue;
    }
    if (character === "$" && text.startsWith("$'", index)) {
      const [nextIndex, complete] = consumeQuotedShell(
        text,
        index + 1,
        "'",
        true,
        depth + 1,
      );
      if (!complete) {
        break;
      }
      index = nextIndex;
      wordBoundary = false;
      continue;
    }
    if (character === "$" && text.startsWith("$(", index)) {
      const [nextIndex, complete] = consumeCommandSubstitution(
        text,
        index,
        depth + 1,
      );
      if (!complete) {
        break;
      }
      index = nextIndex;
      wordBoundary = false;
      continue;
    }
    if (character === "'" || character === '"') {
      const [nextIndex, complete] = consumeQuotedShell(
        text,
        index,
        character,
        false,
        depth + 1,
      );
      if (!complete) {
        break;
      }
      index = nextIndex;
      wordBoundary = false;
      continue;
    }
    if (character === "`") {
      break;
    }
    if (text.startsWith("<(", index) || text.startsWith(">(", index)) {
      const [nextIndex, complete] = consumeCommandSubstitution(
        text,
        index,
        depth + 1,
      );
      if (!complete) {
        break;
      }
      index = nextIndex;
      wordBoundary = false;
      continue;
    }
    if (character === "#" && wordBoundary) {
      const newline = text.indexOf("\n", index);
      if (newline < 0) {
        break;
      }
      index = newline + 1;
      wordBoundary = true;
      continue;
    }
    let isGroupOpen = false;
    if (character === "{") {
      const previousIsDelimiter =
        index === 0 || delimiters.includes(text[index - 1]);
      const nextIsDelimiter =
        index + 1 === text.length || delimiters.includes(text[index + 1]);
      isGroupOpen =
        previousIsDelimiter &&
        nextIsDelimiter &&
        !(index > 0 && text[index - 1] === "$");
    } else if (character === "(") {
      isGroupOpen =
        !(index > 0 && ["$", "<", ">"].includes(text[index - 1]));
    }
    if (isGroupOpen) {
      const parent = stack.length ? stack[stack.length - 1][1] : null;
      const groupId = groups.length;
      groups.push([index, null, parent]);
      stack.push([character, groupId]);
      wordBoundary = true;
      index += 1;
      continue;
    }
    if ((character === "}" || character === ")") && stack.length) {
      const expected = character === "}" ? "{" : "(";
      if (stack[stack.length - 1][0] === expected) {
        const [, groupId] = stack.pop();
        groups[groupId][1] = index;
      }
    }
    wordBoundary =
      delimiters.includes(character) || "<>{}".includes(character);
    index += 1;
  }
  for (const [, groupId] of stack) {
    groups[groupId][1] = text.length;
  }
  return groups;
}

function isCommentOnlySegment(segment) {
  const stripped = segment
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return stripped.length > 0 && stripped.every((line) => line.startsWith("#"));
}

function stripShellCommentLines(text) {
  return text.replace(/(^|[ \t;&|(){}])#[^\n]*/gm, "$1");
}

function isPipelineSeparator(gap) {
  const compact = stripShellCommentLines(gap).replace(/[\s{}()]+/g, "");
  if (compact === "|" || compact === "|&") {
    return true;
  }
  let prefix;
  if (compact.endsWith("|&")) {
    prefix = compact.slice(0, -2);
  } else if (compact.endsWith("|")) {
    prefix = compact.slice(0, -1);
  } else {
    return false;
  }
  return prefix.length > 0 && [...prefix].every((character) =>
    ";})".includes(character),
  );
}

function redactCommandSubstitutions(text, depth = 0) {
  if (depth >= MAX_SHELL_DEPTH) {
    return "[REDACTED]";
  }
  const pieces = [];
  let cursor = 0;
  let index = 0;
  let quote = "";
  while (index < text.length) {
    const character = text[index];
    if (quote === "'") {
      if (character === "'") {
        quote = "";
      }
      index += 1;
      continue;
    }
    if (quote === '"') {
      if (character === "\\") {
        if (index + 1 >= text.length) {
          return "[REDACTED]";
        }
        index += 2;
        continue;
      }
      if (character === '"') {
        quote = "";
        index += 1;
        continue;
      }
      if (character === "`") {
        return "[REDACTED]";
      }
    } else if (character === "'" || character === '"') {
      quote = character;
      index += 1;
      continue;
    } else if (character === "\\") {
      if (index + 1 >= text.length) {
        return "[REDACTED]";
      }
      index += 2;
      continue;
    } else if (character === "`") {
      return "[REDACTED]";
    }

    const startsSubstitution =
      (character === "$" && text.startsWith("$(", index)) ||
      ((character === "<" || character === ">") &&
        text.startsWith(`${character}(`, index));
    if (!startsSubstitution) {
      index += 1;
      continue;
    }
    const [end, complete] = consumeCommandSubstitution(
      text,
      index,
      depth + 1,
    );
    if (!complete) {
      return "[REDACTED]";
    }
    const inner = text.slice(index + 2, end - 1);
    pieces.push(text.slice(cursor, index));
    pieces.push(text.slice(index, index + 2));
    pieces.push(redactCommandCredentials(inner, depth + 1));
    pieces.push(")");
    cursor = end;
    index = end;
  }
  if (cursor === 0) {
    return text;
  }
  pieces.push(text.slice(cursor));
  return pieces.join("");
}

function redactDecodedUrlCredentialsSegments(text, depth = 0) {
  if (!text.includes("://") || !text.includes("@")) {
    return text;
  }
  const pieces = [];
  let cursor = 0;
  let changed = false;
  for (const [segmentStart, segmentEnd] of commandSegments(text, depth + 1)) {
    const segment = text.slice(segmentStart, segmentEnd);
    const records = shellWordRecords(segment, depth + 1);
    if (records === null) {
      return "[REDACTED]";
    }
    const edits = [];
    for (const { start, end, decoded } of records) {
      const redacted = decoded.replace(URI_USERINFO, "$1[REDACTED]@");
      if (redacted === decoded) {
        continue;
      }
      edits.push([start, end, quoteShellWord(redacted)]);
    }
    if (!edits.length) {
      continue;
    }
    const redactedSegment = applyTextEdits(segment, edits);
    if (redactedSegment === null) {
      return "[REDACTED]";
    }
    pieces.push(text.slice(cursor, segmentStart), redactedSegment);
    cursor = segmentEnd;
    changed = true;
  }
  if (!changed) {
    return text;
  }
  pieces.push(text.slice(cursor));
  return pieces.join("");
}

function redactCommandCredentialsCore(text, depth = 0) {
  if (depth >= MAX_SHELL_DEPTH) {
    return "[REDACTED]";
  }
  text = text.replace(URI_USERINFO, "$1[REDACTED]@");
  text = redactCommandSubstitutions(text, depth + 1);
  if (text === "[REDACTED]") {
    return text;
  }
  text = redactDecodedUrlCredentialsSegments(text, depth + 1);
  if (text === "[REDACTED]") {
    return text;
  }
  const segments = commandSegments(text, depth + 1);
  const groups = shellGroupRecords(text, depth + 1);
  const segmentGroups = [];
  const groupMembers = new Map();
  const activeGroups = [];
  let groupIndex = 0;
  let membershipCount = 0;
  for (let segmentIndex = 0; segmentIndex < segments.length; segmentIndex += 1) {
    const [start, end] = segments[segmentIndex];
    while (
      activeGroups.length &&
      groups[activeGroups[activeGroups.length - 1]][1] <= start
    ) {
      activeGroups.pop();
    }
    while (
      groupIndex < groups.length &&
      groups[groupIndex][0] < start
    ) {
      activeGroups.push(groupIndex);
      groupIndex += 1;
    }
    while (
      activeGroups.length &&
      groups[activeGroups[activeGroups.length - 1]][1] <= start
    ) {
      activeGroups.pop();
    }
    const ancestry = activeGroups.filter((groupId) =>
      start < groups[groupId][1] && end <= groups[groupId][1],
    );
    membershipCount += ancestry.length;
    if (membershipCount > 20000) {
      return "[REDACTED]";
    }
    segmentGroups.push(ancestry);
    for (const groupId of ancestry) {
      if (!groupMembers.has(groupId)) {
        groupMembers.set(groupId, []);
      }
      groupMembers.get(groupId).push(segmentIndex);
    }
  }
  const wholeRedactions = new Set();
  const pending = [];
  let pendingCursor = 0;
  const expandedGroups = new Set();
  const addRedaction = (index) => {
    if (wholeRedactions.has(index)) {
      return;
    }
    wholeRedactions.add(index);
    pending.push(index);
  };
  for (let index = 0; index < segments.length; index += 1) {
    const [start, end] = segments[index];
    if (!usesPasswordStdin(text.slice(start, end), null, depth + 1)) {
      continue;
    }
    addRedaction(index);
  }
  while (pendingCursor < pending.length) {
    const index = pending[pendingCursor];
    pendingCursor += 1;
    for (const groupId of segmentGroups[index]) {
      if (expandedGroups.has(groupId)) {
        continue;
      }
      expandedGroups.add(groupId);
      for (const member of groupMembers.get(groupId) ?? []) {
        addRedaction(member);
      }
    }
    let previous = index - 1;
    if (
      previous >= 0 &&
      isPipelineSeparator(
        text.slice(segments[previous][1], segments[previous + 1][0]),
      )
    ) {
      addRedaction(previous);
    }
  }

  const pieces = [];
  let cursor = 0;
  let changed = false;
  for (let index = 0; index < segments.length; index += 1) {
    const [start, end] = segments[index];
    const segment = text.slice(start, end);
    let redacted;
    if (wholeRedactions.has(index)) {
      redacted = wholeSegmentRedaction(segment);
    } else {
      redacted = redactCommandSegment(segment, depth + 1);
    }
    if (redacted === segment) {
      continue;
    }
    pieces.push(text.slice(cursor, start), redacted);
    cursor = end;
    changed = true;
  }
  if (!changed) {
    return text;
  }
  pieces.push(text.slice(cursor));
  return pieces.join("");
}

function redactCommandCredentials(text, depth = 0) {
  if (depth >= MAX_SHELL_DEPTH) {
    return "[REDACTED]";
  }
  const redacted = redactShellVariableAssignments(text, depth);
  if (redacted === "[REDACTED]") {
    return redacted;
  }
  return redactCommandCredentialsCore(redacted, depth);
}

export function sanitizeEvidence(text, limit = 180) {
  let value = shellContinuationLines(text).join("\n");
  value = value.replace(CONTROL_CHARACTERS_PRESERVING_NEWLINES, " ");
  try {
    value = value.replace(URI_USERINFO, "$1[REDACTED]@");
    value = redactCommandCredentials(value);
    value = redactSecretArguments(value);
    for (const { pattern, replacement } of SECRET_PATTERNS) {
      value = value.replace(pattern, replacement);
    }
  } catch (error) {
    if (!(error instanceof RangeError)) {
      throw error;
    }
    value = "[REDACTED]";
  }
  value = value.replace(/\s+/g, " ").trim();
  if (value.length > limit) {
    value = `${value.slice(0, Math.max(0, limit - 3)).trimEnd()}...`;
  }
  return value || "[empty]";
}

export function licenseKind(text) {
  const lowered = String(text ?? "").toLowerCase();
  const compact = lowered.replace(/\s+/g, " ");
  const stripCharacters = " \t\r\n#*_`";
  const headerLines = lowered
    .slice(0, 2048)
    .split(/\r?\n/)
    .map((line) => {
      let start = 0;
      let end = line.length;
      while (start < end && stripCharacters.includes(line[start])) {
        start += 1;
      }
      while (end > start && stripCharacters.includes(line[end - 1])) {
        end -= 1;
      }
      return line.slice(start, end).replace(/\s+/g, " ").toLowerCase();
    })
    .filter(Boolean);
  const header = headerLines.join(" ");
  const titleSuffix =
    /^\s*(?:[-:,]\s*)?(?:(?:version|v)\.?\s*)?\d+(?:\.\d+)?(?:\b.*)?$/;

  function hasTitle(marker) {
    return headerLines.some((line) => {
      const candidate = line.startsWith("the ") ? line.slice(4) : line;
      if (!candidate.startsWith(marker)) {
        return false;
      }
      const remainder = candidate.slice(marker.length);
      return !remainder || titleSuffix.test(remainder);
    });
  }

  function versionedFamily(marker, family) {
    const escaped = marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const version = header.match(
      new RegExp(
        `${escaped}(?:\\s*[-:,]\\s*|\\s+)(?:(?:version|v)\\.?\\s*)?([0-9]+(?:\\.[0-9]+)?)`,
      ),
    );
    return version ? `${family}-${version[1]}` : family;
  }

  for (const [marker, family] of [
    ["gnu affero general public license", "AGPL"],
    ["gnu lesser general public license", "LGPL"],
  ]) {
    if (hasTitle(marker)) {
      return versionedFamily(marker, family);
    }
  }
  for (const [marker, family] of [
    ["eclipse public license", "EPL"],
    ["apache license", "Apache"],
    ["mozilla public license", "MPL"],
  ]) {
    if (hasTitle(marker)) {
      return versionedFamily(marker, family);
    }
  }
  if (hasTitle("gnu general public license")) {
    return "GPL";
  }

  if (hasTitle("boost software license")) {
    return versionedFamily("boost software license", "BSL");
  }
  if (
    compact.includes(
      "permission to use, copy, modify, and/or distribute this software",
    ) &&
    compact.includes(
      "provided that the above copyright notice and this permission notice",
    )
  ) {
    return "ISC";
  }
  if (compact.includes("permission is hereby granted, free of charge")) {
    return "MIT";
  }
  if (compact.includes("redistribution and use in source and binary forms")) {
    return "BSD";
  }
  if (
    compact.includes(
      "this is free and unencumbered software released into the public domain",
    )
  ) {
    return "Unlicense";
  }

  if (hasTitle("artistic license")) {
    return versionedFamily("artistic license", "Artistic");
  }
  if (
    /this software is provided ['"]?as[- ]is['"]?,? without any express or implied/.test(
      header,
    ) &&
    header.includes(
      "permission is granted to anyone to use this software for any purpose",
    )
  ) {
    return "Zlib";
  }
  return null;
}

function normalizeRelativeUrl(value, decode = true) {
  let decoded = value;
  if (decode) {
    try {
      decoded = decodeURIComponent(value);
    } catch {
      // Leave malformed URL encoding as entered.
    }
  }
  const parts = [];
  for (const part of decoded.replace(/^\/+/, "").split("/")) {
    if (!part || part === ".") {
      continue;
    }
    if (part === "..") {
      if (!parts.length) {
        return null;
      }
      parts.pop();
      continue;
    }
    parts.push(part);
  }
  return parts.join("/").toLowerCase();
}

function isProjectLicenseFile(path) {
  const clean = cleanPath(path);
  if (clean.includes("/")) {
    return false;
  }
  const name = lname(clean);
  const prefixMatch = /^(unlicense|license|licence|copying)/i.exec(name);
  if (!prefixMatch) {
    return false;
  }
  const suffix = name.slice(prefixMatch[1].length);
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

function isSupportPolicyPath(path) {
  const parts = cleanPath(path).toLowerCase().split("/");
  const name = parts[parts.length - 1] ?? "";
  if (!/^(?:security|support)(?:$|[-._])/i.test(name)) {
    return false;
  }
  if (
    /\.(?:c|cc|cpp|cs|go|java|js|jsx|kt|kts|php|py|rb|rs|swift|ts|tsx)$/i.test(
      name,
    )
  ) {
    return false;
  }
  if (parts.length === 1) {
    return true;
  }
  return new Set([
    ".github",
    ".well-known",
    "doc",
    "docs",
    "policies",
    "policy",
  ]).has(parts[0]);
}

function isContributingFile(path) {
  const parts = cleanPath(path).toLowerCase().split("/");
  if (!parts.length || !parts[parts.length - 1].startsWith("contributing")) {
    return false;
  }
  return (
    parts.length === 1 ||
    (parts.length === 2 && new Set([".github", "docs"]).has(parts[0]))
  );
}

function maskSourceRange(chars, start, end) {
  for (let index = start; index < end; index += 1) {
    if (chars[index] !== "\n" && chars[index] !== "\r") {
      chars[index] = " ";
    }
  }
}

function quotedSourceEnd(
  text,
  index,
  quote,
  escape = "\\",
  doubled = false,
  multiline = true,
) {
  let cursor = index + 1;
  while (cursor < text.length) {
    const character = text[cursor];
    if (escape !== null && character === escape) {
      if (cursor + 1 >= text.length) {
        return text.length;
      }
      cursor += 2;
      continue;
    }
    if (character === quote) {
      if (doubled && cursor + 1 < text.length && text[cursor + 1] === quote) {
        cursor += 2;
        continue;
      }
      return cursor + 1;
    }
    if ((character === "\n" || character === "\r") && !multiline) {
      return cursor;
    }
    cursor += 1;
  }
  return text.length;
}

function rustRawStringEnd(text, index) {
  let cursor = index;
  if (cursor < text.length && text[cursor] === "b") {
    cursor += 1;
  }
  if (cursor >= text.length || text[cursor] !== "r") {
    return null;
  }
  cursor += 1;
  let hashes = 0;
  while (cursor < text.length && text[cursor] === "#") {
    hashes += 1;
    cursor += 1;
  }
  if (cursor >= text.length || text[cursor] !== '"') {
    return null;
  }
  const closing = `"${"#".repeat(hashes)}`;
  const end = text.indexOf(closing, cursor + 1);
  return end < 0 ? text.length : end + closing.length;
}

function cppRawStringEnd(text, index) {
  if (!text.startsWith('R"', index)) {
    return null;
  }
  const delimiterStart = index + 2;
  const delimiterEnd = text.indexOf(
    "(",
    delimiterStart,
  );
  if (
    delimiterEnd < 0 ||
    delimiterEnd >= Math.min(text.length, delimiterStart + 17)
  ) {
    return null;
  }
  const delimiter = text.slice(delimiterStart, delimiterEnd);
  if (/[ \t\r\n\\()]/.test(delimiter)) {
    return null;
  }
  const closing = `)${delimiter}"`;
  const end = text.indexOf(closing, delimiterEnd + 1);
  return end < 0 ? text.length : end + closing.length;
}

function javascriptRegexLiteralEnd(text, index, budget = null) {
  let cursor = index + 1;
  let inCharacterClass = false;
  while (cursor < text.length) {
    if (budget !== null) {
      if (budget[0] <= 0) {
        return null;
      }
      budget[0] -= 1;
    }
    const character = text[cursor];
    if (character === "\n" || character === "\r") {
      return null;
    }
    if (character === "\\") {
      if (
        cursor + 1 >= text.length ||
        text[cursor + 1] === "\n" ||
        text[cursor + 1] === "\r"
      ) {
        return null;
      }
      cursor += 2;
      continue;
    }
    if (character === "[") {
      inCharacterClass = true;
      cursor += 1;
      continue;
    }
    if (character === "]" && inCharacterClass) {
      inCharacterClass = false;
      cursor += 1;
      continue;
    }
    if (character === "/" && !inCharacterClass) {
      cursor += 1;
      while (cursor < text.length && /[A-Za-z]/.test(text[cursor])) {
        cursor += 1;
      }
      return cursor;
    }
    cursor += 1;
  }
  return null;
}

function heredocDelimiterWord(text, index, shell) {
  let cursor = index;
  if (cursor >= text.length || text[cursor] === "\r" || text[cursor] === "\n") {
    return null;
  }
  if (shell && text[cursor] === "\\") {
    cursor += 1;
    if (cursor >= text.length) {
      return null;
    }
  }
  const character = text[cursor];
  if (character === "'" || character === '"') {
    const quote = character;
    cursor += 1;
    const pieces = [];
    while (cursor < text.length) {
      const current = text[cursor];
      if (current === "\r" || current === "\n") {
        return null;
      }
      if (current === "\\" && quote === '"') {
        if (
          cursor + 1 >= text.length ||
          text[cursor + 1] === "\r" ||
          text[cursor + 1] === "\n"
        ) {
          return null;
        }
        pieces.push(text[cursor + 1]);
        cursor += 2;
        continue;
      }
      if (current === quote) {
        const delimiter = pieces.join("");
        return delimiter ? [cursor + 1, delimiter] : null;
      }
      pieces.push(current);
      cursor += 1;
    }
    return null;
  }
  if (
    character !== "_" &&
    !/[A-Z]/.test(character) &&
    !(shell && /[a-z]/.test(character))
  ) {
    return null;
  }
  cursor += 1;
  while (
    cursor < text.length &&
    (text[cursor] === "_" || /[A-Za-z0-9]/.test(text[cursor]))
  ) {
    cursor += 1;
  }
  return [cursor, text.slice(index, cursor)];
}

function heredocOpener(text, index, style) {
  let cursor;
  if (style === "php") {
    if (!text.startsWith("<<<", index)) {
      return null;
    }
    cursor = index + 3;
    while (cursor < text.length && " \t".includes(text[cursor])) {
      cursor += 1;
    }
    const parsed = heredocDelimiterWord(text, cursor, false);
    return parsed ? [parsed[0], parsed[1], "indent"] : null;
  }
  if (!text.startsWith("<<", index) || text.startsWith("<<<", index)) {
    return null;
  }
  cursor = index + 2;
  let mode = "exact";
  if (style === "shell") {
    if (text[cursor] === "-") {
      mode = "tabs";
      cursor += 1;
    }
    while (cursor < text.length && " \t".includes(text[cursor])) {
      cursor += 1;
    }
    const parsed = heredocDelimiterWord(text, cursor, true);
    return parsed ? [parsed[0], parsed[1], mode] : null;
  }
  if (text[cursor] === "-" || text[cursor] === "~") {
    mode = "indent";
    cursor += 1;
  }
  if (
    cursor < text.length &&
    text[cursor] !== "'" &&
    text[cursor] !== '"' &&
    text[cursor] !== "_" &&
    !/[A-Z]/.test(text[cursor])
  ) {
    return null;
  }
  const parsed = heredocDelimiterWord(text, cursor, false);
  return parsed ? [parsed[0], parsed[1], mode] : null;
}

function heredocBodyEnd(content, start, delimiter, mode, php = false) {
  let cursor = start;
  const length = content.length;
  while (cursor <= length) {
    const lineEnd = content.indexOf("\n", cursor);
    const nextCursor = lineEnd < 0 ? length : lineEnd + 1;
    let raw = content.slice(cursor, lineEnd < 0 ? length : lineEnd);
    if (raw.endsWith("\r")) {
      raw = raw.slice(0, -1);
    }
    let matches;
    if (php) {
      const candidate = raw.replace(/^[ \t]+/, "");
      matches =
        candidate.startsWith(delimiter) &&
        (candidate.length === delimiter.length ||
          !/[A-Za-z0-9_]/.test(candidate[delimiter.length]));
    } else if (mode === "indent") {
      matches = raw.replace(/^[ \t]+/, "") === delimiter;
    } else if (mode === "tabs") {
      matches = raw.replace(/^\t+/, "") === delimiter;
    } else {
      matches = raw === delimiter;
    }
    if (matches) {
      return [cursor, nextCursor, true];
    }
    if (lineEnd < 0) {
      break;
    }
    cursor = nextCursor;
  }
  return [length, length, false];
}

function maskShellHeredocBodies(text) {
  if (!text.includes("<<")) {
    return text;
  }
  const chars = text.split("");
  const pending = [];
  let cursor = 0;
  let quote = "";
  while (cursor < text.length) {
    const character = text[cursor];
    if (quote) {
      if (character === "\\" && quote === '"') {
        cursor += 2;
        continue;
      }
      if (character === quote) {
        quote = "";
      }
      cursor += 1;
      continue;
    }
    if (character === "'" || character === '"') {
      quote = character;
      cursor += 1;
      continue;
    }
    if (
      character === "#" &&
      (cursor === 0 || /\s/.test(text[cursor - 1]))
    ) {
      const newline = text.indexOf("\n", cursor);
      if (newline < 0) {
        break;
      }
      cursor = newline;
      continue;
    }
    if (character === "<") {
      const opener = heredocOpener(text, cursor, "shell");
      if (opener !== null) {
        pending.push([opener[1], opener[2]]);
        cursor = opener[0];
        continue;
      }
    }
    if (character === "\n" && pending.length) {
      let bodyCursor = cursor + 1;
      for (const [delimiter, mode] of pending) {
        const [bodyEnd, nextCursor, closed] = heredocBodyEnd(
          text,
          bodyCursor,
          delimiter,
          mode,
        );
        if (bodyEnd > bodyCursor) {
          maskSourceRange(chars, bodyCursor, bodyEnd);
        }
        bodyCursor = nextCursor;
        if (!closed) {
          break;
        }
      }
      pending.length = 0;
      cursor = bodyCursor;
      continue;
    }
    cursor += 1;
  }
  return chars.join("");
}

function pythonSourceWithoutCommentsAndStrings(text) {
  let cursor = 0;
  const pieces = [];
  while (cursor < text.length) {
    if (text.startsWith('"""', cursor) || text.startsWith("'''", cursor)) {
      const quote = text.slice(cursor, cursor + 3);
      let search = cursor + 3;
      let closing = -1;
      while (search < text.length) {
        const found = text.indexOf(quote, search);
        if (found < 0) {
          break;
        }
        let slashCount = 0;
        let back = found - 1;
        while (back >= cursor && text[back] === "\\") {
          slashCount += 1;
          back -= 1;
        }
        if (slashCount % 2 === 0) {
          closing = found;
          break;
        }
        search = found + 1;
      }
      const end = closing < 0 ? text.length : closing + 3;
      pieces.push(text.slice(cursor, cursor + 3));
      pieces.push(text.slice(cursor + 3, end).replace(/[^\r\n]/g, " "));
      cursor = end;
      continue;
    }
    if (text[cursor] === "'" || text[cursor] === '"') {
      const end = quotedSourceEnd(
        text,
        cursor,
        text[cursor],
        "\\",
        false,
        false,
      );
      let masked = text.slice(cursor, end);
      if (end > cursor + 1) {
        masked = `${masked[0]}${masked.slice(1, -1).replace(/[^\r\n]/g, " ")}${masked.endsWith(text[cursor]) ? text[cursor] : ""}`;
      }
      pieces.push(masked);
      cursor = end;
      continue;
    }
    if (text[cursor] === "#") {
      const newline = text.indexOf("\n", cursor + 1);
      const end = newline < 0 ? text.length : newline;
      pieces.push(text.slice(cursor, end).replace(/[^\r\n]/g, " "));
      cursor = end;
      continue;
    }
    pieces.push(text[cursor]);
    cursor += 1;
  }
  return pieces.join("");
}

function sourceWithoutCommentsAndStrings(path, content, phpDocBlocks = null) {
  const text = String(content);
  const extensionPivot = path.lastIndexOf(".");
  const extension = (
    extensionPivot >= 0 ? path.slice(extensionPivot) : ""
  ).toLowerCase();
  if (extension === ".py") {
    return pythonSourceWithoutCommentsAndStrings(text);
  }
  const shellSource = extension === ".bats" || extension === ".sh";
  const rubySource = extension === ".rb";
  const powershellSource = extension === ".ps1";
  const phpSource = extension === ".php";
  const rustSource = extension === ".rs";
  const nestedBlockComments =
    rustSource ||
    extension === ".kt" ||
    extension === ".kts" ||
    extension === ".swift";
  const cppSource =
    extension === ".c" || extension === ".cc" || extension === ".cpp";
  const csharpSource = extension === ".cs";
  const goSource = extension === ".go";
  const javascriptSource = new Set([
    ".cjs",
    ".js",
    ".jsx",
    ".mjs",
    ".ts",
    ".tsx",
  ]).has(extension);
  const lineComments = shellSource || rubySource || powershellSource
    ? ["#"]
    : phpSource
      ? ["//", "#"]
      : ["//"];
  const blockComments = powershellSource
    ? [["<#", "#>"]]
    : phpSource || (!shellSource && !rubySource)
      ? [["/*", "*/"]]
      : [];
  const tripleQuoted =
    extension === ".java" ||
    extension === ".kt" ||
    extension === ".kts" ||
    extension === ".swift" ||
    csharpSource;
  const backtickSource = javascriptSource || goSource || phpSource;
  const pieces = [];
  const length = text.length;
  const javascriptRegexBudget = [Math.max(1024, length * 4)];
  let regexAllowed = true;
  let pendingControlParen = false;
  const parenRegexStack = [];
  const braceRegexStack = [];
  let pendingBlockStatement = false;
  let pendingDeclarationBlock = false;
  let statementStart = true;
  let declarationContext = true;
  const pendingHeredocs = [];
  const rubyBlockCommentClose =
    /^=end(?:[ \t].*)?(?:\r?\n|$)/gm;
  const controlParenKeywords = new Set([
    "catch",
    "for",
    "if",
    "switch",
    "while",
    "with",
  ]);
  const javascriptRegexPrefixKeywords = new Set([
    "await",
    "case",
    "delete",
    "in",
    "instanceof",
    "new",
    "of",
    "return",
    "throw",
    "typeof",
    "void",
    "yield",
  ]);
  const rustCharacterLiteral =
    /'(?:\\(?:x[0-9A-Fa-f]{2}|u\{[0-9A-Fa-f_]+\}|.)|[^'\\\r\n])'/y;
  let cursor = 0;
  while (cursor < length) {
    if (pendingHeredocs.length && text[cursor] === "\n") {
      pieces.push("\n");
      cursor += 1;
      for (const [delimiter, mode, isPhp] of pendingHeredocs) {
        const [bodyEnd, nextCursor, closed] = heredocBodyEnd(
          text,
          cursor,
          delimiter,
          mode,
          isPhp,
        );
        if (bodyEnd > cursor) {
          pieces.push(
            text.slice(cursor, bodyEnd).replace(/[^\r\n]/g, " "),
          );
        }
        if (closed) {
          pieces.push(text.slice(bodyEnd, nextCursor));
        }
        cursor = nextCursor;
        if (!closed) {
          return pieces.join("");
        }
      }
      pendingHeredocs.length = 0;
      continue;
    }
    if (
      (shellSource || rubySource || phpSource) &&
      text[cursor] === "<"
    ) {
      const style = shellSource ? "shell" : rubySource ? "ruby" : "php";
      const opener = heredocOpener(text, cursor, style);
      if (opener !== null) {
        pendingHeredocs.push([opener[1], opener[2], phpSource]);
        pieces.push(text.slice(cursor, opener[0]));
        cursor = opener[0];
        continue;
      }
    }
    if (
      rubySource &&
      (cursor === 0 || text[cursor - 1] === "\n") &&
      text.startsWith("=begin", cursor) &&
      (cursor + 6 === length || /\s/.test(text[cursor + 6]))
    ) {
      rubyBlockCommentClose.lastIndex = cursor + 6;
      const closing = rubyBlockCommentClose.exec(text);
      const end = closing
        ? closing.index + closing[0].length
        : length;
      pieces.push(text.slice(cursor, end).replace(/[^\r\n]/g, " "));
      cursor = end;
      continue;
    }
    const lineComment = lineComments.find((marker) =>
      text.startsWith(marker, cursor),
    );
    if (lineComment !== undefined) {
      const newline = text.indexOf("\n", cursor + lineComment.length);
      const end = newline < 0 ? length : newline;
      pieces.push(text.slice(cursor, end).replace(/[^\r\n]/g, " "));
      cursor = end;
      continue;
    }
    const blockComment = blockComments.find(([opening]) =>
      text.startsWith(opening, cursor),
    );
    if (blockComment !== undefined) {
      const commentStart = cursor;
      const [opening, closing] = blockComment;
      let end;
      if (nestedBlockComments) {
        let depth = 1;
        end = cursor + opening.length;
        while (end < length && depth) {
          if (text.startsWith(opening, end)) {
            depth += 1;
            end += opening.length;
          } else if (text.startsWith(closing, end)) {
            depth -= 1;
            end += closing.length;
          } else {
            end += 1;
          }
        }
      } else {
        const found = text.indexOf(closing, cursor + opening.length);
        end = found < 0 ? length : found + closing.length;
      }
      if (
        phpSource &&
        text.startsWith("/**", commentStart) &&
        phpDocBlocks !== null
      ) {
        phpDocBlocks.push([commentStart, end]);
      }
      pieces.push(text.slice(cursor, end).replace(/[^\r\n]/g, " "));
      cursor = end;
      continue;
    }
    if (
      javascriptSource &&
      text[cursor] === "/" &&
      regexAllowed
    ) {
      const regexEnd = javascriptRegexLiteralEnd(
        text,
        cursor,
        javascriptRegexBudget,
      );
      if (regexEnd !== null) {
        pieces.push(text.slice(cursor, regexEnd).replace(/[^\r\n]/g, " "));
        cursor = regexEnd;
        regexAllowed = false;
        pendingControlParen = false;
        pendingBlockStatement = false;
        statementStart = false;
        declarationContext = false;
        continue;
      }
    }
    if (
      rustSource &&
      (cursor === 0 || !/[A-Za-z0-9]/.test(text[cursor - 1])) &&
      text[cursor - 1] !== "_"
    ) {
      const rawEnd = rustRawStringEnd(text, cursor);
      if (rawEnd !== null) {
        pieces.push(text.slice(cursor, rawEnd).replace(/[^\r\n]/g, " "));
        cursor = rawEnd;
        continue;
      }
    }
    if (
      cppSource &&
      (cursor === 0 || !/[A-Za-z0-9]/.test(text[cursor - 1])) &&
      text[cursor - 1] !== "_"
    ) {
      const rawEnd = cppRawStringEnd(text, cursor);
      if (rawEnd !== null) {
        pieces.push(text.slice(cursor, rawEnd).replace(/[^\r\n]/g, " "));
        cursor = rawEnd;
        continue;
      }
    }
    if (
      csharpSource &&
      (text.startsWith('@"', cursor) ||
        text.startsWith('$@"', cursor) ||
        text.startsWith('@$"', cursor))
    ) {
      const quote = text.indexOf('"', cursor);
      const end = quotedSourceEnd(text, quote, '"', null, true, true);
      pieces.push(text.slice(cursor, end).replace(/[^\r\n]/g, " "));
      cursor = end;
      continue;
    }
    if (tripleQuoted && text.startsWith('"""', cursor)) {
      const found = text.indexOf('"""', cursor + 3);
      const end = found < 0 ? length : found + 3;
      pieces.push(text.slice(cursor, end).replace(/[^\r\n]/g, " "));
      cursor = end;
      continue;
    }
    if (backtickSource && text[cursor] === "`") {
      const end = quotedSourceEnd(
        text,
        cursor,
        "`",
        javascriptSource ? "\\" : null,
        false,
        true,
      );
      pieces.push(text.slice(cursor, end).replace(/[^\r\n]/g, " "));
      cursor = end;
      if (javascriptSource) {
        regexAllowed = false;
        pendingControlParen = false;
        pendingBlockStatement = false;
        statementStart = false;
        declarationContext = false;
      }
      continue;
    }
    if (
      powershellSource &&
      (text.startsWith("@'", cursor) || text.startsWith('@"', cursor))
    ) {
      const closing = text.indexOf(`${text[cursor + 1]}@`, cursor + 2);
      const end = closing < 0 ? length : closing + 2;
      pieces.push(text.slice(cursor, end).replace(/[^\r\n]/g, " "));
      cursor = end;
      continue;
    }
    if (text[cursor] === "'" || text[cursor] === '"') {
      const quote = text[cursor];
      let end;
      if (shellSource && quote === "'") {
        const closing = text.indexOf("'", cursor + 1);
        end = closing < 0 ? length : closing + 1;
      } else if (rustSource && quote === "'") {
        rustCharacterLiteral.lastIndex = cursor;
        const character = rustCharacterLiteral.exec(text);
        if (character === null) {
          pieces.push(quote);
          cursor += 1;
          continue;
        }
        end = character.index + character[0].length;
      } else {
        end = quotedSourceEnd(
          text,
          cursor,
          quote,
          powershellSource
            ? "`"
            : shellSource && quote === "'"
              ? null
              : "\\",
          powershellSource,
          shellSource ||
            rubySource ||
            powershellSource ||
            phpSource,
        );
      }
      pieces.push(text.slice(cursor, end).replace(/[^\r\n]/g, " "));
      cursor = end;
      if (javascriptSource) {
        regexAllowed = false;
        pendingControlParen = false;
        pendingBlockStatement = false;
        statementStart = false;
        declarationContext = false;
      }
      continue;
    }
    if (javascriptSource && /[A-Za-z]/.test(text[cursor])) {
      let end = cursor + 1;
      while (end < length && /[A-Za-z0-9]/.test(text[end])) {
        end += 1;
      }
      const token = text.slice(cursor, end);
      pieces.push(token);
      cursor = end;
      const folded = token.toLowerCase();
      const declarationPosition = declarationContext;
      statementStart = false;
      pendingBlockStatement = false;
      regexAllowed = javascriptRegexPrefixKeywords.has(folded);
      if (controlParenKeywords.has(folded)) {
        pendingControlParen = true;
        declarationContext = false;
      } else if (["else", "do", "finally", "try"].includes(folded)) {
        regexAllowed = true;
        statementStart = true;
        pendingBlockStatement = true;
        declarationContext = true;
      } else if (
        declarationPosition &&
        ["async", "default", "export"].includes(folded)
      ) {
        declarationContext = true;
      } else if (
        declarationPosition &&
        ["class", "function"].includes(folded)
      ) {
        pendingDeclarationBlock = true;
        declarationContext = false;
      } else if (folded === "await" && pendingControlParen) {
        regexAllowed = true;
        declarationContext = false;
      } else {
        pendingControlParen = false;
        declarationContext = false;
      }
      continue;
    }
    if (
      javascriptSource &&
      (text[cursor] === "_" ||
        text[cursor] === "$" ||
        text.charCodeAt(cursor) > 127)
    ) {
      let end = cursor + 1;
      while (
        end < length &&
        (/[A-Za-z0-9]/.test(text[end]) ||
          text[end] === "_" ||
          text[end] === "$" ||
          text.charCodeAt(end) > 127)
      ) {
        end += 1;
      }
      pieces.push(text.slice(cursor, end));
      cursor = end;
      regexAllowed = false;
      pendingControlParen = false;
      pendingBlockStatement = false;
      statementStart = false;
      declarationContext = false;
      continue;
    }
    if (
      javascriptSource &&
      (/[0-9]/.test(text[cursor]) ||
        (text[cursor] === "." &&
          cursor + 1 < length &&
          /[0-9]/.test(text[cursor + 1])))
    ) {
      let end = cursor + 1;
      while (
        end < length &&
        (/[A-Za-z0-9]/.test(text[end]) ||
          text[end] === "." ||
          text[end] === "_")
      ) {
        end += 1;
      }
      pieces.push(text.slice(cursor, end));
      cursor = end;
      regexAllowed = false;
      pendingControlParen = false;
      pendingBlockStatement = false;
      statementStart = false;
      declarationContext = false;
      continue;
    }
    if (javascriptSource) {
      const character = text[cursor];
      if (character === "(") {
        parenRegexStack.push(pendingControlParen);
        pendingControlParen = false;
        pendingBlockStatement = false;
        statementStart = false;
        declarationContext = false;
        regexAllowed = true;
      } else if (character === ")") {
        const closesControlParen = parenRegexStack.length
          ? parenRegexStack.pop()
          : false;
        regexAllowed = closesControlParen;
        statementStart = closesControlParen;
        declarationContext = closesControlParen;
        if (pendingDeclarationBlock && !parenRegexStack.length) {
          pendingBlockStatement = true;
          pendingDeclarationBlock = false;
        } else {
          pendingBlockStatement = closesControlParen;
        }
        pendingControlParen = false;
      } else if (character === "[") {
        regexAllowed = true;
        pendingControlParen = false;
        pendingBlockStatement = false;
        statementStart = false;
        declarationContext = false;
      } else if (character === "{") {
        const isBlock =
          pendingBlockStatement ||
          pendingControlParen ||
          (pendingDeclarationBlock && !parenRegexStack.length) ||
          statementStart;
        braceRegexStack.push(isBlock);
        regexAllowed = true;
        pendingControlParen = false;
        pendingBlockStatement = false;
        if (pendingDeclarationBlock && !parenRegexStack.length) {
          pendingDeclarationBlock = false;
        }
        statementStart = isBlock;
        declarationContext = isBlock;
      } else if (character === "]") {
        regexAllowed = false;
        pendingControlParen = false;
        pendingBlockStatement = false;
        statementStart = false;
        declarationContext = false;
      } else if (character === "}") {
        const isBlock = braceRegexStack.length
          ? braceRegexStack.pop()
          : false;
        regexAllowed = isBlock;
        pendingControlParen = false;
        pendingBlockStatement = false;
        statementStart = isBlock;
        declarationContext = isBlock;
      } else if (" \t\r\n".includes(character)) {
        // Whitespace does not decide whether the next slash is a regex.
      } else if (character === ".") {
        regexAllowed = false;
        pendingControlParen = false;
        pendingBlockStatement = false;
        statementStart = false;
        declarationContext = false;
      } else if (character === ";") {
        regexAllowed = true;
        pendingControlParen = false;
        pendingBlockStatement = false;
        statementStart = true;
        declarationContext = true;
      } else if (
        (character === "+" || character === "-") &&
        text.startsWith(character.repeat(2), cursor)
      ) {
        pieces.push(character.repeat(2));
        cursor += 2;
        regexAllowed = false;
        pendingControlParen = false;
        pendingBlockStatement = false;
        statementStart = false;
        declarationContext = false;
        continue;
      } else {
        regexAllowed = true;
        pendingControlParen = false;
        pendingBlockStatement = false;
        statementStart = false;
        declarationContext = false;
      }
    }
    pieces.push(text[cursor]);
    cursor += 1;
  }
  return pieces.join("");
}

const JAVASCRIPT_TEST_STRUCTURE =
  /(?<![.\w$])\b(?:describe|it|test)[ \t]*\(/g;
const JAVASCRIPT_TEST_ASSERTION =
  /(?<![.\w$])\b(?:assert[A-Za-z0-9_]*|expect)[ \t]*\(/gi;
const GO_TEST_CONTENT =
  /^[ \t]*func[ \t]+Test(?:Main[ \t]*\([ \t]*[A-Za-z_][A-Za-z0-9_]*[ \t]+\*testing\.M[ \t]*\)|(?:[A-Z0-9_][A-Za-z0-9_]*)?[ \t]*\([ \t]*(?:[A-Za-z_][A-Za-z0-9_]*[ \t]+)?\*testing\.T[ \t]*\))/m;
const POWERSHELL_TEST_CONTENT =
  /(?:^|[;{}\r\n])[ \t]*((?:Describe|Context|It)\b)(?=[ \t]*\{)/gim;

function powershellHasPesterTests(visibleCode) {
  const pattern = new RegExp(POWERSHELL_TEST_CONTENT.source, "gim");
  const matches = [];
  let match;
  while ((match = pattern.exec(visibleCode)) !== null) {
    matches.push(match.index + match[0].indexOf(match[1]));
    if (!pattern.global) {
      break;
    }
  }
  if (!matches.length) {
    return false;
  }
  const stack = [];
  let matchIndex = 0;
  for (let index = 0; index < visibleCode.length; index += 1) {
    if (matchIndex < matches.length && index === matches[matchIndex]) {
      if (!stack.some(Boolean)) {
        return true;
      }
      matchIndex += 1;
    }
    const character = visibleCode[index];
    if (character === "{") {
      const prefix = visibleCode.slice(Math.max(0, index - 256), index);
      stack.push(/\bfunction\b[^{};]*$/i.test(prefix));
    } else if (character === "}" && stack.length) {
      stack.pop();
    }
  }
  return false;
}

function javascriptHasRunnerCall(visibleCode) {
  const pattern = new RegExp(JAVASCRIPT_TEST_STRUCTURE.source, "g");
  let match;
  while ((match = pattern.exec(visibleCode)) !== null) {
    const prefix = visibleCode.slice(
      Math.max(0, match.index - 16),
      match.index,
    );
    if (/\bfunction[ \t]*$/i.test(prefix)) {
      continue;
    }
    const opening = match.index + match[0].length - 1;
    let depth = 1;
    let cursor = opening + 1;
    while (cursor < visibleCode.length && depth) {
      const character = visibleCode[cursor];
      if (character === "(") {
        depth += 1;
      } else if (character === ")") {
        depth -= 1;
      }
      cursor += 1;
    }
    if (depth) {
      return true;
    }
    const tail = visibleCode.slice(cursor).replace(/^[ \t\r\n]+/, "");
    if (tail.startsWith("{")) {
      continue;
    }
    if (/^:[ \t]*[^\r\n;{]+(?:\{|;)/.test(tail)) {
      continue;
    }
    return true;
  }
  return false;
}

function javascriptHasTestContent(visibleCode) {
  if (javascriptHasRunnerCall(visibleCode)) {
    return true;
  }
  const pattern = new RegExp(JAVASCRIPT_TEST_ASSERTION.source, "gi");
  const candidates = [];
  let match;
  while ((match = pattern.exec(visibleCode)) !== null) {
    candidates.push(match.index);
  }
  if (!candidates.length) {
    return false;
  }
  let braceDepth = 0;
  let parenDepth = 0;
  let bracketDepth = 0;
  let arrowDepths = [];
  let arrowWaiting = [];
  let candidateIndex = 0;
  let index = 0;
  const sameDepth = (left, right) =>
    left[0] === right[0] &&
    left[1] === right[1] &&
    left[2] === right[2];
  while (index < visibleCode.length && candidateIndex < candidates.length) {
    if (index === candidates[candidateIndex]) {
      if (
        braceDepth === 0 &&
        !arrowDepths.length &&
        !/\bfunction[ \t]*$/.test(
          visibleCode.slice(Math.max(0, index - 32), index),
        )
      ) {
        return true;
      }
      candidateIndex += 1;
    }
    const character = visibleCode[index];
    if (character === "'" || character === '"' || character === "`") {
      const quote = character;
      index += 1;
      while (index < visibleCode.length) {
        if (visibleCode[index] === "\\") {
          index += 2;
          continue;
        }
        if (visibleCode[index] === quote) {
          index += 1;
          break;
        }
        index += 1;
      }
      continue;
    }
    if (character === "=" && visibleCode.startsWith("=>", index)) {
      const depths = [braceDepth, parenDepth, bracketDepth];
      let lookahead = index + 2;
      while (
        lookahead < visibleCode.length &&
        /\s/.test(visibleCode[lookahead])
      ) {
        lookahead += 1;
      }
      if (lookahead < visibleCode.length && visibleCode[lookahead] === "{") {
        arrowWaiting.push(depths);
      } else {
        arrowDepths.push(depths);
      }
      index += 2;
      continue;
    }
    if (character === "{") {
      const depths = [braceDepth, parenDepth, bracketDepth];
      if (
        arrowWaiting.length &&
        sameDepth(arrowWaiting[arrowWaiting.length - 1], depths)
      ) {
        arrowWaiting.pop();
      }
      braceDepth += 1;
      while (
        arrowDepths.length &&
        arrowDepths[arrowDepths.length - 1][0] < braceDepth
      ) {
        arrowDepths.pop();
      }
    } else if (character === "}") {
      braceDepth = Math.max(0, braceDepth - 1);
      while (
        arrowDepths.length &&
        arrowDepths[arrowDepths.length - 1][0] > braceDepth
      ) {
        arrowDepths.pop();
      }
      while (
        arrowWaiting.length &&
        arrowWaiting[arrowWaiting.length - 1][0] > braceDepth
      ) {
        arrowWaiting.pop();
      }
    } else if (character === "(") {
      parenDepth += 1;
    } else if (character === ")") {
      parenDepth = Math.max(0, parenDepth - 1);
      while (
        arrowDepths.length &&
        arrowDepths[arrowDepths.length - 1][1] > parenDepth
      ) {
        arrowDepths.pop();
      }
    } else if (character === "[") {
      bracketDepth += 1;
    } else if (character === "]") {
      bracketDepth = Math.max(0, bracketDepth - 1);
      while (
        arrowDepths.length &&
        arrowDepths[arrowDepths.length - 1][2] > bracketDepth
      ) {
        arrowDepths.pop();
      }
    } else if (character === ";") {
      const current = [braceDepth, parenDepth, bracketDepth];
      while (
        arrowDepths.length &&
        sameDepth(arrowDepths[arrowDepths.length - 1], current)
      ) {
        arrowDepths.pop();
      }
    }
    index += 1;
  }
  return false;
}

function pythonHasTestContent(content) {
  const visible = pythonSourceWithoutCommentsAndStrings(String(content));
  const lines = visible.split(/\r?\n/);
  const testcaseAliases = new Set();
  const unittestModules = new Set();
  for (const line of lines) {
    if (/^\S/.test(line)) {
      const importMatch = /^import\s+unittest(?:\s+as\s+([A-Za-z_]\w*))?/.exec(
        line,
      );
      if (importMatch) {
        unittestModules.add(importMatch[1] ?? "unittest");
      }
      const fromMatch =
        /^from\s+unittest(?:\.case)?\s+import\s+(.+)$/.exec(line);
      if (fromMatch) {
        for (const part of fromMatch[1].split(",")) {
          const aliasMatch =
            /^\s*TestCase(?:\s+as\s+([A-Za-z_]\w*))?\s*$/.exec(part);
          if (aliasMatch) {
            testcaseAliases.add(aliasMatch[1] ?? "TestCase");
          }
        }
      }
    }
  }
  const classes = new Map();
  let currentClass = null;
  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex];
    if (!line.trim()) {
      continue;
    }
    const indent = /^[ \t]*/.exec(line)[0].length;
    if (
      indent === 0 &&
      /^(?:async[ \t]+)?def[ \t]+test[_A-Za-z0-9]*[ \t]*\([^)\r\n]*\)[ \t]*:/.test(
        line,
      )
    ) {
      return true;
    }
    if (indent === 0) {
      currentClass = null;
      const classMatch =
        /^class\s+([A-Za-z_]\w*)\s*(?:\(([^)]*)\))?\s*:/.exec(line);
      if (classMatch) {
        const bases = (classMatch[2] ?? "")
          .split(",")
          .map((base) => base.trim())
          .filter(Boolean);
        currentClass = {
          name: classMatch[1],
          bases,
          methodIndent: null,
          hasTestMethod: false,
        };
        classes.set(currentClass.name, currentClass);
      }
      continue;
    }
    if (currentClass) {
      if (currentClass.methodIndent === null) {
        currentClass.methodIndent = indent;
      }
      const trimmed = line.slice(indent);
      if (
        indent === currentClass.methodIndent &&
        /^(?:async[ \t]+)?def[ \t]+test[_A-Za-z0-9]*[ \t]*\([^)\r\n]*\)[ \t]*:/.test(
          trimmed,
        )
      ) {
        currentClass.hasTestMethod = true;
      }
    }
  }
  const isTestcaseClass = (className) => {
    const stack = [className];
    const seen = new Set([className]);
    while (stack.length) {
      const node = classes.get(stack.pop());
      if (!node) {
        continue;
      }
      for (const base of node.bases) {
        if (testcaseAliases.has(base)) {
          return true;
        }
        if (base.includes(".")) {
          const [moduleName, attribute] = base.split(".", 2);
          if (
            attribute === "TestCase" &&
            unittestModules.has(moduleName)
          ) {
            return true;
          }
        }
        if (classes.has(base) && !seen.has(base)) {
          seen.add(base);
          stack.push(base);
        }
      }
    }
    return false;
  };
  for (const node of classes.values()) {
    if (
      node.hasTestMethod &&
      (node.name.startsWith("Test") ||
        isTestcaseClass(node.name))
    ) {
      return true;
    }
  }
  return false;
}

function inspectTestSource(path, content) {
  const phpDocBlocks = [];
  return {
    visible: sourceWithoutCommentsAndStrings(path, content, phpDocBlocks),
    phpDocBlocks,
  };
}

function isTestFile(path, content = undefined) {
  const rawParts = cleanPath(path).split("/");
  const originalName = rawParts[rawParts.length - 1] ?? "";
  const parts = rawParts.map((part) => part.toLowerCase());
  const directories = new Set([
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
    parts.slice(0, -1).some((part) => directories.has(part))
  ) {
    return false;
  }
  const name = parts[parts.length - 1] ?? "";
  if (name === "__init__.py" || name === "conftest.py") {
    return false;
  }
  if (
    !/\.(?:bats|c|cc|cjs|cpp|cs|go|java|js|jsx|kt|kts|mjs|php|ps1|py|rb|rs|sh|swift|ts|tsx)$/i.test(
      name,
    )
  ) {
    return false;
  }
  if (content !== undefined) {
    const text = String(content);
    if (!text.trim()) {
      return false;
    }
    const { visible, phpDocBlocks } = inspectTestSource(path, text);
    if (!visible.trim()) {
      return false;
    }
    if (name.endsWith(".py")) {
      return pythonHasTestContent(text);
    }
    if (name.endsWith(".rs")) {
      return /#\[test\]/.test(visible);
    }
    if (/\.(?:cjs|js|jsx|mjs|ts|tsx)$/.test(name)) {
      return javascriptHasTestContent(visible);
    }
    if (name.endsWith(".go")) {
      return GO_TEST_CONTENT.test(visible);
    }
    if (name.endsWith(".ps1")) {
      return (
        powershellHasPesterTests(visible) ||
        TEST_CONTENT.test(visible)
      );
    }
    if (
      name.endsWith(".php") &&
      phpDocBlocks.some(([start, end]) =>
        /@test(?![A-Za-z0-9_])/i.test(text.slice(start, end)),
      )
    ) {
      return true;
    }
    return TEST_CONTENT.test(visible);
  }
  if (name.endsWith(".rs")) {
    return true;
  }
  if (
    name.startsWith("test_") ||
    /_test\.[^.]+$/.test(name) ||
    /\.(?:test|spec)\.[^.]+$/.test(name) ||
    /tests?\.(?:cs|swift|ps1)$/.test(name) ||
    /_spec\.rb$/.test(name) ||
    name.endsWith(".bats") ||
    (originalName.endsWith(".php") && /Tests?\.php$/.test(originalName))
  ) {
    return true;
  }
  const testDirectories = new Set([
    "test",
    "tests",
    "__tests__",
    "spec",
    "specs",
  ]);
  const inTestDirectory =
    parts.length > 1 && testDirectories.has(parts[parts.length - 2]);
  let languageTestRoot = false;
  for (let index = 0; index < Math.max(0, parts.length - 2); index += 1) {
    if (
      `${parts[index]}/${parts[index + 1]}/${parts[index + 2]}` ===
        "src/test/java" ||
      `${parts[index]}/${parts[index + 1]}/${parts[index + 2]}` ===
        "src/test/kotlin"
    ) {
      languageTestRoot = true;
      break;
    }
  }
  if (!inTestDirectory && !languageTestRoot) {
    return false;
  }
  return true;
}

function isReleaseEvidenceFile(path) {
  const clean = cleanPath(path).toLowerCase();
  const parts = clean.split("/");
  if (
    parts.length > 1 &&
    !(parts.length === 2 && (parts[0] === "doc" || parts[0] === "docs"))
  ) {
    return false;
  }
  const name = parts[parts.length - 1];
  const extensionPivot = name.lastIndexOf(".");
  const extension = extensionPivot >= 0 ? name.slice(extensionPivot) : "";
  const stem = extensionPivot >= 0 ? name.slice(0, extensionPivot) : name;
  const normalizedStem = stem.replace(/[-_. ]+/g, "-");
  const names = new Set([
    "changelog",
    "change-log",
    "changes",
    "history",
    "news",
    "release",
    "releases",
  ]);
  const prefixes = [
    "changelog-",
    "change-log-",
    "changes-",
    "history-",
    "news-",
    "release-",
  ];
  if (
    !names.has(normalizedStem) &&
    !prefixes.some((prefix) => normalizedStem.startsWith(prefix))
  ) {
    return false;
  }
  return new Set([
    "",
    ".adoc",
    ".asciidoc",
    ".md",
    ".markdown",
    ".org",
    ".rst",
    ".txt",
  ]).has(extension);
}

const ISSUE_TEMPLATE_SUFFIXES = new Set([".md", ".yaml", ".yml"]);

function directIssueTemplateFile(path, config = false) {
  const lowered = cleanPath(path).toLowerCase();
  const prefix = ".github/issue_template/";
  if (!lowered.startsWith(prefix)) {
    return false;
  }
  const name = lowered.slice(prefix.length);
  if (!name || name.includes("/")) {
    return false;
  }
  const extensionPivot = name.lastIndexOf(".");
  const extension =
    extensionPivot >= 0 ? name.slice(extensionPivot) : "";
  if (!ISSUE_TEMPLATE_SUFFIXES.has(extension)) {
    return false;
  }
  const isConfig = name === "config.yaml" || name === "config.yml";
  return config ? isConfig : !isConfig;
}

function usableContactUrl(value) {
  const candidate = String(value ?? "").trim();
  if (!candidate || /\s/.test(candidate) || !/^https?:\/\//i.test(candidate)) {
    return false;
  }
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return false;
  }
  return (
    (parsed.protocol === "http:" || parsed.protocol === "https:") &&
    Boolean(parsed.hostname)
  );
}

function issueTemplateConfigHasContactLink(text) {
  const lines = String(text ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n");
  let contactIndent = null;
  let current = {};
  let inEntry = false;

  const entryIsUsable = () =>
    Boolean(current.name) && usableContactUrl(current.url ?? "");
  const recordMapping = (raw) => {
    const separator = raw.indexOf(":");
    if (separator < 0) {
      return;
    }
    const key = raw
      .slice(0, separator)
      .trim()
      .replace(/^["']|["']$/g, "")
      .toLowerCase();
    if (key === "name" || key === "url") {
      current[key] = yamlScalarValue(raw.slice(separator + 1));
    }
  };

  for (const line of lines) {
    if (contactIndent === null) {
      const match =
        /^([ \t]*)contact_links[ \t]*:[ \t]*(?:#.*)?$/.exec(line);
      if (match) {
        contactIndent = indentWidth(match[1]);
      }
      continue;
    }
    const stripped = line.trim();
    if (!stripped || stripped.startsWith("#")) {
      continue;
    }
    const indent = indentWidth(line);
    if (indent <= contactIndent) {
      return entryIsUsable();
    }
    if (stripped.startsWith("-")) {
      if (entryIsUsable()) {
        return true;
      }
      current = {};
      inEntry = true;
      const remainder = stripped.slice(1).replace(/^[ \t]+/, "");
      if (remainder && !remainder.startsWith("#")) {
        recordMapping(remainder);
      }
    } else if (inEntry) {
      recordMapping(stripped);
    }
  }
  return contactIndent !== null && entryIsUsable();
}

function issueTemplateEvidence(files, index, truncatedFileSet) {
  const template = firstMatch(files, (path) =>
    directIssueTemplateFile(path),
  );
  if (template) {
    return template;
  }
  for (const path of files) {
    if (!directIssueTemplateFile(path, true)) {
      continue;
    }
    if (truncatedFileSet.has(cleanPath(path).toLowerCase())) {
      continue;
    }
    if (issueTemplateConfigHasContactLink(readText(index, path))) {
      return path;
    }
  }
  return null;
}

function isWorkflowPath(path) {
  const lowered = cleanPath(path).toLowerCase();
  if (!lowered.startsWith(".github/workflows/")) {
    return false;
  }
  const remainder = lowered.slice(".github/workflows/".length);
  return !remainder.includes("/") && /\.(?:ya?ml)$/.test(remainder);
}

function markdownQuickstartBlockSections(text) {
  text = visibleReadme(text);
  const lines = normalizedLines(text);
  const headings = markdownHeadingRecords(text);
  const blocks = markdownCodeBlockRecords(text);
  const sectionEnds = new Array(headings.length).fill(lines.length);
  const openSections = [];
  for (let index = 0; index < headings.length; index += 1) {
    const [start, , level] = headings[index];
    while (
      openSections.length &&
      headings[openSections[openSections.length - 1]][2] >= level
    ) {
      sectionEnds[openSections.pop()] = start;
    }
    openSections.push(index);
  }
  const sections = [];
  let coveredUntil = -1;
  for (
    let headingIndex = 0;
    headingIndex < headings.length;
    headingIndex += 1
  ) {
    const [start, headingEnd, , title] = headings[headingIndex];
    if (!QUICKSTART_HEADING.test(title) || start < coveredUntil) {
      continue;
    }
    const sectionEnd = sectionEnds[headingIndex];
    sections.push([start, sectionEnd, headingEnd, title]);
    coveredUntil = sectionEnd;
  }
  const inlineEntries = inlineCommandEntries(
    text,
    blocks.map(([start, end]) => [start, end]),
  );
  const result = [];
  let blockIndex = 0;
  let inlineIndex = 0;
  for (const [, sectionEnd, headingEnd, title] of sections) {
    while (
      blockIndex < blocks.length &&
      blocks[blockIndex][0] < headingEnd
    ) {
      blockIndex += 1;
    }
    while (
      inlineIndex < inlineEntries.length &&
      inlineEntries[inlineIndex][0] < headingEnd
    ) {
      inlineIndex += 1;
    }
    const entries = [];
    while (
      blockIndex < blocks.length &&
      blocks[blockIndex][0] < sectionEnd
    ) {
      const [blockStart, , language, body] = blocks[blockIndex];
      if (SHELL_LANGS.has(language)) {
        entries.push([blockStart, language, body]);
      }
      blockIndex += 1;
    }
    while (
      inlineIndex < inlineEntries.length &&
      inlineEntries[inlineIndex][0] < sectionEnd
    ) {
      const [startLine, endLine, language, body] =
        inlineEntries[inlineIndex];
      inlineIndex += 1;
      if (endLine < sectionEnd) {
        entries.push([startLine, language, body]);
      }
    }
    entries.sort((left, right) => left[0] - right[0]);
    result.push([
      title,
      entries.map(([, language, body]) => [language, body]),
    ]);
  }
  return result;
}

function quickstartSections(text) {
  return markdownQuickstartBlockSections(text).map(
    ([title, entries]) => [title, entries.map(([, body]) => body)],
  );
}

const MEDIA_HOSTS = [
  "youtube.com",
  "youtu.be",
  "vimeo.com",
  "loom.com",
  "asciinema.org",
];
const HOSTING_HOSTS = ["pages.dev", "vercel.app", "streamlit.app"];
const BADGE_HOSTS = [
  "shields.io",
  "badgen.net",
  "badge.fury.io",
  "codecov.io",
  "coveralls.io",
  "travis-ci.org",
  "travis-ci.com",
  "circleci.com",
  "appveyor.com",
  "codeclimate.com",
  "sonarcloud.io",
  "securityscorecards.dev",
];
const URL_TOKEN_SEPARATOR = /[-_.]/;

function hostMatches(host, suffix) {
  return host === suffix || host.endsWith(`.${suffix}`);
}

function urlTokens(value) {
  return String(value)
    .toLowerCase()
    .split(URL_TOKEN_SEPARATOR)
    .filter(Boolean);
}

function isBadgeOrStatusUrl(url, marker = "") {
  const loweredMarker = String(marker).toLowerCase();
  const explicitEvidence = [
    "product screenshot",
    "product visual",
    "real output",
    "actual output",
    "actual product",
  ].some((word) => loweredMarker.includes(word));
  if (
    !explicitEvidence &&
    [
      "badge",
      "shield",
      "build status",
      "build-status",
      "pipeline status",
      "pipeline-status",
      "ci status",
      "ci-status",
      "coverage",
    ].some((word) => loweredMarker.includes(word))
  ) {
    return true;
  }
  if (
    !explicitEvidence &&
    ["logo", "avatar", "contributor"].some((word) =>
      loweredMarker.includes(word),
    )
  ) {
    return true;
  }
  let parsed;
  try {
    parsed = new URL(String(url).trim());
  } catch {
    return false;
  }
  const host = parsed.hostname.replace(/\.+$/, "").toLowerCase();
  if (host && BADGE_HOSTS.some((suffix) => hostMatches(host, suffix))) {
    return true;
  }
  if (/_apis\/build\/status(?:\/|$)/i.test(parsed.pathname)) {
    return true;
  }
  return parsed.pathname
    .split("/")
    .filter(Boolean)
    .some((segment) => {
      const lowered = segment.toLowerCase();
      return (
        ["badge", "badges", "badge.svg", "build-status", "coverage"].includes(
          lowered,
        ) ||
        (lowered.endsWith(".svg") &&
          urlTokens(lowered).some((token) =>
            ["badge", "badges", "coverage"].includes(token),
          ))
      );
    });
}

function hasDemoUrl(text, formatHint = null) {
  const formatKind = formatHint || readmeFormat(null, text);
  let visible = maskedReadmeCode(text, formatKind);
  if (formatKind !== "rst") {
    visible = stripRenderedReferenceDefinitions(visible, formatKind);
  }
  const urls = visible.match(/https?:\/\/[^\s<>"'`)\]]+/gi) ?? [];
  return urls.some((url) => {
    const raw = url.replace(/[.,;:!?]+$/, "");
    let parsed;
    try {
      parsed = new URL(raw);
    } catch {
      return false;
    }
    const host = parsed.hostname.replace(/\.+$/, "").toLowerCase();
    if (!host) {
      return false;
    }
    if (isBadgeOrStatusUrl(raw)) {
      return false;
    }
    if (
      ["github.com", "gitlab.com", "bitbucket.org"].some((suffix) =>
        hostMatches(host, suffix),
      )
    ) {
      return false;
    }
    const pathSegments = parsed.pathname
      .split("/")
      .filter(Boolean)
      .map((segment) => segment.toLowerCase());
    if (MEDIA_HOSTS.some((suffix) => hostMatches(host, suffix))) {
      return true;
    }
    if (HOSTING_HOSTS.some((suffix) => hostMatches(host, suffix))) {
      return true;
    }
    if (
      host.split(".").some((label) =>
        urlTokens(label).some(
          (token) => token === "demo" || token === "playground",
        ),
      )
    ) {
      return true;
    }
    return pathSegments.some((part) =>
      urlTokens(part).some(
        (token) => token === "demo" || token === "playground",
      ),
    );
  });
}

function rstVisualImages(text) {
  const lines = normalizedLines(text);
  const codeLines = new Set();
  for (const [start, end] of rstCodeBlockRecords(text)) {
    for (let index = start; index < end; index += 1) {
      codeLines.add(index);
    }
  }
  const directive =
    /^([ \t]*)\.\.[ \t]+(?:image|figure)::[ \t]*(.*)$/i;
  const images = [];
  let index = 0;
  while (index < lines.length) {
    const match = directive.exec(lines[index]);
    if (codeLines.has(index) || !match) {
      index += 1;
      continue;
    }
    const baseIndent = indentWidth(match[1]);
    const block = [];
    let cursor = index + 1;
    while (cursor < lines.length) {
      const candidate = lines[cursor];
      if (candidate.trim() && indentWidth(candidate) <= baseIndent) {
        break;
      }
      block.push(candidate);
      cursor += 1;
    }
    let target = match[2].trim();
    let optionStart = 0;
    if (!target) {
      while (optionStart < block.length) {
        const candidate = block[optionStart].trim();
        if (!candidate) {
          optionStart += 1;
          continue;
        }
        if (candidate.startsWith(":")) {
          break;
        }
        const targetParts = [];
        while (optionStart < block.length) {
          const targetCandidate = block[optionStart].trim();
          if (!targetCandidate || targetCandidate.startsWith(":")) {
            break;
          }
          targetParts.push(targetCandidate);
          optionStart += 1;
        }
        target = targetParts.join(" ");
        break;
      }
    }
    let alt = "";
    for (const candidate of block.slice(optionStart)) {
      const altMatch = /^[ \t]*:alt:[ \t]*(.*)$/i.exec(candidate);
      if (altMatch) {
        alt = altMatch[1].trim();
        break;
      }
    }
    if (target) {
      images.push([target, alt]);
    }
    index = Math.max(cursor, index + 1);
  }
  return images;
}

function markdownReferenceDestinations(visible) {
  const destinations = new Map();
  const definition =
    /^[ ]{0,3}\[([^\]\r\n]+)\]:[ \t]*(?:<([^<>\r\n]+)>|([^ \t\r\n<>]+))(?:[ \t]+(?:"[^"\r\n]*"|'[^'\r\n]*'|\([^()\r\n]*\)))?[ \t]*$/gm;
  for (const match of visible.matchAll(definition)) {
    const label = match[1].replace(/\s+/g, " ").trim().toLowerCase();
    if (!label || destinations.has(label)) {
      continue;
    }
    destinations.set(label, match[2] || match[3]);
  }
  return destinations;
}

function hasNonBadgeVisual(text, files, formatHint = null) {
  const localFiles = new Set(files.map((path) => cleanPath(path).toLowerCase()));
  const source = maskedReadmeCode(text, formatHint);
  const referenceDestinations = markdownReferenceDestinations(source);
  const usable = (url) => {
    const trimmed = url.trim().split("#")[0].split("?")[0];
    let remote = null;
    if (trimmed.startsWith("//")) {
      remote = `https:${trimmed}`;
    } else if (/^https?:\/\//i.test(trimmed)) {
      remote = trimmed;
    }
    if (remote !== null) {
      let parsed;
      try {
        parsed = new URL(remote);
      } catch {
        return false;
      }
      if (
        (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
        !parsed.hostname ||
        /\s/.test(parsed.hostname) ||
        !parsed.hostname.replace(/\.+$/, "")
      ) {
        return false;
      }
      return true;
    }
    if (/^(?:data:|mailto:)/i.test(trimmed)) {
      return false;
    }
    let decoded;
    try {
      decoded = decodeURIComponent(trimmed);
    } catch {
      return false;
    }
    if (
      decoded.includes("\0") ||
      !/\.(?:png|jpe?g|gif|webp|svg)$/i.test(decoded)
    ) {
      return false;
    }
    const normalized = normalizeRelativeUrl(decoded, false);
    return Boolean(normalized && localFiles.has(normalized));
  };

  for (const match of source.matchAll(
    /!\[([^\[\]]*)\]\([ \t]*(?:<([^<>\r\n]+)>|([^\s()]+))(?:[ \t]+(?:"[^"\r\n]*"|'[^'\r\n]*'))?[ \t]*\)/g,
  )) {
    const url = match[2] ?? match[3];
    const marker = `${match[1]} ${url}`;
    if (!isBadgeOrStatusUrl(url, marker) && usable(url)) {
      return true;
    }
  }

  for (const match of source.matchAll(
    /!\[([^\[\]\r\n]*)\](?:\[([^\[\]\r\n]*)\])?(?![(\[])/g,
  )) {
    const alt = match[1];
    const label = match[2] ? match[2] : alt;
    const normalized = label.replace(/\s+/g, " ").trim().toLowerCase();
    const url = referenceDestinations.get(normalized);
    if (!url) {
      continue;
    }
    if (
      !isBadgeOrStatusUrl(url, `${alt} ${label} ${url}`) &&
      usable(url)
    ) {
      return true;
    }
  }

  for (const match of source.matchAll(/<img\b[^<>]*>/gi)) {
    const sourceMatch =
      /(?<![A-Za-z0-9_:-])src(?![A-Za-z0-9_:-])[ \t]*=[ \t]*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i.exec(
        match[0],
      );
    if (!sourceMatch) {
      continue;
    }
    const url = sourceMatch[1] ?? sourceMatch[2] ?? sourceMatch[3];
    const altMatch =
      /(?<![A-Za-z0-9_:-])alt(?![A-Za-z0-9_:-])[ \t]*=[ \t]*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(
        match[0],
      );
    const alt = altMatch
      ? altMatch.slice(1).find((group) => group !== undefined) ?? ""
      : "";
    if (!isBadgeOrStatusUrl(url, `${alt} ${url}`) && usable(url)) {
      return true;
    }
  }
  for (const [url, alt] of rstVisualImages(source)) {
    if (!isBadgeOrStatusUrl(url, `${alt} ${url}`) && usable(url)) {
      return true;
    }
  }
  return false;
}

const PROOF_MEDIA_EXTENSIONS =
  /\.(?:png|jpe?g|gif|webp|svg|mp4|webm)$/i;
const PROOF_HTML_INTERNAL_SEGMENTS = new Set([
  "_templates",
  "_static",
  "_build",
  "_site",
  "templates",
  "themes",
  "layouts",
  "partials",
  "includes",
  "build",
  "dist",
  "node_modules",
]);
const PROOF_HTML_DEMO_TOKENS = new Set([
  "demo",
  "example",
  "examples",
  "playground",
  "preview",
  "sample",
  "samples",
]);

function isProofAssetPath(path) {
  const lowered = cleanPath(path).toLowerCase();
  if (!/^(?:examples|assets|docs)\//.test(lowered)) {
    return false;
  }
  if (PROOF_MEDIA_EXTENSIONS.test(lowered)) {
    return true;
  }
  if (!lowered.endsWith(".html")) {
    return false;
  }
  const segments = lowered.split("/").filter(Boolean);
  if (
    segments
      .slice(0, -1)
      .some((segment) => PROOF_HTML_INTERNAL_SEGMENTS.has(segment))
  ) {
    return false;
  }
  const tokens = segments.flatMap((segment) =>
    segment.split(/[^a-z0-9]+/).filter(Boolean),
  );
  return tokens.some((token) => PROOF_HTML_DEMO_TOKENS.has(token));
}

function commandLine(body, requireKnownCommand, promptOnly = false) {
  const shellKeywords = new Set([
    "case",
    "do",
    "done",
    "elif",
    "else",
    "esac",
    "fi",
    "for",
    "function",
    "if",
    "then",
    "while",
  ]);
  const noArgumentCommands = new Set([
    "nox",
    "phpunit",
    "pytest",
    "rspec",
    "tox",
  ]);
  for (const rawLine of shellContinuationLines(body)) {
    let line = rawLine.trim();
    if (!line || line.startsWith("#") || line.startsWith("//")) {
      continue;
    }
    const prompted = PROMPT_PREFIX.test(line);
    line = line.replace(/^(?:\$\s+|>\s+)/, "");
    let command = line;
    const records = shellWordRecords(line);
    if (records !== null) {
      let assignmentCount = 0;
      while (
        assignmentCount < records.length &&
        isShellAssignment(records[assignmentCount].decoded)
      ) {
        assignmentCount += 1;
      }
      if (assignmentCount === records.length) {
        continue;
      }
      if (assignmentCount) {
        command = line.slice(records[assignmentCount].start);
      }
    }
    if (requireKnownCommand || (promptOnly && !prompted)) {
      if (COMMAND_HINT.test(command)) {
        return line;
      }
      continue;
    }
    const match =
      /^([A-Za-z][A-Za-z0-9_.+-]*|\.{1,2}\/\S+)(?:\s+([\s\S]+))?$/.exec(
        command,
      );
    if (!match) {
      continue;
    }
    const executable = match[1];
    const argumentsText = (match[2] ?? "").trim();
    const executableLower = executable.toLowerCase();
    if (shellKeywords.has(executableLower)) {
      continue;
    }
    if (
      !argumentsText &&
      !executable.startsWith("./") &&
      !executable.startsWith("../") &&
      !noArgumentCommands.has(executableLower)
    ) {
      continue;
    }
    return line;
  }
  return null;
}

export function firstRunnableCommand(blocks) {
  const entries = normalizedRunnableEntries(blocks);
  for (const [language, body] of entries) {
    if (language === INLINE_CODE_LANGUAGE) {
      continue;
    }
    const found = commandLine(body, true);
    if (found) {
      return language === "cmd" ? "[REDACTED]" : found;
    }
  }
  for (const [language, body] of entries) {
    if (language === INLINE_CODE_LANGUAGE) {
      const found = inlineCommandCandidate(body);
      if (found) {
        return found;
      }
      continue;
    }
    const found =
      language === null || PERMISSIVE_SHELL_LANGS.has(language)
        ? commandLine(body, false)
        : commandLine(body, false, true);
    if (found) {
      return language === "cmd" ? "[REDACTED]" : found;
    }
  }
  return null;
}

function normalizedRunnableEntries(items) {
  return [...(items ?? [])].map((block) =>
    Array.isArray(block) ? [block[0], block[1]] : [null, block],
  );
}

function firstRunnableCommandWithContext(
  blocks,
  credentialContext = [],
  redactOutput = true,
) {
  const entries = normalizedRunnableEntries(blocks);
  const contextEntries = normalizedRunnableEntries(credentialContext);
  const findCandidate = (language, body) => {
    if (language === INLINE_CODE_LANGUAGE) {
      return inlineCommandCandidate(body);
    }
    const found =
      language === null || PERMISSIVE_SHELL_LANGS.has(language)
        ? commandLine(body, false)
        : commandLine(body, false, true);
    return found && language === "cmd" ? "[REDACTED]" : found;
  };

  let detected = null;
  for (let index = 0; index < entries.length; index += 1) {
    const [language, body] = entries[index];
    if (language === INLINE_CODE_LANGUAGE) {
      continue;
    }
    const found = commandLine(body, true);
    if (found) {
      detected = [
        index,
        body,
        language === "cmd" ? "[REDACTED]" : found,
      ];
      break;
    }
  }
  if (detected === null) {
    for (let index = 0; index < entries.length; index += 1) {
      const [language, body] = entries[index];
      const found = findCandidate(language, body);
      if (found) {
        detected = [index, body, found];
        break;
      }
    }
  }
  if (detected === null) {
    return null;
  }
  if (!redactOutput) {
    return "[detected]";
  }

  const normalizedBodies = [...entries, ...contextEntries].map(
    ([, body]) =>
      body.replace(/\r\n/g, "\n").replace(/\r/g, "\n"),
  );
  if (!normalizedBodies.length) {
    return null;
  }
  let boundaryLine = "# LOGICAL_SHELL_BLOCK_BOUNDARY";
  while (normalizedBodies.some((body) => body.includes(boundaryLine))) {
    boundaryLine += "_";
  }
  const boundary = `\n${boundaryLine}\n`;
  const combined = normalizedBodies.join(boundary);
  const redactedCombined = redactCommandCredentials(combined);
  let redactedBodies;
  if (redactedCombined === "[REDACTED]") {
    redactedBodies = normalizedBodies.map(() => "[REDACTED]");
  } else {
    const redactedNormalized = redactedCombined
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n");
    const chunks = redactedNormalized.split(boundary);
    redactedBodies =
      chunks.length === normalizedBodies.length
        ? chunks
        : normalizedBodies.map(() => "[REDACTED]");
  }
  const redactedTargetBodies = redactedBodies.slice(0, entries.length);

  const redactCandidate = (body, redactedBody, candidate) => {
    const logicalLines = shellContinuationLines(body);
    let candidateIndex = null;
    for (let index = 0; index < logicalLines.length; index += 1) {
      let line = logicalLines[index].trim();
      if (!line || line.startsWith("#") || line.startsWith("//")) {
        continue;
      }
      line = line.replace(/^(?:\$\s+|>\s+)/, "");
      if (line === candidate) {
        candidateIndex = index;
        break;
      }
    }
    if (candidateIndex === null) {
      return "[REDACTED]";
    }
    const prefix = logicalLines
      .slice(0, candidateIndex)
      .map((line) => `${line}\n`)
      .join("");
    const redacted = redactedBody;
    if (redacted === "[REDACTED]") {
      return redacted;
    }
    const prefixNewlines = (prefix.match(/\n/g) ?? []).length;
    const normalizedBody = body
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n");
    if (
      (redacted.match(/\n/g) ?? []).length !==
      (normalizedBody.match(/\n/g) ?? []).length
    ) {
      return redacted.trim();
    }
    const candidateNewlines = (
      logicalLines[candidateIndex].match(/\n/g) ?? []
    ).length;
    const lines = redacted.split("\n");
    const candidateEnd =
      prefixNewlines + candidateNewlines + 1;
    if (candidateEnd > lines.length) {
      return redacted.trim();
    }
    const candidateText = lines
      .slice(prefixNewlines, candidateEnd)
      .join("\n")
      .trim();
    return candidateText.replace(/^(?:\$\s+|>\s+)/, "");
  };

  const [index, body, found] = detected;
  return redactCandidate(
    body,
    redactedTargetBodies[index],
    found,
  );
}

const TEST_COMMAND_HEADS = new Set([
  "pytest",
  "rspec",
  "phpunit",
  "tox",
  "nox",
  "npm",
  "node",
  "pnpm",
  "yarn",
  "cargo",
  "go",
  "dotnet",
  "mvn",
  "gradle",
  "gradlew",
  "make",
  "just",
]);
const PROSE_CONNECTORS = new Set([
  "allows",
  "and",
  "are",
  "can",
  "comes",
  "for",
  "from",
  "helps",
  "in",
  "is",
  "lets",
  "or",
  "provides",
  "requires",
  "runs",
  "should",
  "supports",
  "to",
  "uses",
  "was",
  "were",
  "will",
  "with",
]);

function looksLikeTestArguments(words, start) {
  return start >= words.length || !PROSE_CONNECTORS.has(words[start]);
}

function documentedTestCommand(segment, depth = 0) {
  const token = commandToken(segment, depth);
  if (token === null) {
    return null;
  }
  const { command, start: commandStart } = token;
  if (
    !TEST_COMMAND_HEADS.has(command) &&
    !PYTHON_COMMAND_NAME.test(command)
  ) {
    return null;
  }
  const commandText = segment.slice(commandStart);
  const records = shellWordRecords(commandText, depth + 1);
  if (records === null || !records.length) {
    return null;
  }
  const words = records.map((record) => record.decoded.toLowerCase());
  if (commandBasename(records[0].decoded) !== command) {
    return null;
  }
  let matched = false;
  let argumentStart = 1;
  if (["pytest", "rspec", "phpunit", "tox", "nox"].includes(command)) {
    matched = true;
  } else if (PYTHON_COMMAND_NAME.test(command)) {
    if (
      words.length >= 3 &&
      words[1] === "-m" &&
      (words[2] === "pytest" || words[2] === "unittest")
    ) {
      matched = true;
      argumentStart = 3;
    }
  } else if (
    command === "npm" ||
    command === "pnpm" ||
    command === "yarn"
  ) {
    if (words.length >= 2 && words[1] === "test") {
      matched = true;
      argumentStart = 2;
    } else if (
      words.length >= 3 &&
      words[1] === "run" &&
      words[2] === "test"
    ) {
      matched = true;
      argumentStart = 3;
    }
  } else if (command === "node") {
    const separatorIndex = words.indexOf("--", 1);
    const separator =
      separatorIndex < 0 ? words.length : separatorIndex;
    for (let index = 1; index < separator; index += 1) {
      if (words[index] === "--test" || words[index] === "--test-only") {
        matched = true;
        argumentStart = index + 1;
        break;
      }
    }
  } else if (words.length >= 2 && words[1] === "test") {
    matched = true;
    argumentStart = 2;
  }
  if (!matched || !looksLikeTestArguments(words, argumentStart)) {
    return null;
  }
  return commandText.trim();
}

function shellTextHasTestCommand(text, trustProse = false) {
  text = maskShellHeredocBodies(text);
  for (const rawLine of shellContinuationLines(text)) {
    let line = rawLine.trim();
    if (!line || line.startsWith("#") || line.startsWith("//")) {
      continue;
    }
    const prompted = PROMPT_PREFIX.test(line);
    line = line.replace(/^(?:\$\s+|>\s+)/, "");
    for (const [start, end] of commandSegments(line)) {
      const segment = line.slice(start, end).trim();
      if (!segment) {
        continue;
      }
      if (!trustProse && !prompted) {
        const token = commandToken(segment);
        if (token === null) {
          continue;
        }
        const records = shellWordRecords(segment.slice(token.start));
        if (records !== null) {
          const words = records.map((record) => record.decoded.toLowerCase());
          if (words.length && PROSE_CONNECTORS.has(words[0])) {
            continue;
          }
          if (words.length >= 2 && PROSE_CONNECTORS.has(words[1])) {
            continue;
          }
        }
      }
      const found = documentedTestCommand(segment);
      if (found) {
        return found;
      }
    }
  }
  return null;
}

function readmeHasTestCommand(text, formatHint = null) {
  const formatKind = formatHint || readmeFormat(null, text);
  const visible = visibleReadme(text, formatKind);
  let blockRanges = [];
  let blocks = [];
  if (formatKind === "rst") {
    const records = rstCodeBlockRecords(visible);
    blockRanges = records.map(([start, end]) => [start, end]);
    blocks = records
      .filter((record) => SHELL_LANGS.has(record[2]))
      .map((record) => [record[2], record[3]]);
  } else {
    const records = markdownCodeBlockRecords(visible);
    blockRanges = records.map(([start, end]) => [start, end]);
    blocks = records
      .filter((record) => SHELL_LANGS.has(record[2]))
      .map((record) => [record[2], record[3]]);
  }
  for (const [, body] of blocks) {
    if (shellTextHasTestCommand(body, true)) {
      return true;
    }
  }
  const inlineEntries = inlineCommandEntries(
    visible,
    blockRanges,
    formatKind === "rst" ? 2 : null,
  );
  for (const [, , , body] of inlineEntries) {
    if (shellTextHasTestCommand(body, true)) {
      return true;
    }
  }
  for (const line of maskedReadmeCode(visible, formatKind).split("\n")) {
    if (line.trim()) {
      const candidate = line.trim();
      if (PROMPT_PREFIX.test(candidate)) {
        if (shellTextHasTestCommand(candidate, true)) {
          return true;
        }
      } else if (shellTextHasTestCommand(candidate)) {
        return true;
      }
    }
  }
  return false;
}

function workflowHasRunnableStep(text) {
  const lines = String(text ?? "").split(/\r?\n/);
  const stack = [];
  let blockScalarColumn = null;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (blockScalarColumn !== null) {
      if (!line.trim()) {
        continue;
      }
      const leading = /^[ \t]*/.exec(line);
      const indent = leading ? leading[0].length : 0;
      if (indent > blockScalarColumn) {
        continue;
      }
      blockScalarColumn = null;
    }

    const keyMatch = WORKFLOW_KEY.exec(line);
    if (!keyMatch) {
      continue;
    }
    const key = keyMatch[2];
    const keyColumn = keyMatch[0].indexOf(`${key}:`, keyMatch[1].length);
    while (stack.length && stack[stack.length - 1][0] >= keyColumn) {
      stack.pop();
    }
    const rawValue = keyMatch[3].replace(/^[ \t]+/, "");
    const parents = stack.map((entry) => entry[1]);

    const match = WORKFLOW_RUN_KEY.exec(lines[index]);
    if (
      match &&
      key === "run" &&
      parents[parents.length - 1] === "steps" &&
      parents.includes("jobs")
    ) {
      if (BLOCK_SCALAR.test(rawValue)) {
        let cursor = index + 1;
        while (cursor < lines.length) {
          const candidate = lines[cursor];
          if (!candidate.trim()) {
            cursor += 1;
            continue;
          }
          const indentMatch = /^[ \t]*/.exec(candidate);
          const indent = indentMatch ? indentMatch[0].length : 0;
          if (indent <= keyColumn) {
            break;
          }
          const content = candidate.trim();
          if (content && !content.startsWith("#")) {
            return true;
          }
          cursor += 1;
        }
      } else {
        const scalar = yamlScalarValue(rawValue);
        if (scalar && !scalar.trimStart().startsWith("#")) {
          return true;
        }
      }
    }

    stack.push([keyColumn, key]);
    if (BLOCK_SCALAR.test(rawValue)) {
      blockScalarColumn = keyColumn;
    }
  }
  return false;
}

function balancedCallBody(text, startIndex) {
  let depth = 1;
  let quote = null;
  let escaped = false;
  for (let index = startIndex; index < text.length; index += 1) {
    const character = text[index];
    if (quote) {
      if (escaped) {
        escaped = false;
      } else if (character === "\\") {
        escaped = true;
      } else if (character === quote) {
        quote = null;
      }
      continue;
    }
    if (character === "'" || character === '"') {
      quote = character;
      continue;
    }
    if (character === "(") {
      depth += 1;
    } else if (character === ")") {
      depth -= 1;
      if (depth === 0) {
        return text.slice(startIndex, index);
      }
    }
  }
  return null;
}

function literalSetupMetadata(text) {
  const source = String(text ?? "");
  const setupCall = /(?:^|[=(,;:\s])(?:[A-Za-z_]\w*\.)?setup\s*\(/gm;
  for (const match of source.matchAll(setupCall)) {
    const before = source.slice(Math.max(0, match.index - 5), match.index);
    if (/\bdef\s+$/.test(before)) {
      continue;
    }
    const openParen = match.index + match[0].lastIndexOf("(");
    const body = balancedCallBody(source, openParen + 1);
    if (body === null) {
      continue;
    }
    const meta = {};
    const argumentPattern =
      /(?:^|[,\s(])(name|description)\s*=\s*(?:'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"|`((?:\\.|[^`\\])*)`)/g;
    for (const argument of body.matchAll(argumentPattern)) {
      const rawValue = argument[2] ?? argument[3] ?? argument[4] ?? "";
      meta[argument[1]] = rawValue
        .replace(/\\(['"`\\])/g, "$1")
        .replace(/\\n/g, "\n")
        .trim();
    }
    if (meta.name && meta.description) {
      return meta;
    }
  }
  return {};
}

function nonemptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

function nonemptyObjectFields(data, fields) {
  return (
    data !== null &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    fields.every((field) => nonemptyString(data[field]))
  );
}

const SUPPORT_URL_KEY =
  /^(?:issues?|bugs?|bug[-_ ]?tracker|issue[-_ ]?tracker|support|security|help|contact|forum|chat)$/i;
const SUPPORT_TOML_SECTIONS = new Set(["project.urls", "tool.poetry.urls"]);

function tomlKeyName(rawKey) {
  const key = String(rawKey ?? "").trim();
  if (key.length >= 2 && key.startsWith('"') && key.endsWith('"')) {
    try {
      const decoded = JSON.parse(key);
      return typeof decoded === "string" ? decoded : key.slice(1, -1);
    } catch {
      return key.slice(1, -1);
    }
  }
  if (key.length >= 2 && key.startsWith("'") && key.endsWith("'")) {
    return key.slice(1, -1);
  }
  return key;
}

function findTomlNonemptyField(text, sections, matchesKey) {
  const lines = String(text ?? "").split(/\r?\n/);
  const sectionPattern = /^[ \t]*\[([^\[\]]+)\][ \t]*(?:#.*)?$/;
  const arraySectionPattern =
    /^[ \t]*\[\[([^\[\]]+)\]\][ \t]*(?:#.*)?$/;
  const assignmentPattern = /^[ \t]*([^=]+?)[ \t]*=[ \t]*(.*)$/;
  let currentSection = "";
  let multilineDelimiter = null;
  for (let index = 0; index < lines.length; index += 1) {
    if (multilineDelimiter !== null) {
      if (lines[index].includes(multilineDelimiter)) {
        multilineDelimiter = null;
      }
      continue;
    }

    const assignment = assignmentPattern.exec(lines[index]);
    if (assignment) {
      const assignedValue = assignment[2];
      if (
        assignedValue.startsWith('"""') ||
        assignedValue.startsWith("'''")
      ) {
        const delimiter = assignedValue.slice(0, 3);
        if (!assignedValue.slice(3).includes(delimiter)) {
          multilineDelimiter = delimiter;
        }
      }
    }

    const arraySection = arraySectionPattern.exec(lines[index]);
    if (arraySection) {
      currentSection = `[[${arraySection[1].trim().toLowerCase()}]]`;
      continue;
    }
    const section = sectionPattern.exec(lines[index]);
    if (section) {
      currentSection = section[1].trim().toLowerCase();
      continue;
    }
    const match = assignmentPattern.exec(lines[index]);
    if (
      !match ||
      (sections !== null && !sections.has(currentSection))
    ) {
      continue;
    }
    const field = tomlKeyName(match[1]);
    if (!matchesKey(field)) {
      continue;
    }
    const raw = match[2].replace(/^[ \t]+/, "");
    if (raw.startsWith('"""') || raw.startsWith("'''")) {
      const delimiter = raw.slice(0, 3);
      const remainder = raw.slice(3);
      let value;
      if (remainder.includes(delimiter)) {
        value = remainder.split(delimiter, 1)[0];
      } else {
        const parts = [remainder];
        let cursor = index + 1;
        let found = false;
        while (cursor < lines.length) {
          const closing = lines[cursor].indexOf(delimiter);
          if (closing >= 0) {
            parts.push(lines[cursor].slice(0, closing));
            index = cursor;
            found = true;
            break;
          }
          parts.push(lines[cursor]);
          cursor += 1;
        }
        if (!found) {
          continue;
        }
        value = parts.join("\n");
      }
      multilineDelimiter = null;
      if (value.trim()) {
        return [currentSection, field];
      }
    } else if (raw.startsWith('"')) {
      let escapedQuote = false;
      for (let cursor = 1; cursor < raw.length; cursor += 1) {
        if (escapedQuote) {
          escapedQuote = false;
        } else if (raw[cursor] === "\\") {
          escapedQuote = true;
        } else if (raw[cursor] === '"') {
          const fragment = raw.slice(0, cursor + 1);
          let value;
          try {
            value = JSON.parse(fragment);
          } catch {
            value = fragment.slice(1, -1);
          }
          if (typeof value === "string" && value.trim()) {
            return [currentSection, field];
          }
          break;
        }
      }
    } else if (raw.startsWith("'")) {
      const closing = raw.indexOf("'", 1);
      if (closing >= 0 && raw.slice(1, closing).trim()) {
        return [currentSection, field];
      }
    }
  }
  return null;
}

function tomlHasNonemptyField(text, field, sections = null) {
  return (
    findTomlNonemptyField(text, sections, (found) => found === field) !==
    null
  );
}

function exactFile(files, name) {
  const target = name.toLowerCase();
  return files.find((path) => path.toLowerCase() === target);
}

function manifestSupportEvidence(files, index) {
  const pyproject = exactFile(files, "pyproject.toml");
  if (pyproject) {
    const found = findTomlNonemptyField(
      readText(index, pyproject),
      SUPPORT_TOML_SECTIONS,
      (field) => SUPPORT_URL_KEY.test(field),
    );
    if (found) {
      return `${pyproject}: ${found[0]} ${found[1]}`;
    }
  }

  const packageJson = exactFile(files, "package.json");
  if (packageJson) {
    let data = null;
    try {
      data = JSON.parse(readText(index, packageJson));
    } catch {
      // Malformed JSON cannot provide a support route.
    }
    if (data !== null && typeof data === "object" && !Array.isArray(data)) {
      const bugs = data.bugs;
      if (nonemptyString(bugs)) {
        return `${packageJson}: bugs`;
      }
      if (bugs !== null && typeof bugs === "object" && !Array.isArray(bugs)) {
        for (const field of ["url", "email"]) {
          if (nonemptyString(bugs[field])) {
            return `${packageJson}: bugs.${field}`;
          }
        }
      }
    }
  }

  const composerJson = exactFile(files, "composer.json");
  if (composerJson) {
    let data = null;
    try {
      data = JSON.parse(readText(index, composerJson));
    } catch {
      // Malformed JSON cannot provide a support route.
    }
    if (data !== null && typeof data === "object" && !Array.isArray(data)) {
      const support = data.support;
      if (
        support !== null &&
        typeof support === "object" &&
        !Array.isArray(support)
      ) {
        for (const field of [
          "issues",
          "security",
          "forum",
          "chat",
          "email",
        ]) {
          if (nonemptyString(support[field])) {
            return `${composerJson}: support.${field}`;
          }
        }
      }
    }
  }
  return "";
}

function isNestedManifestPath(path) {
  const clean = cleanPath(path);
  return clean.includes("/") && NESTED_MANIFEST_NAMES.has(lname(clean));
}

function readManifest(files, index) {
  let incomplete = null;

  const skill = exactFile(files, "SKILL.md");
  if (skill) {
    const meta = frontmatter(readText(index, skill));
    if (nonemptyString(meta.name) && nonemptyString(meta.description)) {
      return [true, true, skill];
    }
    incomplete ||= skill;
  }

  const packageJson = exactFile(files, "package.json");
  if (packageJson) {
    try {
      const data = JSON.parse(readText(index, packageJson));
      if (nonemptyObjectFields(data, ["name", "description"])) {
        return [true, true, packageJson];
      }
    } catch {
      // Malformed JSON remains partial metadata rather than a page error.
    }
    incomplete ||= packageJson;
  }

  const composerJson = exactFile(files, "composer.json");
  if (composerJson) {
    try {
      const data = JSON.parse(readText(index, composerJson));
      if (nonemptyObjectFields(data, ["name", "description"])) {
        return [true, true, composerJson];
      }
    } catch {
      // Malformed JSON remains partial metadata rather than a page error.
    }
    incomplete ||= composerJson;
  }

  for (const candidate of ["pyproject.toml", "cargo.toml"]) {
    const found = exactFile(files, candidate);
    if (found) {
      const text = readText(index, found);
      const sections =
        candidate === "pyproject.toml"
          ? new Set(["project", "tool.poetry"])
          : new Set(["package"]);
      if (
        tomlHasNonemptyField(text, "name", sections) &&
        tomlHasNonemptyField(text, "description", sections)
      ) {
        return [true, true, found];
      }
      incomplete ||= found;
    }
  }

  for (const candidate of [
    "plugin.json",
    ".codex-plugin/plugin.json",
    ".github/plugin/plugin.json",
    ".plugin/plugin.json",
    ".claude-plugin/plugin.json",
  ]) {
    const found = exactFile(files, candidate);
    if (found) {
      try {
        const data = JSON.parse(readText(index, found));
        if (nonemptyObjectFields(data, ["name", "description"])) {
          return [true, true, found];
        }
      } catch {
        // Malformed JSON remains partial metadata rather than a page error.
      }
      incomplete ||= found;
    }
  }

  const setupCfg = exactFile(files, "setup.cfg");
  if (setupCfg) {
    const meta = {};
    let inMetadata = false;
    for (const rawLine of readText(index, setupCfg).split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#") || line.startsWith(";")) {
        continue;
      }
      if (line.startsWith("[") && line.endsWith("]")) {
        inMetadata = line.slice(1, -1).trim().toLowerCase() === "metadata";
        continue;
      }
      if (inMetadata && line.includes("=")) {
        const pivot = line.indexOf("=");
        const key = line.slice(0, pivot).trim().toLowerCase();
        if (key === "name" || key === "description") {
          meta[key] = line.slice(pivot + 1).trim();
        }
      }
    }
    if (meta.name && meta.description) {
      return [true, true, setupCfg];
    }
    incomplete ||= setupCfg;
  }

  const setupPy = exactFile(files, "setup.py");
  if (setupPy) {
    const meta = literalSetupMetadata(readText(index, setupPy));
    if (meta.name && meta.description) {
      return [true, true, setupPy];
    }
    incomplete ||= setupPy;
  }

  for (const candidate of ["go.mod", "gemfile"]) {
    const found = exactFile(files, candidate);
    if (found) {
      incomplete ||= found;
    }
  }

  return [Boolean(incomplete), false, incomplete ?? ""];
}

function verdictFor(score) {
  if (score >= 90) {
    return "Launch-ready surface";
  }
  if (score >= 75) {
    return "Close; proof gaps remain visible";
  }
  if (score >= 55) {
    return "Useful project, weak launch surface";
  }
  return "Not ready for a cold visitor";
}

export function auditRepository({
  files,
  contents,
  target = "public repository",
  truncatedFiles = [],
}) {
  const normalizedFiles = normalizeFiles(files);
  const index = contentIndex(contents);
  const truncatedFileSet = new Set(
    [...(truncatedFiles ?? [])].map((path) =>
      cleanPath(path).toLowerCase(),
    ),
  );
  const readme = firstMatch(
    normalizedFiles,
    (path) => !path.includes("/") && README_NAMES.has(lname(path)),
  );
  const readmeText = readText(index, readme);
  const format = readmeFormat(readme, readmeText);
  const readmeVisible = visibleReadme(readmeText, format);
  const readmeOverview = renderedReadmeText(readmeVisible, format);
  const headings =
    format === "rst"
      ? rstHeadings(readmeVisible)
      : markdownHeadings(readmeVisible);
  const blocks =
    format === "rst"
      ? rstCodeBlocks(readmeVisible)
      : markdownCodeBlocks(readmeVisible);
  const quickBlockSections =
    format === "rst"
      ? rstQuickstartBlockSections(readmeVisible)
      : markdownQuickstartBlockSections(readmeVisible);
  const quickSections = quickBlockSections.map(([title, entries]) => [
    title,
    entries.map(([, body]) => body),
  ]);
  const blockRanges =
    format === "rst"
      ? rstCodeBlockRecords(readmeVisible).map(([start, end]) => [
          start,
          end,
        ])
      : markdownCodeBlockRecords(readmeVisible).map(([start, end]) => [
          start,
          end,
        ]);
  const inlineContext = inlineCommandEntries(
    readmeVisible,
    blockRanges,
    format === "rst" ? 2 : null,
  );
  const paragraph =
    format === "rst"
      ? renderedReadmeText(firstParagraphRst(readmeVisible), format)
      : renderedReadmeText(firstParagraph(readmeVisible), format);
  const shellBlocks = blocks.filter(([lang]) => SHELL_LANGS.has(lang));
  const credentialContext = [
    ...shellBlocks,
    ...inlineContext.map(([, , language, body]) => [language, body]),
  ];
  const signals = [];

  const add = (
    id,
    category,
    label,
    status,
    points,
    maxPoints,
    evidence,
    fix,
  ) => {
    signals.push({
      id,
      category,
      label,
      status,
      points,
      max_points: maxPoints,
      evidence: sanitizeEvidence(evidence),
      fix,
    });
  };

  if (
    readmeOverview &&
    readmeOverview.length >= 300 &&
    paragraph.length >= 40
  ) {
    add(
      "readme_overview",
      "Clarity",
      SIGNAL_LABELS.readme_overview,
      "pass",
      10,
      10,
      readme,
      "",
    );
  } else if (readme) {
    add(
      "readme_overview",
      "Clarity",
      SIGNAL_LABELS.readme_overview,
      "warn",
      5,
      10,
      readme,
      "Add a plain-language opening paragraph that names the user, the problem, and the outcome.",
    );
  } else {
    add(
      "readme_overview",
      "Clarity",
      SIGNAL_LABELS.readme_overview,
      "fail",
      0,
      10,
      "No root README found",
      "Add a root README with a concise overview and a realistic first-use path.",
    );
  }

  if (readme && headings.length >= 3) {
    add(
      "readme_structure",
      "Clarity",
      SIGNAL_LABELS.readme_structure,
      "pass",
      6,
      6,
      `${readme}: ${headings.length} headings`,
      "",
    );
  } else if (readme && headings.length >= 2) {
    add(
      "readme_structure",
      "Clarity",
      SIGNAL_LABELS.readme_structure,
      "warn",
      3,
      6,
      `${readme}: ${headings.length} headings`,
      "Use descriptive headings for overview, quickstart, usage, and support.",
    );
  } else {
    add(
      "readme_structure",
      "Clarity",
      SIGNAL_LABELS.readme_structure,
      "fail",
      0,
      6,
      "Fewer than two Markdown headings",
      "Break the README into short, plainly named sections.",
    );
  }

  const quickHeading = quickSections.length ? quickSections[0][0] : null;
  let quickRunnable = null;
  let quickCommand = null;
  for (const [title, sectionBlocks] of quickBlockSections) {
    const candidateCommand = firstRunnableCommandWithContext(
      sectionBlocks,
      credentialContext,
      false,
    );
    if (candidateCommand) {
      quickCommand = candidateCommand;
      quickRunnable = [title, "copy-paste command present"];
      break;
    }
  }
  if (quickRunnable) {
    add(
      "quickstart",
      "First win",
      SIGNAL_LABELS.quickstart,
      "pass",
      8,
      8,
      `${readme}: quickstart section: copy-paste command present`,
      "",
    );
  } else if (quickHeading || shellBlocks.length) {
    add(
      "quickstart",
      "First win",
      SIGNAL_LABELS.quickstart,
      "warn",
      4,
      8,
      `${readme}: quickstart heading=${quickHeading ? "yes" : "no"}, shell block=${shellBlocks.length ? "yes" : "no"}`,
      "Add a Quickstart heading followed by one copy-paste command.",
    );
  } else {
    add(
      "quickstart",
      "First win",
      SIGNAL_LABELS.quickstart,
      "fail",
      0,
      8,
      readme || "No README",
      "Show the shortest path from arrival to a first result.",
    );
  }

  const inlineRunnableBlocks = inlineContext.map(
    ([, , language, body]) => [language, body],
  );
  let runnableCommand = firstRunnableCommandWithContext(
    [...shellBlocks, ...inlineRunnableBlocks],
    credentialContext,
    false,
  );
  if (runnableCommand === null && quickCommand !== null) {
    runnableCommand = quickCommand;
  }
  const examplesFile = firstMatch(
    normalizedFiles,
    (path) =>
      /^(?:examples|example|samples)\//i.test(path) && !path.endsWith("/"),
  );
  if (runnableCommand) {
    add(
      "runnable_command",
      "First win",
      SIGNAL_LABELS.runnable_command,
      "pass",
      8,
      8,
      `${readme}: copy-paste command present`,
      "",
    );
  } else if (examplesFile) {
    add(
      "runnable_command",
      "First win",
      SIGNAL_LABELS.runnable_command,
      "warn",
      4,
      8,
      examplesFile,
      "Put the shortest runnable command in the README itself.",
    );
  } else {
    add(
      "runnable_command",
      "First win",
      SIGNAL_LABELS.runnable_command,
      "fail",
      0,
      8,
      "No shell command found",
      "Include one minimal command a new user can execute safely.",
    );
  }

  const visual =
    hasNonBadgeVisual(readmeVisible, normalizedFiles, format) ||
    hasDemoUrl(readmeVisible, format);
  const exampleAsset = firstMatch(
    normalizedFiles,
    isProofAssetPath,
  );
  if (visual) {
    add(
      "visible_proof",
      "Proof",
      SIGNAL_LABELS.visible_proof,
      "pass",
      10,
      10,
      readme,
      "",
    );
  } else if (exampleAsset) {
    add(
      "visible_proof",
      "Proof",
      SIGNAL_LABELS.visible_proof,
      "warn",
      5,
      10,
      exampleAsset,
      "Embed a real screenshot or short demo in the README.",
    );
  } else {
    add(
      "visible_proof",
      "Proof",
      SIGNAL_LABELS.visible_proof,
      "fail",
      0,
      10,
      "No non-badge visual or demo URL detected",
      "Show the real result with one honest screenshot, GIF, or working demo.",
    );
  }

  let testFile = null;
  let truncatedTestCandidate = null;
  for (const path of normalizedFiles) {
    if (!isTestFile(path)) {
      continue;
    }
    if (truncatedFileSet.has(cleanPath(path).toLowerCase())) {
      if (truncatedTestCandidate === null) {
        truncatedTestCandidate = path;
      }
      continue;
    }
    if (isTestFile(path, readText(index, path))) {
      testFile = path;
      break;
    }
  }
  const readmeTests = readmeHasTestCommand(readmeVisible, format);
  if (testFile || readmeTests) {
    add(
      "verification",
      "Proof",
      SIGNAL_LABELS.verification,
      "pass",
      10,
      10,
      testFile || `${readme}: documented test command`,
      "",
    );
  } else if (truncatedTestCandidate) {
    add(
      "verification",
      "Proof",
      SIGNAL_LABELS.verification,
      "warn",
      0,
      10,
      truncatedTestCandidate,
      "The test file was truncated before its markers could be checked; review it manually or reduce its size.",
    );
  } else {
    add(
      "verification",
      "Proof",
      SIGNAL_LABELS.verification,
      "fail",
      0,
      10,
      "No tests or documented test command detected",
      "Add a small check that proves the main claim, or document how a visitor can verify it.",
    );
  }

  const workflows = normalizedFiles.filter(isWorkflowPath);
  const runnableWorkflow = workflows.find((path) =>
    workflowHasRunnableStep(readText(index, path)),
  );
  if (runnableWorkflow) {
    add(
      "ci",
      "Proof",
      SIGNAL_LABELS.ci,
      "pass",
      8,
      8,
      runnableWorkflow,
      "",
    );
  } else if (workflows.length) {
    add(
      "ci",
      "Proof",
      SIGNAL_LABELS.ci,
      "warn",
      4,
      8,
      workflows[0],
      "Add a meaningful test or build step to the workflow.",
    );
  } else {
    add(
      "ci",
      "Proof",
      SIGNAL_LABELS.ci,
      "fail",
      0,
      8,
      "No GitHub Actions workflow found",
      "Run tests or a build on pull requests and pushes.",
    );
  }

  const licenseFile = firstMatch(normalizedFiles, isProjectLicenseFile);
  const kind = licenseFile
    ? licenseKind(readText(index, licenseFile))
    : null;
  if (licenseFile && kind) {
    add(
      "license",
      "Trust",
      SIGNAL_LABELS.license,
      "pass",
      10,
      10,
      `${licenseFile} (${kind})`,
      "",
    );
  } else if (licenseFile) {
    add(
      "license",
      "Trust",
      SIGNAL_LABELS.license,
      "warn",
      5,
      10,
      licenseFile,
      "Use a standard OSI-approved license text so users and companies know their rights.",
    );
  } else {
    add(
      "license",
      "Trust",
      SIGNAL_LABELS.license,
      "fail",
      0,
      10,
      "No license file found",
      "Add an OSI-approved license that matches your intent.",
    );
  }

  const [manifestExists, manifestComplete, manifestPath] = readManifest(
    normalizedFiles,
    index,
  );
  if (manifestExists && manifestComplete) {
    add(
      "metadata",
      "Clarity",
      SIGNAL_LABELS.metadata,
      "pass",
      8,
      8,
      manifestPath,
      "",
    );
  } else if (manifestExists) {
    add(
      "metadata",
      "Clarity",
      SIGNAL_LABELS.metadata,
      "warn",
      4,
      8,
      manifestPath,
      "Give the project a clear package/skill name and one-sentence description.",
    );
  } else {
    const nestedManifests = normalizedFiles.filter(isNestedManifestPath);
    let evidence = "No supported manifest or SKILL.md frontmatter found";
    let fix =
      "Add standard metadata that a catalog or package manager can read.";
    if (nestedManifests.length) {
      const noun =
        nestedManifests.length === 1 ? "manifest" : "manifests";
      evidence =
        `No supported root manifest or SKILL.md frontmatter; ignored ` +
        `${nestedManifests.length} nested ${noun} (first: ${nestedManifests[0]})`;
      fix =
        "Add or move a supported manifest to the repository root; nested metadata is ignored except .codex-plugin/plugin.json, .github/plugin/plugin.json, .plugin/plugin.json, and .claude-plugin/plugin.json.";
    }
    add(
      "metadata",
      "Clarity",
      SIGNAL_LABELS.metadata,
      "fail",
      0,
      8,
      evidence,
      fix,
    );
  }

  const contribFile = firstMatch(normalizedFiles, isContributingFile);
  const contribSection = headings.some((heading) =>
    /contribut/i.test(heading),
  );
  if (contribFile || contribSection) {
    add(
      "contribution",
      "Trust",
      SIGNAL_LABELS.contribution,
      "pass",
      6,
      6,
      contribFile || `${readme}: Contributing section`,
      "",
    );
  } else {
    add(
      "contribution",
      "Trust",
      SIGNAL_LABELS.contribution,
      "fail",
      0,
      6,
      "No CONTRIBUTING file or README section found",
      "Explain how to report bugs, propose changes, and run checks.",
    );
  }

  const supportFile = firstMatch(normalizedFiles, isSupportPolicyPath);
  const issueTemplate = issueTemplateEvidence(
    normalizedFiles,
    index,
    truncatedFileSet,
  );
  const manifestSupport = manifestSupportEvidence(normalizedFiles, index);
  const supportHeadings = new Set([
    "support",
    "security",
    "help",
    "faq",
    "faqs",
    "getting help",
  ]);
  const supportSection = headings.some((heading) =>
    supportHeadings.has(
      heading.trim().replace(/\s+/g, " ").toLowerCase(),
    ),
  );
  const supportEvidence =
    supportFile ||
    issueTemplate ||
    manifestSupport ||
    (supportSection ? `${readme}: support/security section` : "");
  if (supportEvidence) {
    add(
      "support",
      "Trust",
      SIGNAL_LABELS.support,
      "pass",
      6,
      6,
      supportEvidence,
      "",
    );
  } else {
    add(
      "support",
      "Trust",
      SIGNAL_LABELS.support,
      "fail",
      0,
      6,
      "No support, security, FAQ, or issue-template route found",
      "Tell users where to ask for help and how to report security issues privately.",
    );
  }

  const changelog = firstMatch(normalizedFiles, isReleaseEvidenceFile);
  if (changelog) {
    add(
      "release",
      "Trust",
      SIGNAL_LABELS.release,
      "pass",
      5,
      5,
      changelog,
      "",
    );
  } else {
    add(
      "release",
      "Trust",
      SIGNAL_LABELS.release,
      "fail",
      0,
      5,
      "No changelog or releases file detected",
      "Add a CHANGELOG or RELEASES file with what changed. This browser preview cannot inspect git tags.",
    );
  }

  const hasGitignore = normalizedFiles.includes(".gitignore");
  const hasEditorconfig = normalizedFiles.includes(".editorconfig");
  if (hasGitignore && hasEditorconfig) {
    add(
      "hygiene",
      "Trust",
      SIGNAL_LABELS.hygiene,
      "pass",
      5,
      5,
      ".gitignore, .editorconfig",
      "",
    );
  } else if (hasGitignore || hasEditorconfig) {
    const found = hasGitignore ? ".gitignore" : ".editorconfig";
    add(
      "hygiene",
      "Trust",
      SIGNAL_LABELS.hygiene,
      "warn",
      2,
      5,
      found,
      "Add both .gitignore and .editorconfig for predictable contributions.",
    );
  } else {
    add(
      "hygiene",
      "Trust",
      SIGNAL_LABELS.hygiene,
      "fail",
      0,
      5,
      "No .gitignore or .editorconfig found",
      "Add .gitignore and .editorconfig to prevent accidental artifacts and style drift.",
    );
  }

  const score = signals.reduce((sum, signal) => sum + signal.points, 0);
  const sanitizedTarget = sanitizeEvidence(target, 200);
  return {
    tool: "shipskeptic-browser-preview",
    version: VERSION,
    target: sanitizedTarget,
    score,
    max_score: 100,
    verdict: verdictFor(score),
    counts: {
      pass: signals.filter((signal) => signal.status === "pass").length,
      warn: signals.filter((signal) => signal.status === "warn").length,
      fail: signals.filter((signal) => signal.status === "fail").length,
    },
    signals,
  };
}

export function prioritizedFixes(report) {
  return report.signals
    .filter((signal) => signal.status !== "pass")
    .map((signal, index) => ({
      ...signal,
      lost_points: signal.max_points - signal.points,
      index,
    }))
    .sort(
      (left, right) =>
        right.lost_points - left.lost_points || left.index - right.index,
    );
}

function escapeMarkdownCell(value) {
  return stripControlCharacters(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/([\\`*_{}\[\]()#+\-.!|>:/?])/g, "\\$1");
}

function markdownCodeSpan(value) {
  const text = sanitizeEvidence(value, 500).replaceAll("::", ":\\u003a");
  let fence = "`";
  while (text.includes(fence)) {
    fence += "`";
  }
  const padding = text.startsWith("`") || text.endsWith("`") ? " " : "";
  return `${fence}${padding}${text}${padding}${fence}`;
}

export function toMarkdown(report) {
  const rows = report.signals
    .map(
      (signal) =>
        `| ${escapeMarkdownCell(signal.label)} | ${escapeMarkdownCell(signal.status)} | ${signal.points}/${signal.max_points} | ${escapeMarkdownCell(signal.evidence)} | ${escapeMarkdownCell(signal.fix || "-")} |`,
    )
    .join("\n");
  const fixes = prioritizedFixes(report);
  const fixSection = fixes.length
    ? fixes
        .map(
          (signal, index) =>
            `${index + 1}. **${escapeMarkdownCell(signal.label)}** (${escapeMarkdownCell(signal.status)}, ${signal.points}/${signal.max_points}): ${escapeMarkdownCell(signal.fix)}`,
        )
        .join("\n")
    : "No mechanical gaps were detected. Treat the score as a lead for human review, not proof that the project or its claims are correct.";

  return `# ShipSkeptic browser preflight

**Repository:** ${markdownCodeSpan(report.target)}

**Mechanical score:** **${report.score}/${report.max_score}** - ${report.verdict}

**Signals:** ${report.counts.pass} pass, ${report.counts.warn} warn, ${report.counts.fail} fail

> Browser preview: read-only against public GitHub files. No target repository code was executed. Anonymous GitHub API limits apply.

| Signal | Status | Points | Evidence | Next fix |
| --- | --- | ---: | --- | --- |
${rows}

## Highest-leverage fixes

${fixSection}

## Limits and transparency

- This is a launch-surface signal, not a judgment of product quality, truthfulness, or product-market fit.
- The browser preview cannot inspect local git tags, so tag-only releases may be undercounted.
- ShipSkeptic includes disclosed AI-assisted development and review. The score does not depend on hiding that assistance.
`;
}
