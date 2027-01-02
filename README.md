# ShipSkeptic

[![GitHub Actions tests](https://github.com/forrestsweet/shipskeptic/actions/workflows/tests.yml/badge.svg)](https://github.com/forrestsweet/shipskeptic/actions/workflows/tests.yml)
[![Live-Verified in Awesome AI Skills](https://img.shields.io/badge/Live_Verified-Awesome_AI_Skills-16a34a?style=flat-square&logo=github)](https://buttercannfly.github.io/awesome/ai-skills/)

**A skeptical preflight for GitHub launches.** ShipSkeptic helps maintainers
find the gaps a busy stranger sees in the first 30 seconds: unclear promises,
missing proof, fragile quickstarts, weak trust signals, and launch plans that
attract drive-by reactions instead of real users.

It is a zero-dependency local scanner, a read-only browser preview, plus an
agent skill for evidence-based review. Both scanners report visible
launch-surface signals without changing the target repository. The skill adds
a cold-visitor test, a safe first-run check, and an honest seven-day feedback
plan.

![ShipSkeptic preflight output rendered from a real local run](docs/preflight-demo.svg)

**Browser preview:** <https://forrestsweet.github.io/shipskeptic/>. Enter a
public `owner/repository` or GitHub URL to inspect 13 launch-surface signals in
the browser. The preview uses GitHub's public API anonymously (60 requests per
hour per IP), reads selected files as inert text, and never executes target
code. It cannot read local git tags, private repositories, or file history, so
the local Python scanner remains the more complete check.

Choose **See a real example report** on the page to score the repository's
bundled 32/100 fixture locally in the browser without a GitHub API request.

## Why ShipSkeptic

Maintainers often describe a project in terms of how it was built. A new visitor
needs the opposite: what it does, who it helps, how to try it, and why the claim
is credible. ShipSkeptic turns that gap into a short, reproducible audit.

It is deliberately narrow:

- It scores **launch-surface evidence**, not product quality or honesty.
- The local scanner makes no network requests; the browser preview only reads
  selected public files through the GitHub API. Neither executes a target
  repository's commands.
- It names concrete missing evidence instead of offering generic marketing advice.
- It recommends real feedback and useful follow-ups, not bots, follow trains, or
  purchased engagement.

## Quickstart

ShipSkeptic needs Python 3.9 or newer and no third-party packages. For a local
checkout:

```bash
python3 scripts/preflight.py .
python3 scripts/preflight.py /path/to/your/repository
python3 scripts/preflight.py . --json
python3 scripts/preflight.py . --min-score 90
```

The Markdown report is written to standard output. `--json` emits the same
signals as machine-readable JSON. `--min-score N` exits with status `1` when
the surface score is below `N`, which makes it usable as a non-destructive check.

Run the project's own verification:

```bash
python3 -m unittest discover -s tests -v
node --test tests/site.test.mjs
```

The 332-test Python suite covers the local scanner, CLI, GitHub Action,
redaction, and fixtures. CI runs it on Ubuntu Python 3.9-3.13 and runs the
platform-independent subset plus native fail-closed checks on Windows Python
3.13; tests that require POSIX root-anchored reads are skipped there. The
144-test Node suite covers the browser audit engine, latest-request
coordination, and GitHub API client with mocked responses; it needs Node.js 20
or newer and no packages.

## Use as a GitHub Action

Run the read-only preflight on a pull request and publish its result to the
workflow job summary:

```yaml
name: launch-preflight

on:
  pull_request:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  preflight:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - id: shipskeptic
        uses: forrestsweet/shipskeptic@v0.4.44
        with:
          path: "."
          min-score: 90
      - name: Show the measured score
        env:
          SCORE: ${{ steps.shipskeptic.outputs.score }}
          VERDICT: ${{ steps.shipskeptic.outputs.verdict }}
        run: |
          printf 'ShipSkeptic: %s/100 - %s\n' "$SCORE" "$VERDICT"
```

The action has two inputs: `path` (default `.`) and `min-score` (default `90`).
It exposes `score` and `verdict` outputs. The Markdown report is written to
`$GITHUB_STEP_SUMMARY`; the action never writes to the checked-out repository
or needs network access.

## What it checks

The score sums 13 deterministic checks for a maximum of 100 points:

| Area | Evidence sought | Points |
| --- | --- | ---: |
| Clarity | Root README with a plain-language overview | 10 |
| Clarity | At least three scannable Markdown headings | 6 |
| First win | Setup/start section with a shell block | 8 |
| First win | A copy-paste command in the README | 8 |
| Proof | A non-badge visual, demo, or playground URL | 10 |
| Proof | Tests or a documented verification command | 10 |
| Proof | A GitHub Actions workflow with an executable step | 8 |
| Trust | Recognized license text | 10 |
| Clarity | Standard manifest or skill metadata with name and description | 8 |
| Trust | Contribution route | 6 |
| Trust | Support and private security route | 6 |
| Trust | Changelog, releases file, or git tag | 5 |
| Trust | `.gitignore` and `.editorconfig` | 5 |

License detection recognizes common OSI-approved families including MIT, ISC,
BSD, Apache, MPL, GPL, LGPL, AGPL, EPL, Boost, Artistic, Zlib, and Unlicense.
It identifies AGPL, LGPL, Apache, MPL, EPL, Boost, and Artistic versions
only when the text states one.

Project metadata is read without executing target code. Supported sources
include `SKILL.md` frontmatter, `package.json`, `pyproject.toml`,
`Cargo.toml`, `composer.json`, root `plugin.json`, plugin manifests,
`setup.cfg`, and literal metadata in `setup.py`. An incomplete root manifest
remains partial credit and does not override a complete standard root manifest.
Nested metadata files are ignored for scoring unless they are an explicit
`.codex-plugin/plugin.json`, `.github/plugin/plugin.json`,
`.plugin/plugin.json`, or `.claude-plugin/plugin.json` path. When no supported
root manifest exists, the report names how many nested manifests were ignored
and the first such path so the suggested fix is actionable.

The support route also recognizes the six exact README heading titles
`Support`, `Security`, `Help`, `FAQ`, `FAQs`, and `Getting Help`, and accepts explicit
manifest destinations: `project.urls` or `tool.poetry.urls` fields such as
`Issues` in `pyproject.toml`, `bugs` in `package.json`, and `support` fields in
`composer.json`. The report names only the manifest and matching section or
field, never the URL itself.

Read the full [rubric](skills/shipskeptic/references/rubric.md) for
partial-credit rules and the P0/P1/P2 interpretation used by a reviewer.

## Use it as an agent skill

The installable package is in `skills/shipskeptic/`. Its `SKILL.md`, deterministic
helper under `scripts/`, and review references are self-contained so an agent
can install that folder on its own. The root `SKILL.md` and
`scripts/preflight.py` remain compatibility entry points for existing links and
commands.

Clone the repository and copy the packaged skill into the skills directory used
by your agent. For Codex:

```bash
mkdir -p ~/.codex/skills
git clone --depth 1 https://github.com/forrestsweet/shipskeptic.git /tmp/shipskeptic-src
cp -r /tmp/shipskeptic-src/skills/shipskeptic ~/.codex/skills/shipskeptic
```

Then ask the agent to review a repository with ShipSkeptic. The workflow is:

1. Establish the audience and promised outcome.
2. Run the mechanical preflight.
3. Replay the README as a cold visitor.
4. Rehearse the safest available first-run path.
5. Audit central claims against inspectable evidence.
6. Prioritize P0, P1, and P2 findings.
7. Design a small, honest launch and feedback loop.
8. Recheck resolved findings after edits.

Verdicts follow open findings: any open P0 means `NO-GO`; no open P0 but an
open P1 means `GO WITH FIXES`; no open P0 or P1 means `GO` only when central
claims and first-use evidence are accessible, otherwise use `INCOMPLETE`.
Open P2 findings are optional polish. A review that only inspected files
safely without executing commands is not automatically blocked. The mechanical
surface score and its verdict phrase never override that rule; a `95/100`
score with an open P0 finding is still `NO-GO`.

The skill is read-only by default and does not message users, publish content,
edit another repository, or claim a test passed without observing it.

## Example review

The [sample report](examples/sample-report.md) shows an authentic scan of the
small incomplete fixture in `examples/sample-incomplete-repo/`. Run the same
check locally:

```bash
python3 scripts/preflight.py examples/sample-incomplete-repo
```

The fixture is intentionally incomplete. Its low score demonstrates that
missing evidence is visible instead of being smoothed over by a pleasant score.

## Interpreting the score

| Score | Surface verdict | Meaning |
| ---: | --- | --- |
| 90-100 | Launch-ready surface | Most inspectable launch signals are present. Claims still require review. |
| 75-89 | Close; proof gaps remain visible | The project is understandable, but one or more trust or proof gaps remain. |
| 55-74 | Useful project, weak launch surface | Substance may exist, but a cold visitor cannot verify or use it easily. |
| 0-54 | Not ready for a cold visitor | The first-use and trust surface has major gaps. |

A high score cannot excuse a false claim, a broken first run, an unsafe setup, or
an absent license. A low score does not prove that the underlying product is
bad. Use the report as a map of visible evidence, then inspect and test.

## Security and privacy

Both modes are read-only and treat repository contents as untrusted text:

- The local Python scanner makes no network requests. It reads local files
  without importing or executing target code, ignores symbolic links while
  collecting files, and reads at most 512 KB from each relevant text file.
- Local file contents are read only through root-anchored directory handles
  with `O_DIRECTORY` and `O_NOFOLLOW`. On platforms without those guarantees,
  the Python scanner exits with status `2`: target file contents are not read,
  no score is emitted, and the report directs the reviewer to perform the
  manual rubric checks instead. The browser preview remains available when its
  public-API workflow is appropriate.
- The browser preview fetches public repository metadata, the default-branch
  tree, and selected text files from `api.github.com` and
  `raw.githubusercontent.com`. It sends no repository credentials and never
  evaluates scripts, links, or commands found in target files.
- Both modes redact common token, password, authorization, and query-secret
  patterns before putting command text into evidence.
- The local Python scanner does not spawn subprocesses or invoke Git. It reads
  tag refs directly from `.git/packed-refs` and `.git/refs/tags`, using the
  same root-anchored, no-follow file reads as the rest of the scanner.

These safeguards reduce risk but do not make an untrusted repository harmless.
For a repository you do not trust, run the local tool in a disposable virtual
machine or container. Never place live credentials in a README command
example.

For a private vulnerability report, use the repository's
[GitHub security advisory form](https://github.com/forrestsweet/shipskeptic/security/advisories/new).
Do not include real secrets in a public issue.

## Contributing

Small, evidence-backed improvements are welcome. Read
[CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Helpful
contributions include:

- a minimal fixture that exposes a false pass or false failure;
- a deterministic check with a clear scoring rationale;
- a clearer explanation of an existing check;
- a bug report with a reproducible repository shape;
- documentation that helps a maintainer verify a finding.

Please do not add engagement automation, follower or star manipulation, mass
outreach, hidden sponsorship, or instructions for impersonating a human.

## Project stewardship

ShipSkeptic is maintained in public. AI tools may assist with implementation,
testing, and review; that assistance is disclosed rather than presented as
independent human endorsement. Reproducible scripts and tests, not authorship
theater, are the basis for trusting the code.

Version history is recorded in [CHANGELOG.md](CHANGELOG.md). The project is
available under the [MIT License](LICENSE).
