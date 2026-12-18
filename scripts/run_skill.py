#!/usr/bin/env python3
"""Python runner and input validator for web-ssr-hydration-bug-fixer."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "018",
  "slug": "web-ssr-hydration-bug-fixer",
  "title": "Diagnosing and Fixing SSR Hydration Mismatches",
  "description": "Isolates and resolves Server-Side Rendering (SSR) hydration mismatches in React, Next.js, and Vue/Nuxt caused by non-deterministic values, browser-only globals, invalid HTML nesting, or timezone drift.",
  "category": "Frontend & Web Engineering",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Error Message & Component Trace",
      "detail": "Browser console hydration diff, React error code, or SSR framework stack trace."
    },
    {
      "field": "Affected Route / Component",
      "detail": "Files rendering the mismatched subtree and any shared layouts or providers."
    },
    {
      "field": "SSR Framework",
      "detail": "Next.js (App/Pages Router), Remix, Astro, or Nuxt version."
    },
    {
      "field": "Dynamic Data Sources",
      "detail": "Timestamps, currency/locale formatting, feature flags, or persisted client storage read during render."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Reproduce and Pinpoint the Mismatched Node",
      "actions": [
        "Compare the raw `curl` / View-Source SSR HTML against the hydrated client DOM in DevTools.",
        "Check React 18/19 hydration diff output to identify the exact element, attribute, or text node that diverged."
      ]
    },
    {
      "stepTitle": "Check for Invalid HTML Structure",
      "actions": [
        "Audit the component tree for illegal nesting: `<button>` inside `<button>`, `<a>` inside `<a>`, block elements inside `<p>`, or `<tr>` directly inside `<table>` without `<tbody>`.",
        "Fix semantic tags so the browser HTML parser builds the exact DOM tree React expects."
      ]
    },
    {
      "stepTitle": "Eliminate Non-Deterministic Render Values",
      "actions": [
        "Move `Date.now()`, `Math.random()`, `crypto.randomUUID()`, and `Intl` timezone-dependent formatting out of initial render or pass fixed server-computed props.",
        "Use React `useId()` for accessible IDs instead of random counters."
      ]
    },
    {
      "stepTitle": "Defer Client-Only State Safely",
      "actions": [
        "Use `useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot)` for reading `matchMedia`, `navigator.onLine`, or `localStorage` cleanly.",
        "For unavoidable client-only widgets, render a matching server/initial skeleton fallback and mount the client view in `useEffect` (or `suppressHydrationWarning` strictly on leaf text nodes like timestamps)."
      ]
    },
    {
      "stepTitle": "Verify Zero Console Warnings in Production Build",
      "actions": [
        "Run a production SSR build (`next build && next start`) and test both cold load and client navigation.",
        "Confirm zero hydration errors across different browser timezones and cleared/populated `localStorage`."
      ]
    }
  ],
  "rules": [
    "No `typeof window` Branching in JSX: never write `{typeof window !== 'undefined' && <ClientWidget />}`; use `useEffect` mounted state or `useSyncExternalStore`.",
    "Scoped `suppressHydrationWarning`: permitted only on single leaf elements whose text legitimately differs (e.g., `<time>`), never on container `<div>`s to hide bugs.",
    "HTML Validity Rule: validate suspect SSR HTML fragments for auto-closed `<p>` or missing `<tbody>` tags."
  ],
  "pitfalls": [
    "Slapping `suppressHydrationWarning` on a parent wrapper, masking broken event handlers and mismatched subtree reconciliation.",
    "Reading `window.innerWidth` during initial render to choose mobile vs. desktop JSX instead of using CSS media queries.",
    "Using `new Date().toLocaleTimeString()` without an explicit `timeZone` on both server (UTC) and client (local)."
  ],
  "checklist": [
    "Root-cause identification of the exact server/client DOM divergence.",
    "Fixed HTML nesting, deterministic props/IDs, or `useSyncExternalStore` client snapshot hook.",
    "Verified zero hydration warnings in both dev and production SSR builds.",
    "Regression test covering SSR HTML output vs. client hydration."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
