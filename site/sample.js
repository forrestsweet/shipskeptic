const SAMPLE_README = `# Tiny Ledger

Tiny Ledger is a local, zero-dependency command-line example for recording one
expense as JSON. It is the intentionally incomplete demonstration repository
used to show how ShipSkeptic surfaces missing launch evidence.

## Setup

Requires Python 3.9 or newer. There is nothing to install.

\`\`\`bash
python3 tiny_ledger.py 18.50 food "Lunch"
\`\`\`

The command prints one JSON object containing the amount, category, note, and
currency. Nothing is written to disk.

## Usage

\`\`\`bash
python3 tiny_ledger.py 42 travel "Train ticket"
\`\`\`

Pass a positive amount, a category, and a short note. This fixture deliberately
omits a license, tests, CI, contribution guidance, a support route, and release
history so that a scan demonstrates visible gaps.
`;

const SAMPLE_SOURCE = `#!/usr/bin/env python3
"""Print one small expense record as JSON."""

import argparse
import json


def main() -> int:
    parser = argparse.ArgumentParser(description="Record one expense as JSON.")
    parser.add_argument("amount", type=float, help="positive expense amount")
    parser.add_argument("category", help="short expense category")
    parser.add_argument("note", help="short description")
    parser.add_argument("--currency", default="USD", help="three-letter currency code")
    args = parser.parse_args()

    if args.amount <= 0:
        parser.error("amount must be greater than zero")

    record = {
        "amount": round(args.amount, 2),
        "category": args.category,
        "note": args.note,
        "currency": args.currency.upper(),
    }
    print(json.dumps(record, ensure_ascii=True, sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
`;

export const SAMPLE_TARGET = {
  owner: "forrestsweet",
  repo: "shipskeptic",
  fullName: "forrestsweet/shipskeptic/examples/sample-incomplete-repo",
  canonicalUrl:
    "https://github.com/forrestsweet/shipskeptic/tree/main/examples/sample-incomplete-repo",
  isExample: true,
};

export const SAMPLE_ANALYSIS = {
  metadata: { default_branch: "main" },
  files: ["README.md", "tiny_ledger.py"],
  contents: {
    "README.md": SAMPLE_README,
    "tiny_ledger.py": SAMPLE_SOURCE,
  },
  warnings: [],
};
