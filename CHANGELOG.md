# Changelog

All notable changes to ShipSkeptic are documented here.

## 0.4.45 - 2027-01-02

- Addressed four additional review findings on Awesome Copilot PR #7669 by
  bounding Markdown bracket searches at the next closing bracket or line
  break, preserving later inline images after a closed invalid image,
  accepting root-column issue-form body sequences while stopping at the next
  root key, and retaining an indentless workflow `steps` parent for
  runnable-step detection.
- Expanded verification to 336 Python tests (one host-specific skip) and
  retained 144 dependency-free Node tests; the self-audit remains 100/100.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.44 - 2027-01-02

- Addressed 13 additional review findings on Awesome Copilot PR #7669 by
  making reStructuredText reference parsing and indirect resolution linear and
  memoized, tracking long PowerShell function signatures linearly, parsing
  JavaScript and TypeScript function and method scopes without fixed signature
  bounds, requiring complete JavaScript assertion calls, validating issue-form
  body field types, bounding Markdown line-break lookups, dispatching visual
  checks by README format, caching reference-image destination validation,
  and documenting the evidence-redaction boundary.
- Tightened JavaScript and TypeScript scope handling for generic functions,
  object return types, anonymous generic functions, and nested
  default-parameter functions.
- Expanded verification to 332 Python tests (one host-specific skip) and
  retained 144 dependency-free Node tests; the self-audit remains 100/100.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.43 - 2027-01-02

- Addressed 12 review findings on Awesome Copilot PR #7669 with
  emit-before-descent directory traversal, constant-time live-descriptor
  tracking, a bounded reopen budget, distinct pytest and unittest filename
  discovery, zero-entry indented issue-template `contact_links`, bounded
  Markdown line-break searches, and Markdown reference-definition handling.
- Tightened reStructuredText demo URL targets, Markdown inline-image parsing,
  statically disabled workflow conditions, root license-file selection, and
  sanitized path-resolution failures; added regression coverage for every fix.
- Expanded verification to 325 Python tests (one host-specific skip) and
  retained 144 dependency-free Node tests; the self-audit remains 100/100.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.42 - 2027-01-02

- Addressed the remaining 13 review findings on Awesome Copilot PR #7669 with
  linear-time JavaScript runner and README destination scans, bounded
  descriptor use during deep directory traversal, sanitized argument-parser
  errors, focused and parameterized JavaScript runner support, caller-scope
  checks, async Rust test attributes, and guarded Python AST parsing.
- Tightened Python test-file discovery, issue-template content validation,
  Markdown/HTML image entity decoding, and escaped image opener handling.
- Expanded verification to 314 Python tests (one host-specific skip) and
  retained 144 dependency-free Node tests; the self-audit remains 100/100.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.41 - 2027-01-02

- Addressed 11 review findings on Awesome Copilot PR #7669 by redacting
  credential-shaped invalid targets and GitHub metadata paths, escaping
  workflow-command separators, and removing the unused command-output
  redaction path.
- Reworked anchored directory traversal to open each directory once while
  preserving no-follow and identity checks, and made PowerShell scope
  tracking, JavaScript runner parsing, Python inheritance checks, and
  Markdown reference handling linear or shared-pass.
- Tightened verification so module and pytest names require `test_*`,
  unittest inheritance includes local mixins, Go evidence requires
  `_test.go` plus a real `Test...(t *testing.T)` signature, and visible
  full, collapsed, and shortcut Markdown references resolve used demo URLs.
- Expanded verification to 304 Python tests (one host-specific skip) and
  retained 144 dependency-free Node tests; the self-audit remains 100/100.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.40 - 2027-01-02

- Aligned browser and Python parsing for HTML entities, reStructuredText inline
  rules, deep Python inheritance, nested JavaScript arrows, Ruby block
  comments, Go test signatures, and truncated test candidates.
- Tightened visual proof to require valid local image encoding and an image
  extension, require Markdown reference visuals to be used, and accept issue
  templates only when a direct template exists or a usable `contact_links`
  entry is present in an untruncated config.
- Sanitized report targets and long evidence paths before serialization.
- Clarified verdict precedence with `INCOMPLETE` when central claims or
  first-use evidence are inaccessible; a safe file-only review does not
  automatically block on an unexecuted command.
- Expanded verification to 298 Python tests (one host-specific skip) and 144
  dependency-free Node tests; the self-audit remains 100/100.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.39 - 2027-01-02

- Separated the cross-platform inline-literal rendering assertion from the
  POSIX-only anchored-read scan integration test so Windows Python 3.13 keeps
  parser coverage without invoking an unavailable root-anchored file read.
- Expanded verification to 287 Python tests and retained the 132 dependency-free
  Node tests; the self-audit remains 100/100.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.38 - 2027-01-02

- Hardened shell credential redaction across quote-aware redirections,
  `read` here-strings, declarations, arrays, positional parameters, indirect
  references, namerefs, and OpenSSL `-pass`, `-passin`, `-passout`, `-k`, and
  `-K` operands, including `env:` variable sources.
- Made Quickstart, runnable-command, heading, and Python CLI evidence fixed or
  sanitized so raw command operands, credentials, and repository markup cannot
  be reflected into reports.
- Reworked Markdown and reStructuredText rendering around comments, inline
  code, indented and unclosed fences, link destinations, HTML attributes, and
  tab-indented headings so hidden or decorative syntax cannot inflate scores.
- Tightened verification detection for Pester calls, Python AST aliases and
  inheritance, CommonJS files, Node `--test`/`--test-only`, Pester and PHP test
  structure, Rust inline tests, shell/Ruby/PHP heredocs, and additional
  argument-free runners while bounding hostile regex and assignment scans.
- Hardened loose Git tag metadata inspection with root-anchored no-follow
  reads and explicit warnings when tag paths cannot be safely inspected.
- Clarified that open P0/P1/P2 findings control the launch verdict and cannot
  be overridden by the mechanical surface score.
- Expanded verification to 286 Python tests (one host-specific skip) and 132
  dependency-free Node tests; the self-audit remains 100/100.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.37 - 2027-01-02

- Widened credential-name redaction to cover `credential` and `credentials`,
  decoded URL userinfo, percent-encoded query keys, and npm registry hosts with
  explicit ports.
- Tracked sensitive Bash arrays, alias bodies, and positional parameters so
  values remain redacted when referenced later.
- Redacted credentials in `mongo`, `mongosh`, `oc login`, `cqlsh`, common
  archive tools, `aws ssm put-parameter`, and Azure Key Vault secret writes,
  including their Python-module invocation forms.
- Fixed JavaScript regex-literal masking after control-flow parentheses and
  made repeated percent-encoded query-key and malformed Markdown destination
  scans linear.
- Neutralized GitHub Actions command separators in Markdown reports and
  escaped invalid-target stderr and Markdown code-span evidence.
- Expanded verification to 268 Python tests (one host-specific skip) and 118
  dependency-free Node tests; the self-audit remains 100/100.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.36 - 2027-01-02

- Redacted URL `auth` and `subscription-key` query values and whole
  `dotnet user-secrets set` commands while leaving `dotnet user-secrets list`
  readable.
- Recognized every `gh secret set` body and stdin form, including `--body -`,
  attached or clustered short options, variables, process substitution, and
  explicit body values that should not erase an independent pipeline producer;
  `--body` values are redacted in command evidence.
- Associated shell comments and multiline pipelines with the right command so
  secret-bearing producers remain redacted without hiding unrelated text.
- Measured README overview length from rendered text, removing Markdown and RST
  link destinations, reference definitions, emphasis markers, and HTML tags so
  long URLs cannot inflate the overview score.
- Counted inline commands outside Quickstart as runnable, capped `cmd` fenced
  block evidence at `[REDACTED]`, and reported truncated test files as `warn/0`
  instead of claiming no tests exist.
- Required README support routes to use one of the six exact heading titles:
  `Support`, `Security`, `Help`, `FAQ`, `FAQs`, or `Getting Help`.
- Escaped `::` and stripped control characters from CLI repository-access
  errors before writing to stderr.
- Hardened the browser reader to stop and cancel oversized response streams at
  the byte limit, preserve valid UTF-8 prefixes, and surface `truncatedFiles`
  plus an aggregate warning to the audit.
- Expanded verification to 260 Python tests (one host-specific skip) and 112
  dependency-free Node tests; the self-audit remains 100/100.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.35 - 2027-01-02

- Redacted percent-encoded sensitive URL query keys while preserving existing
  plaintext URL query redaction.
- Hardened npm auth-token option boundaries, shell `+=` credential assignments,
  sourceless sensitive `read` variables, and `chpasswd` or truthy
  `passwd --stdin` pipeline sources.
- Tightened verification evidence: empty Python test classes no longer count,
  JavaScript regex literals hide embedded test markers, and PHP tests require a
  real method, an `@test` docblock, or a case-correct test filename.
- Escaped `::` in raw CLI `--json` output so evidence cannot form GitHub
  workflow commands, while parsed JSON restores the original text.
- Documented the recognized README support headings: `Support`, `Security`,
  `Help`, `FAQ`/`FAQs`, and `Getting Help`.
- Expanded verification to 254 Python tests (one host-specific skip) and 105
  dependency-free Node tests; the self-audit remains 100/100.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.34 - 2027-01-02

- Expanded URL credential redaction to Azure `code` parameters and traced
  sensitive userinfo and query values back to their shell assignments.
- Recognized `read` here-string assignments, credential assignments after
  leading declaration operands, indirect `${!NAME}` references, and
  `declare -n` nameref aliases.
- Fixed credential detection for Redis `--quoted-input`, clustered HTTPie auth
  options, and bounded hostile xargs marker probes.
- Avoided full credential-context parsing for Quickstart sections with no
  runnable command, and corrected Ruby parenthesis-free test definitions,
  RST inline delimiters, and prerequisite prose around inline test commands.
- Expanded verification to 245 Python tests (one host-specific skip) and 98
  dependency-free Node tests; the self-audit remains 100/100.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.33 - 2027-01-02

- Redacted quoted and unquoted sensitive HTTP header values while preserving
  surrounding quotes, and recognized Redis `-x AUTH` credentials supplied on
  standard input as connected pipeline secrets.
- Propagated shell assignments through `command`, `sudo`, `env`, `time`,
  `timeout`, `nohup`, `exec`, and `xargs` wrappers, including nested parameter
  references such as `${OTHER:-$LOGIN}` and `${OTHER:-${LOGIN}}`.
- Shared bounded inline command context across Quickstart and runnable-command
  checks, kept full root README credential context across sections, and ignored
  `.tox` and `.nox` directories during discovery.
- Expanded verification to 233 Python tests (one host-specific skip) and 98
  dependency-free Node tests; the self-audit remains 100/100.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.32 - 2027-01-01

- Hardened credential redaction for OpenSSL `-K` keys and `-k` stdin
  sources, HTTPie stdin auth values, console-prompt assignments, and
  `local` shell declarations.
- Preserved credential taint across separate fenced shell blocks in a
  Quickstart while making shell-variable reference scans and C++ raw-string
  lookups bounded on hostile input.
- Tightened Python test recognition in both scanners, rejected malformed
  visual URLs and `.lock` Git refs, and ignored prerequisite prose around
  inline Markdown and reStructuredText commands.
- Expanded verification to 228 Python tests (one host-specific skip) and 98
  dependency-free Node tests; the self-audit remains 100/100.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.31 - 2027-01-01

- Recognized common release-history documents such as `CHANGES.md`,
  `HISTORY.md`, `NEWS.rst`, and `RELEASE_NOTES.md` when they live at the
  repository root or under `doc/` or `docs/`.
- Aligned the browser preview with the Python scanner so documentation from
  nested dependencies or source directories cannot satisfy release evidence.
- Re-scanning `psf/requests` at commit `c184a0aa` increased its score from
  92/100 (11 pass, 1 warn, 1 fail) to 97/100 (12 pass, 1 warn, 0 fail), with
  root `HISTORY.md` as the release evidence.
- Expanded verification to 223 Python tests and 98 dependency-free Node tests.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.30 - 2027-01-01

- Recognized explicit support links in `pyproject.toml` URL tables,
  `package.json` `bugs` fields, and `composer.json` `support` fields as
  evidence for the support and security route check.
- Reported only the manifest path and matching section or field name, never
  the URL value, so links containing credentials or tokens cannot leak into
  reports.
- Kept the Python scanner and browser preview behavior aligned and collected
  root `composer.json` files in the browser preview.
- Expanded verification to 223 Python tests and 97 dependency-free Node tests.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.29 - 2027-01-01

- Redacted additional command-specific credentials, including `ssh-keygen -P`,
  curl certificate options, Redis `AUTH` operands, `zip`/`unzip -P`,
  `htpasswd -b`, and `vault login`.
- Recognized stdin aliases and command substitutions in curl config, header,
  and credential options, plus `kubectl --from-file` and Docker/Podman secret
  inputs.
- Propagated shell-variable taint through `readonly`, `declare`, `typeset`,
  `env`, and OpenSSL `env:NAME` password sources while keeping hostile-input
  scans bounded.
- Retained complete Quickstart block context when redacting evidence and
  recognized `rspec`, `phpunit`, `tox`, and `nox` as verification runners.
- Expanded verification to 221 Python tests and 95 dependency-free Node tests.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.28 - 2027-01-01

- Parsed CommonMark four-space indented code blocks in Markdown READMEs,
  including tab-expanded indentation and internal blank lines, while preserving
  paragraph-continuation boundaries.
- Filtered generated documentation theme and template HTML paths out of visible
  proof evidence, while retaining real image/video assets and explicit demo
  preview pages.
- Kept Python CLI and browser audit behavior in parity for Markdown block
  masking, Quickstart extraction, verification commands, first-paragraph
  discovery, and proof-asset selection.
- Expanded verification to 215 Python tests and 95 dependency-free Node tests.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.27 - 2027-01-01

- Covered curl config stdin aliases (`-`, `/dev/stdin`, and `/dev/fd/0`) in
  separate, attached, and equals-form `--config`/`-K` options.
- Redacted shell parameter modifiers such as `${LOGIN:-fallback}` without
  matching longer variable names, and fixed Rust character matching without
  slicing the remaining source.
- Made strict directory traversal fail closed when a directory disappears,
  is replaced, or is not a directory, and verified checked-walk prefix
  identities.
- Retained file device and inode identities from discovery through strict
  reads, including test-candidate reads, while preserving the existing
  descriptor-status helper contract.
- Parsed nested block comments in Rust, Kotlin, and Swift so commented test
  markers do not earn verification credit.
- Parsed RST double-backtick Quickstart inline literals, filtered candidates,
  and ordered block and inline evidence linearly.
- Shared Quickstart heading boundaries across Markdown and RST, accepting
  installation, setup, first-run, getting-started, and quickstart variants
  without matching uninstall or identifier prefixes.
- Resolved Markdown full, collapsed, and shortcut reference images with
  normalized first-definition-wins labels, angle-bracket destinations,
  badge filtering, and file or URL verification.
- Expanded verification to 213 Python tests and 93 dependency-free Node tests.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.26 - 2027-01-01

- Bound the browser preview to the latest initiated analysis. A new analysis,
  bundled example, or invalid replacement input now cancels and ignores older
  work instead of letting stale results, errors, loading text, or button state
  overwrite the current interaction.
- Added dependency-free tests for superseding, cancellation, and stale-request
  completion, bringing the Node suite to 93 tests.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.25 - 2027-01-01

- Avoided a redundant command-segmentation pass when substitution redaction
  leaves the command text unchanged.
- Replaced the brittle four-second wall-clock assertion for large shell
  variable workloads with deterministic binary-search lookup bounds and a
  broader elapsed-time safety cap, restoring CI on slower runners.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.24 - 2027-01-01

- Redacted literal OpenSSL `-k` passwords, Azure and Twine connection strings,
  and complete `cargo login` and `snyk auth` arguments.
- Connected xargs credential pipelines by comparing all replacement sentinels,
  generated bounded per-reference shell sentinels with fail-closed fallback,
  and handled `export LOGIN=...` and mixed credential variable references.
- Kept `gh secret set` environment options sensitive, replaced quadratic
  assignment-range lookup with ordered bounds, and capped shell variable
  references at 4,096.
- Restricted support and release evidence filenames to documentation
  extensions, ignored Python string and comment test markers, decoded local
  image paths strictly, and preserved specific `packed-refs` warnings for
  unreadable, truncated, symlinked, and external gitdir metadata.
- Pointed unsupported anchored-read errors to `references/rubric.md`.
- Expanded verification to 203 Python tests and 91 dependency-free Node tests.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.23 - 2027-01-01

- Kept password-stdin credential redaction connected across nested shell
  substitutions, including process substitution, command substitution, and
  nested `sh -c` consumers, so the upstream producer is redacted as well.
  Verified ordinary nested substitutions remain visible.
- Expanded verification to 198 Python tests and 91 dependency-free Node tests.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.22 - 2027-01-01

- Split inline Quickstart coverage so parser assertions continue running on
  Windows while the scan integration test uses the repository's existing
  platform guard for POSIX root-anchored reads.
- Expanded verification to 197 Python tests and 91 dependency-free Node tests.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.21 - 2027-01-01

- Failed closed when a discovered repository file disappears, changes type,
  changes identity, or cannot be read during a strict anchored scan, while
  treating a missing `.git/packed-refs` as absent rather than an access error.
- Redacted credentials carried through shell variable assignments, aliases,
  references, and nested `sh -c` commands; added stdin credential propagation
  for curl config input, GitHub secret bodies, Docker/Podman secret creation,
  and OpenSSL file-descriptor password sources; and redacted `sqlcmd -P` and
  `--password` values without treating lowercase `-p` as sensitive.
- Prevented xargs sentinel collisions from hiding connected secrets, made
  many closed shell groups scan without quadratic degradation, and preserved
  case-sensitive option matching for tools such as `sqlcmd`.
- Ignored comments, string literals, raw strings, and triple-quoted content
  when recognizing test markers across supported source languages.
- Distinguished inline code from shell blocks, rejected version requirements
  and bare prose verbs as runnable commands, and accepted real inline
  Quickstart commands with their usual credential redaction.
- Measured README overview length from visible text after removing large
  hidden HTML comments, avoided treating `python 3.9` prose as a command, and
  expanded verification to 196 Python tests and 91 dependency-free Node tests.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.20 - 2027-01-01

- Removed overlapping secret-name prefixes so long non-secret options scan
  linearly, and redacted complete sensitive header values inside enclosing
  quoted operands without repeating redaction on later passes.
- Failed closed for shell negation and `cmd`, `powershell`, and `pwsh`
  wrappers; added CMD caret escapes, inline shell comment boundaries, versioned
  Python executables, HTTPie/MongoDB/Kubernetes credential options, and
  password-stdin propagation for Docker/Podman secret creation, GitHub CLI
  token login, and OpenSSL stdin password sources.
- Required executable test markers for Java, Kotlin, C#, and Swift, limited
  `CONTRIBUTING` recognition to documentation extensions, accepted redacted
  inline commands within their own Quickstart section, and used a bounded
  prefix when checking oversized test candidates.
- Expanded verification to 185 Python tests and 91 dependency-free Node tests.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.19 - 2027-01-01

- Expanded credential redaction for password-like environment names and
  options, `npm --otp`, OpenSSL password arguments, `ssh-keygen -N`,
  `helm registry login -p`, and `python -m twine`; preserved redaction across
  `xargs` replacement markers and shell comments between pipeline stages.
- Made reStructuredText comment handling and literal-marker scanning linear
  while keeping real directives visible, prevented import-only Python test
  files from earning verification credit, and allowed multiline fallback
  commands to be selected and redacted as complete logical commands.
- Failed closed when oversize README files exceed the safe read limit instead
  of emitting an incomplete report, with explicit error output and exit status
  `2`.
- Expanded verification to 172 Python tests and 91 dependency-free Node tests.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.18 - 2027-01-01

- Expanded credential redaction for `SECRET_KEY_BASE`, Slack, OpenAI,
  Stripe, GitLab, and dotted AWS configuration keys; failed closed for `eval`,
  multiline `sh -c` operands, `sshpass` default or descriptor stdin, and
  boolean `helm --password-stdin`; preserved credential redaction across shell
  continuations and before Quickstart evidence prefixes are added.
- Replaced repeated shell-continuation, inline-code, and sibling-section
  rescans with linear state tracking so hostile Markdown can no longer drive
  quadratic evidence generation.
- Treated repository content as untrusted evidence in the bundled skill,
  required exact contribution-heading word boundaries, limited release files
  to the repository root and documentation directories, recognized Go, C#,
  and Swift test conventions plus executable basenames, and warned without
  echoing content when `.git/packed-refs` is truncated.
- Expanded verification to 162 Python tests and 91 dependency-free Node tests.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.17 - 2027-01-01

- Gated only tests that require POSIX root-anchored reads on unsupported
  hosts, while keeping parser, redaction, CLI validation, and fail-closed tests
  enabled.
- Added Windows Python 3.13 to CI for the platform-independent test suite and
  native fail-closed checks, skipped the scanner self-check on hosts where the
  documented manual rubric applies, and expanded verification to 150 Python
  tests and 91 dependency-free Node tests.
- Validated required GitHub summary and output environment variables before
  scanning so CLI configuration errors remain actionable on every platform.
- Kept the bundled skill's verification instructions concise and
  implementation-independent.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.16 - 2027-01-01

- Aligned the local Python scanner and browser analyzer across credential
  boundaries, value-only HTTP header redaction, sensitive argument names,
  `twine`, `az`, Windows `curl`, AWS configuration, `sshpass`, and grouped or
  nested shell commands.
- Made directory walking iterative under narrow descriptor limits and expanded
  anchored-read tests to deeply nested repository paths.
- Kept Markdown, reStructuredText, inline code, HTML comments, and unclosed
  fences consistent when detecting demo URLs, product visuals, Quickstart
  commands, and documented test commands.
- Required test commands to appear in executable examples, recognized
  `composer.json` and `UNLICENSE`, accepted all documented root and plugin
  manifest paths, and excluded logo, avatar, contributor, and known status
  images from product proof.
- Expanded verification to 149 Python tests and 91 dependency-free Node tests.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.15 - 2027-01-01

- Failed closed for `env -S` and `--split-string` invocations, including
  connected password-stdin input producers.
- Redacted positional operands consumed by shell command strings, decoded
  sensitive `curl` and proxy headers, decoded Docker and Podman login
  subcommands, and Boolean forms of `--password-stdin`.
- Preserved credential propagation across grouped intermediate pipeline stages
  such as `| { cat; } |`.
- Recognized `.github/plugin/plugin.json`, `.plugin/plugin.json`, and
  `.claude-plugin/plugin.json` alongside the existing supported plugin manifest
  paths and aligned metadata guidance.
- Required unlabeled and `console` Quickstart fences to contain a known command
  or an explicit prompt prefix, while retaining permissive matching for
  explicitly shell-labeled blocks.
- Expanded verification to 142 Python tests and 81 dependency-free Node tests.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.14 - 2027-01-01

- Pinned the repository root descriptor for the full local scan and made the
  directory walker iterative, preventing ancestor symlink swaps from redirecting
  reads and keeping descriptor use bounded in wide repository trees.
- Replaced overlapping TOML assignment scans and rescanning quote/identifier
  paths with linear parsing so hostile README and manifest content cannot stall
  evidence generation.
- Expanded shell credential redaction for arbitrary npm registries, decoded
  environment assignments, decoded MySQL/MariaDB attached passwords, `sshpass`,
  `exec` wrappers, GitHub CLI token login, unresolved pipeline sinks, shell
  groups, and wrapped password-stdin children.
- Recognized valid Markdown Setext headings while excluding thematic breaks,
  lists, indentation, block quotes, and fenced examples; excluded HTML comments,
  fenced bodies, and unclosed blocks from prose and visible-proof evidence while
  preserving reStructuredText image and figure detection.
- Restricted test-file shortcuts to executable code extensions, documented every
  scanner partial-credit value and verdict threshold for evidence-only manual
  scoring, and expanded verification to 134 Python tests and 81 dependency-free
  Node tests.
- Prepared with Codex/OpenAI assistance, with changes reviewed and verified
  before release.

## 0.4.13 - 2026-12-31

- Expanded local and browser shell parsing with bounded nesting, quoted and
  ANSI-C argument handling, wrapper traversal, continuation and redirection
  support, and additional curl, wget, cookie, and nested pipeline redaction.
- Added shared Markdown fence parsing for tilde fences, matching fence lengths
  and characters, and info-line languages, plus README `.markdown` and `.rest`
  name support in both scanners and browser content selection.
- Parsed reStructuredText headings, code blocks, literal blocks, first
  paragraphs, quickstart sections, and image directives in the browser audit.
- Tightened license, contributing, support, test-file, and metadata boundaries,
  including TOML multiline strings, array tables, leading quickstart
  assignments, and non-code fixture exclusion.
- Excluded HTML badge markers, additional badge hosts, Azure Pipelines status
  APIs, and repository hosts from live-demo evidence.
- Bounded browser test-file reads to 24 candidates, reported omitted test
  files, and expanded verification to 114 Python tests and 81 dependency-free
  Node tests.

## 0.4.12 - 2026-12-31

- Reported the count and first path of ignored nested manifests when a
  repository has no supported root manifest, instead of suggesting that a
  project with nested npm or plugin metadata has no metadata at all.
- Clarified that nested metadata does not earn credit and that a supported
  manifest must be at the repository root, except for the explicit
  `.codex-plugin/plugin.json` path.
- Expanded verification to 106 Python tests and 72 dependency-free Node tests.

## 0.4.11 - 2026-12-31

- Redacted npm registry auth settings outside `npm` commands, signed URL query
  credentials, Redis CLI passwords, and curl option clusters in both scanners.
- Decoded quoted and escaped shell words before option detection, recursively
  inspected shell and timeout wrapper commands, and failed closed on unknown
  wrapper syntax.
- Kept password-stdin pipeline redaction connected across shell grouping and
  newline continuations after a pipe, including quoted `--password-stdin`.
- Distinguished the cross-platform manual workflow from the bundled scanner's
  root-anchored no-follow read requirement and exit status `2` on unsupported
  hosts.
- Expanded verification to 105 Python tests and 71 dependency-free Node tests.

## 0.4.10 - 2026-12-31

- Expanded credential-name coverage for signing, encryption, secret, PGP, and
  MySQL password variables while preserving the unrelated `--author` option.
- Redacted attached `curl` sensitive headers, separate or equals-form npm
  `_authToken` settings, and credentials inside nested command substitutions.
- Replaced command-prefix regex parsing with quoted shell-word handling so
  wrapper options such as `sudo -u root` are not mistaken for credentials and
  ambiguous shell syntax fails closed.
- Kept file-descriptor redirections inside their connected command pipeline and
  stopped treating `2>&1` as a command separator.
- Anchored directory collection against directory swaps, recursively skipped
  dependency and cache directories, and rejected test support files, fixtures,
  and non-code test artifacts.
- Shared badge and status URL exclusions across demo URLs, Markdown images,
  and HTML images, including Travis, CircleCI, Codecov, Coveralls, and AppVeyor.
- Reset TOML metadata at `[[array-table]]` boundaries and added deterministic
  parsing for reStructuredText headings, code blocks, literal blocks, first
  paragraphs, and quickstart sections.
- Restricted release evidence to documentation-style changelog or releases
  files and failed closed with exit code 2 when a platform cannot provide
  root-anchored no-follow reads.
- Expanded verification to 95 Python tests and 61 dependency-free Node tests.

## 0.4.9 - 2026-12-31

- Hardened Python and browser credential redaction for prefixed environment
  names, ordinary POSIX and ANSI-C quoting, PowerShell/backtick ambiguity,
  process substitutions, quoted command separators, and pipelines feeding
  Docker or Podman `--password-stdin`.
- Redacted README command evidence before adding the filename prefix, replaced
  quickstart heading regex parsing with a linear scanner, and fixed the inner
  TOML cursor so empty fields cannot stall a manifest scan.
- Excluded badge assets from live-demo detection using parsed host and path
  components, and required word boundaries for support and security headings.
- Removed unanchored file-read fallbacks: the local Python scanner now fails
  closed for content and anchored directory walks when `dir_fd`, `O_DIRECTORY`,
  or `O_NOFOLLOW` guarantees are unavailable.
- Skipped file-symlink fixtures on Windows, where creating symlinks requires
  elevated privileges or Developer Mode.
- Expanded verification to 81 Python tests and 61 dependency-free Node tests.

## 0.4.8 - 2026-12-31

- Hardened credential redaction in Python and browser evidence for
  command-specific options, URI user information, container logins, database
  passwords, and deeply nested shell input.
- Tightened evidence boundaries so badges, partial demo terms, nested
  workflows, fixture files, third-party license notices, unrelated support
  files, and commands from later README sections do not create false passes.
- Anchored local reads and fallback directory checks, rejected followed
  symbolic links and replaced parents, and warned when `.git` points to an
  external git directory.
- Required accepted metadata sections, normalized line-wrapped ISC license
  text, and bounded malformed JSON handling without crashing either scanner.
- Clarified that the browser preview requires user initiation and explicit
  permission before repository information is sent to an external service,
  and updated the security policy to describe direct tag-ref reads without
  Git subprocesses.
- Expanded verification to 74 Python tests and 56 dependency-free Node tests.

## 0.4.7 - 2026-12-31

- Added a one-click bundled example to the browser preview so first-time
  visitors can inspect a real 32/100 report without entering a repository or
  spending an anonymous GitHub API request.
- Kept the example report generated by the same browser audit engine and
  covered its fixture parity with dependency-free tests.
- Expanded verification to 47 dependency-free Node tests.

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
