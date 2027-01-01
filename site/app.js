import {
  auditRepository,
  parseRepositoryTarget,
  prioritizedFixes,
  toMarkdown,
} from "./audit.js";
import { GitHubPreviewError, loadPublicRepository } from "./github.js";
import {
  SAMPLE_ANALYSIS,
  SAMPLE_TARGET,
} from "./sample.js";
import { createLatestRequestController } from "./request.js";

const form = document.querySelector("#repository-form");
const input = document.querySelector("#repository-input");
const submitButton = document.querySelector("#analyze-button");
const examples = document.querySelectorAll("[data-repo-example]");
const loadExampleButton = document.querySelector("#load-example");
const states = {
  welcome: document.querySelector("#welcome-state"),
  loading: document.querySelector("#loading-state"),
  error: document.querySelector("#error-state"),
  results: document.querySelector("#results-state"),
};
const loadingMessage = document.querySelector("#loading-message");
const errorTitle = document.querySelector("#error-title");
const errorMessage = document.querySelector("#error-message");
const resultTarget = document.querySelector("#result-target");
const resultMeta = document.querySelector("#result-meta");
const resultScore = document.querySelector("#result-score");
const resultVerdict = document.querySelector("#result-verdict");
const resultMode = document.querySelector("#result-mode");
const resultCounts = document.querySelector("#result-counts");
const signalList = document.querySelector("#signal-list");
const priorityList = document.querySelector("#priority-list");
const warningList = document.querySelector("#warning-list");
const warningsBlock = document.querySelector("#warnings-block");
const copyReportButton = document.querySelector("#copy-report");
const copyLinkButton = document.querySelector("#copy-link");

const requests = createLatestRequestController();
let currentReport = null;
let currentMarkdown = "";
let currentShareUrl = "";

function showState(name) {
  for (const [key, element] of Object.entries(states)) {
    element.hidden = key !== name;
  }
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function setLoading(message) {
  loadingMessage.textContent = message;
  showState("loading");
}

function setError(title, message) {
  errorTitle.textContent = title;
  errorMessage.textContent = message;
  document.title = "Could not analyze repository - ShipSkeptic";
  showState("error");
}

function cancelActiveRequest() {
  requests.cancel();
  submitButton.disabled = false;
  submitButton.textContent = "Analyze";
}

function linkForTarget(target) {
  const link = createElement("a", "target-link", target.fullName);
  link.href = target.canonicalUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function statusLabel(status) {
  if (status === "pass") {
    return "Pass";
  }
  if (status === "warn") {
    return "Warn";
  }
  return "Fail";
}

function renderSignals(report) {
  const fragment = document.createDocumentFragment();
  report.signals.forEach((signal, index) => {
    const row = createElement("li", `signal-row signal-${signal.status}`);
    const heading = createElement("div", "signal-heading");
    heading.append(
      createElement("span", "signal-index", String(index + 1).padStart(2, "0")),
      createElement("span", "signal-category", signal.category),
    );

    const title = createElement("div", "signal-title");
    title.append(
      createElement("strong", "", signal.label),
      createElement(
        "code",
        "signal-evidence",
        signal.evidence || "[empty]",
      ),
    );

    const status = createElement("div", "signal-status");
    status.append(
      createElement("span", "status-dot"),
      createElement("span", "", statusLabel(signal.status)),
    );

    const points = createElement(
      "div",
      "signal-points",
      `${signal.points}/${signal.max_points}`,
    );

    row.append(heading, title, status, points);
    if (signal.fix) {
      const fix = createElement("p", "signal-fix");
      fix.append(createElement("span", "", "Next: "), signal.fix);
      row.append(fix);
    }
    fragment.append(row);
  });
  signalList.replaceChildren(fragment);
}

function renderPriorities(report) {
  const fixes = prioritizedFixes(report);
  if (!fixes.length) {
    const empty = createElement("li", "priority-empty");
    empty.append(
      createElement(
        "p",
        "",
        "No mechanical gaps detected. Review the evidence and test the project yourself before relying on the score.",
      ),
    );
    priorityList.replaceChildren(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  fixes.forEach((fix, index) => {
    const item = createElement("li", "priority-item");
    const top = createElement("div", "priority-top");
    top.append(
      createElement("span", "priority-number", String(index + 1)),
      createElement("strong", "", fix.label),
      createElement(
        "span",
        `priority-loss priority-${fix.status}`,
        `-${fix.lost_points}`,
      ),
    );
    const body = createElement("p", "", fix.fix);
    const evidence = createElement("code", "priority-evidence", fix.evidence);
    item.append(top, body, evidence);
    fragment.append(item);
  });
  priorityList.replaceChildren(fragment);
}

function renderWarnings(warnings) {
  if (!warnings.length) {
    warningsBlock.hidden = true;
    warningList.replaceChildren();
    return;
  }
  const fragment = document.createDocumentFragment();
  for (const warning of warnings) {
    fragment.append(createElement("li", "", warning));
  }
  warningList.replaceChildren(fragment);
  warningsBlock.hidden = false;
}

function renderResults(report, analysis, target, { example = false } = {}) {
  currentReport = report;
  currentMarkdown = toMarkdown(report);
  const share = new URL(window.location.href);
  share.search = "";
  share.hash = "";
  if (example) {
    share.searchParams.set("example", "1");
  } else {
    share.searchParams.set("repo", target.fullName);
  }
  currentShareUrl = share.toString();

  resultTarget.replaceChildren(linkForTarget(target));
  const branch = analysis.metadata.default_branch || "default branch";
  const fileCount = analysis.files.length;
  resultMode.textContent = example ? "Bundled example" : "Browser preview";
  resultMeta.textContent = example
    ? `${fileCount} bundled fixture files; scored locally on ${new Date().toLocaleString()}. No GitHub API request was made.`
    : `${fileCount} public ${fileCount === 1 ? "file" : "files"} on ${branch}; read on ${new Date().toLocaleString()}.`;
  resultScore.textContent = String(report.score);
  resultVerdict.textContent = report.verdict;
  resultCounts.replaceChildren(
    createElement("span", "count count-pass", `${report.counts.pass} pass`),
    createElement("span", "count count-warn", `${report.counts.warn} warn`),
    createElement("span", "count count-fail", `${report.counts.fail} fail`),
  );
  renderSignals(report);
  renderPriorities(report);
  renderWarnings(analysis.warnings);
  showState("results");
}

function loadExample({ updateUrl = true } = {}) {
  cancelActiveRequest();
  input.value = "";

  if (updateUrl) {
    const nextUrl = new URL(window.location.href);
    nextUrl.search = "";
    nextUrl.searchParams.set("example", "1");
    window.history.replaceState(null, "", nextUrl);
  }

  const report = auditRepository({
    files: SAMPLE_ANALYSIS.files,
    contents: SAMPLE_ANALYSIS.contents,
    target: SAMPLE_TARGET.fullName,
  });
  renderResults(report, SAMPLE_ANALYSIS, SAMPLE_TARGET, { example: true });
  document.title = `${report.score}/100 - bundled example - ShipSkeptic`;
}

function errorTitleFor(error) {
  if (error instanceof GitHubPreviewError) {
    return {
      NETWORK: "Connection error",
      RATE_LIMITED: "Rate limit reached",
      NOT_FOUND: "Repository unavailable",
      EMPTY_REPOSITORY: "Empty repository",
      PRIVATE_REPOSITORY: "Private repository",
      TREE_TRUNCATED: "Repository too large for this preview",
      FILE_READ_FAILED: "Some files were unavailable",
      TIMEOUT: "GitHub request timed out",
    }[error.code] || "GitHub API error";
  }
  return "Could not analyze repository";
}

function errorMessageFor(error) {
  if (error?.name === "AbortError") {
    return "The analysis was interrupted.";
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "An unexpected error interrupted the browser preview.";
}

async function analyze(rawTarget, { updateUrl = true } = {}) {
  cancelActiveRequest();

  let target;
  try {
    target = parseRepositoryTarget(rawTarget);
  } catch (error) {
    setError("Check the repository name", error.message);
    input.focus();
    return;
  }

  const request = requests.begin();
  submitButton.disabled = true;
  submitButton.textContent = "Analyzing...";
  input.value = target.fullName;

  if (updateUrl) {
    const nextUrl = new URL(window.location.href);
    nextUrl.search = "";
    nextUrl.searchParams.set("repo", target.fullName);
    window.history.replaceState(null, "", nextUrl);
  }
  setLoading("Fetching repository metadata...");

  try {
    const analysis = await loadPublicRepository({
      owner: target.owner,
      repo: target.repo,
      fetchImpl: window.fetch.bind(window),
      signal: request.signal,
      onStage: (message) => {
        if (requests.isCurrent(request)) {
          setLoading(message);
        }
      },
    });
    if (!requests.isCurrent(request)) {
      return;
    }
    setLoading("Scoring 13 visible launch signals...");
    const report = auditRepository({
      files: analysis.files,
      contents: analysis.contents,
      target: target.fullName,
      truncatedFiles: analysis.truncatedFiles,
    });
    renderResults(report, analysis, target);
    document.title = `${report.score}/100 - ${target.fullName} - ShipSkeptic`;
  } catch (error) {
    if (error?.name !== "AbortError" && requests.isCurrent(request)) {
      setError(errorTitleFor(error), errorMessageFor(error));
    }
  } finally {
    if (requests.finish(request)) {
      submitButton.disabled = false;
      submitButton.textContent = "Analyze";
    }
  }
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const temporary = document.createElement("textarea");
  temporary.value = text;
  temporary.setAttribute("readonly", "");
  temporary.style.position = "fixed";
  temporary.style.opacity = "0";
  document.body.append(temporary);
  temporary.select();
  const copied = document.execCommand("copy");
  temporary.remove();
  if (!copied) {
    throw new Error("Clipboard access was not available.");
  }
}

async function copyWithFeedback(button, text) {
  const original = button.textContent;
  try {
    await copyText(text);
    button.textContent = "Copied";
  } catch {
    button.textContent = "Copy failed";
  }
  window.setTimeout(() => {
    button.textContent = original;
  }, 1600);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  analyze(input.value);
});

for (const example of examples) {
  example.addEventListener("click", () => {
    input.value = example.dataset.repoExample;
    analyze(input.value);
  });
}

loadExampleButton.addEventListener("click", () => {
  loadExample();
});

copyReportButton.addEventListener("click", () => {
  if (currentReport) {
    copyWithFeedback(copyReportButton, currentMarkdown);
  }
});

copyLinkButton.addEventListener("click", () => {
  if (currentShareUrl) {
    copyWithFeedback(copyLinkButton, currentShareUrl);
  }
});

const query = new URLSearchParams(window.location.search);
const queryTarget = query.get("repo");
if (queryTarget) {
  input.value = queryTarget;
  analyze(queryTarget, { updateUrl: false });
} else if (query.get("example") === "1") {
  loadExample({ updateUrl: false });
}
