#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function renderFullPlaybook(payload) {
  const val = validateInput(payload || {});
  const out = [
    `# Playbook: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `Ready: ${val.ready} (${val.readinessPercent}%)`,
    "",
    "## Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((s, i) => {
    out.push(`${i + 1}. ${s.stepTitle}`);
    s.actions.forEach((a) => out.push(`   - ${a}`));
  });
  out.push("", "## Rules");
  SKILL_SPEC.rules.forEach((r) => out.push(`- ${r}`));
  return out.join("\n");
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
