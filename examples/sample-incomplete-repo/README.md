# Tiny Ledger

Tiny Ledger is a local, zero-dependency command-line example for recording one
expense as JSON. It is the intentionally incomplete demonstration repository
used to show how ShipSkeptic surfaces missing launch evidence.

## Setup

Requires Python 3.9 or newer. There is nothing to install.

```bash
python3 tiny_ledger.py 18.50 food "Lunch"
```

The command prints one JSON object containing the amount, category, note, and
currency. Nothing is written to disk.

## Usage

```bash
python3 tiny_ledger.py 42 travel "Train ticket"
```

Pass a positive amount, a category, and a short note. This fixture deliberately
omits a license, tests, CI, contribution guidance, a support route, and release
history so that a scan demonstrates visible gaps.
