# Contributing to ShipSkeptic

Thank you for improving a small, evidence-focused tool.

## Good first contributions

- Add a minimal fixture that reproduces a scoring bug.
- Improve a check without widening its claim.
- Make a confusing finding easier to verify.
- Correct documentation that no longer matches behavior.

## Before opening a pull request

1. Run `python3 -m unittest discover -s tests -v`.
2. Run `python3 scripts/preflight.py . --min-score 95`.
3. Keep changes focused and explain the user-visible effect.
4. Add or update a test for every scoring change.
5. Update `CHANGELOG.md` when behavior changes.

The preflight is intentionally mechanical. New checks should be deterministic,
local, cheap to understand, and based on visible repository evidence. Do not
turn the score into a popularity signal or a claim of product quality.

## Bug reports

Include the failed expectation, the observed result, and the smallest repository
layout that reproduces it. Use synthetic content and never paste live tokens,
customer data, private repository contents, or personal information.

## Review style

Feedback should separate observed behavior from inference. Specific evidence
and a small reproducible example are more useful than a general preference.

## Security reports

Report vulnerabilities privately through the repository's
[security advisory form](https://github.com/forrestsweet/shipskeptic/security/advisories/new).
Do not open a public issue containing exploit details or real secrets.

## AI assistance

AI-assisted contributions are allowed. The contributor remains responsible for
accuracy, licensing, tests, and disclosure. Do not describe generated content
as independent human experience or endorsement.

## Out of scope

This project does not accept bots, engagement pods, follow-for-follow schemes,
bulk outreach, purchased stars or followers, fake testimonials, search
manipulation, or features that conceal automated participation from readers.
