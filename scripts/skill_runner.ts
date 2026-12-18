import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
