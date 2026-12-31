# Example preflight report

This is the output from scanning `examples/sample-incomplete-repo/`. The
absolute local target path has been replaced with `<repository-root>` for
publication; every score, evidence entry, and suggestion is otherwise unchanged.

```markdown
# ShipSkeptic Preflight

**Target:** `<repository-root>/examples/sample-incomplete-repo`  
**Mechanical score:** **32/100** - Not ready for a cold visitor  
**Signals:** 4 pass, 0 warn, 9 fail

> This is a read-only surface scan, not a product-quality verdict. A reviewer must verify the claims and the first-run experience.

| Area | Signal | Result | Points | Evidence |
| --- | --- | --- | --- | --- |
| Clarity | README with overview | PASS | 10/10 | README.md |
| Clarity | Scannable README | PASS | 6/6 | README.md: 3 headings |
| First win | Quickstart section with command | PASS | 8/8 | README.md: Setup |
| First win | Copy-paste command | PASS | 8/8 | README.md: python3 tiny_ledger.py 18.50 food "Lunch" |
| Proof | Product visual or live demo | FAIL | 0/10 | No non-badge visual or demo URL detected |
| Proof | Verification path | FAIL | 0/10 | No tests or documented test command detected |
| Proof | CI workflow | FAIL | 0/8 | No GitHub Actions workflow found |
| Trust | Recognized license | FAIL | 0/10 | No license file found |
| Clarity | Project metadata | FAIL | 0/8 | No supported manifest or SKILL.md frontmatter found |
| Trust | Contribution path | FAIL | 0/6 | No CONTRIBUTING file or README section found |
| Trust | Support and security route | FAIL | 0/6 | No support, security, FAQ, or issue-template route found |
| Trust | Release evidence | FAIL | 0/5 | No changelog or git tags detected |
| Trust | Repository hygiene | FAIL | 0/5 | No .gitignore or .editorconfig found |

## Highest-leverage edits

1. **Recognized license** (-10 pts): Add an OSI-approved license that matches your intent.
2. **Verification path** (-10 pts): Add a small check that proves the main claim, or document how a visitor can verify it.
3. **Product visual or live demo** (-10 pts): Show the real result with one honest screenshot, GIF, or working demo.
4. **CI workflow** (-8 pts): Run tests or a build on pull requests and pushes.
5. **Project metadata** (-8 pts): Add standard metadata that a catalog or package manager can read.
6. **Contribution path** (-6 pts): Explain how to report bugs, propose changes, and run checks.
7. **Support and security route** (-6 pts): Tell users where to ask for help and how to report security issues privately.
8. **Repository hygiene** (-5 pts): Add .gitignore and .editorconfig to prevent accidental artifacts and style drift.
9. **Release evidence** (-5 pts): Tag the first usable release and record what changed.
```
