# Changelog

All notable changes to ShipSkeptic are documented here.

## 0.4.6 - 2026-12-31

- Corrected the README security boundary to state that the local Python
  scanner does not spawn subprocesses or invoke Git. Git tag refs are read
  directly from `.git/packed-refs` and `.git/refs/tags`.
- Added a documentation regression check tying the public subprocess claim to
  the scanner source.
- Expanded verification to 60 Python tests and 45 dependency-free Node tests.

## 0.4.5 - 2026-12-31

- Redacted authorization and auth assignments, Docker and Podman login
  passwords, nested shell substitutions, and continued credential arguments in
  Python and browser evidence.
- Anchored local reads to root-relative directories with no-follow checks so a
  parent-directory symlink swap cannot read files outside the repository.
- Replaced `git tag` subprocess calls with read-only parsing of
  `.git/packed-refs` and `.git/refs/tags`, avoiding lazy fetches and configured
  transports.
- Made control-character filename regression coverage portable to Windows.
- Added canonical, Open Graph, Twitter Card, and SoftwareApplication JSON-LD
  metadata to the public browser preview.
- Added a sitemap, crawler rules, and a 1200 by 760 PNG share card rendered
  from the existing verified preflight output.
- Expanded verification to 60 Python tests and 44 dependency-free Node tests.

## 0.4.4 - 2026-12-31

- Consumed complete compound shell credential arguments, including escaped
  whitespace and adjacent quoted fragments, in both scanners.
- Redacted the remaining command text when sensitive HTTP headers appeared,
  including authorization, proxy authorization, cookie, API key, and auth token
  headers.
- Redacted credentials attached directly to `curl -u` while keeping long
  options limited to `=` or whitespace boundaries.
- Hardened URI user-information redaction for apostrophes, repeated `@`
  characters, and long scheme-like inputs.
- Opened scanner inputs with nonblocking flags and rechecked the opened file
  type so a FIFO swap is rejected without blocking.
- Removed terminal control characters and bidirectional control characters
  from evidence and rendered Markdown in Python and browser output.
- Required title evidence before recognizing GPL so body-text mentions no
  longer create false positives or override other license titles.
- Expanded verification to 53 Python tests and 38 dependency-free Node tests.

## 0.4.3 - 2026-12-31

- Rejected nested angle brackets in Markdown image destinations, removing
  quadratic scanning on malformed repeated image openers in both scanners.
- Limited workflow `run` detection to step mappings under `jobs`, so settings
  such as `env.run` are not reported as executable commands.
- Added matching Python and browser regressions for hostile Markdown, reusable
  workflows, and environment keys named `run`.

## 0.4.2 - 2026-12-31

- Redacted URI user information for any scheme in Python and browser evidence,
  including token-only usernames, while preserving the scheme and host.
- Rejected symbolic links and changed file identities when reading scanner
  inputs so private files cannot enter report evidence through a filesystem
  race.
- Added isolated multi-scheme URI, file-replacement, and open-failure regression
  coverage.

## 0.4.1 - 2026-12-31

- Packaged the installable Agent Skill in `skills/shipskeptic/` with its
  references and deterministic preflight helper in one self-contained folder.
- Kept root `SKILL.md` and `scripts/preflight.py` as compatibility entry points
  for existing links and commands.
- Expanded verification to 42 Python tests and 31 dependency-free Node tests.

## 0.4.0 - 2026-12-31

- Recognized ISC, AGPL, LGPL, EPL, Boost Software License, Artistic, and Zlib
  texts in both the Python and browser scanners.
- Reported AGPL, LGPL, EPL, Boost, and Artistic versions only when stated by
  the license text.
- Prevented GPLv2 and GPLv3 references to LGPL or AGPL in their body text from
  overriding the license title, and prevented Boost texts from being reported
  as MIT.
- Expanded verification to 40 Python tests and 31 dependency-free Node tests.

## 0.3.2 - 2026-12-31

- Hardened credential redaction for comma-containing values, command-line
  basic authentication, and URL user information.
- Skipped special filesystem entries before collection and bounded reads to
  regular files only.
- Tightened Markdown and HTML image recognition so incomplete or malformed
  tags do not become product evidence.
- Parsed YAML frontmatter and TOML metadata values by type instead of treating
  empty collections, booleans, numbers, and blank block scalars as strings.
- Recognized relative executable paths such as `./scripts/demo.sh --help`.
- Required CI run steps to contain a Boolean-true YAML value or executable
  block content, and reported the workflow file that actually matched.
- Expanded verification to 39 Python tests and 30 dependency-free Node tests.

## 0.3.1 - 2026-12-31

- Hardened evidence redaction and Markdown/HTML escaping for secret-like
  arguments, hostile headings, images, links, and repository-controlled text.
- Fixed command and workflow detection so whitespace patterns cannot cross
  line boundaries or re-scan consumed input.
- Removed pathological regular-expression backtracking from Markdown heading,
  image, and URL parsing.
- Restricted metadata and license discovery to repository-root manifests,
  while preserving explicit `.codex-plugin/plugin.json` support.
- Required manifest name and description fields to be non-empty strings.
- Reported Apache and MPL versions only when the license text states one.
- Bounded local and browser text reads to the configured byte/character limit.
- Expanded verification to 32 Python tests and 24 dependency-free Node tests.

## 0.3.0 - 2026-12-31

- Added a browser preview that audits public GitHub repositories against the
  same 13 launch-surface checks.
- Added a read-only GitHub API client for public metadata, default-branch
  trees, and selected text files, with timeout and error handling.
- Added shareable `?repo=owner/repository` results, Markdown report copy,
  mobile layouts, and clear browser-mode limitations.
- Added 15 dependency-free Node tests covering scoring, parsing, API failures,
  truncation, and timeouts.
- Expanded CI to run both the Python and browser test suites.
- Added explicit public disclosure that AI tools assisted development and
  review.

## 0.2.1 - 2026-12-31

- Added read-only metadata detection for standard `setup.cfg` and `setup.py`
  projects without importing or executing their code.
- Recognized project-specific CLI examples in shell blocks while continuing
  to ignore assignment-only placeholder blocks.
- Added regression tests for both real-world false negatives.

## 0.2.0 - 2026-12-31

- Added a composite GitHub Action with configurable repository path and
  minimum score.
- Added `--github-summary` for Markdown job summaries and `--github-output`
  for reusable `score` and `verdict` outputs.
- Added runner-file tests, input bounds validation, and a workflow smoke test.

## 0.1.1 - 2026-12-31

- Fixed continuous integration for Python 3.9 by pinning that job to
  Ubuntu 22.04, where the interpreter is still available.
- Verified Python 3.10 through 3.13 on the current `ubuntu-latest` runner.

## 0.1.0 - 2026-12-31

- Added the zero-dependency, read-only preflight scanner.
- Added 13 deterministic launch-surface checks with Markdown and JSON output.
- Added the cold-visitor audit workflow, rubric, report template, and honest
  seven-day launch plan.
- Added redaction for secret-like command evidence and symbolic-link exclusion.
- Added unit tests, a sample fixture, CI, contribution guidance, and a private
  security reporting route.
