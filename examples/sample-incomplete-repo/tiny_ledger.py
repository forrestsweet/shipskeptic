#!/usr/bin/env python3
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
