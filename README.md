# Diagnosing and Fixing SSR Hydration Mismatches (Chẩn đoán và Sửa lỗi SSR Hydration Mismatch)

> **Category / Danh mục:** Frontend & Web Engineering | **Repository:** `vbc-official/web-ssr-hydration-bug-fixer` | **License:** MIT

- **EN:** Isolates and resolves Server-Side Rendering (SSR) hydration mismatches in React, Next.js, and Vue/Nuxt caused by non-deterministic values, browser-only globals, invalid HTML nesting, or timezone drift.
- **VI:** **Chẩn đoán và Sửa lỗi SSR Hydration Mismatch** - Khoanh vùng và xử lý triệt để lỗi SSR hydration mismatch trong React, Next.js và Vue/Nuxt do giá trị không tất định, biến global trình duyệt, HTML lồng sai hoặc lệch múi giờ.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Diagnosing and Fixing SSR Hydration Mismatches** (**Chẩn đoán và Sửa lỗi SSR Hydration Mismatch**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Fixing React hydration warnings ('Text content does not match server-rendered HTML' or React #418/#423/#425 errors).
- Eliminating layout flashes or broken event listeners after SSR page load in Next.js, Remix, or Nuxt.
- Handling locale dates, `window.matchMedia`, `localStorage` themes, or third-party browser extensions that mutate DOM before hydration.
- Resolving invalid HTML nesting (e.g., `<p>` inside `<p>`, `<div>` inside `<tbody>`, nested `<a>` tags) that browsers auto-repair differently than SSR.

**Sample Prompts (EN / VI):**
- *"Use `web-ssr-hydration-bug-fixer` to execute Diagnosing and Fixing SSR Hydration Mismatches for my current project."*
- *"Áp dụng skill `web-ssr-hydration-bug-fixer` (Chẩn đoán và Sửa lỗi SSR Hydration Mismatch) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Diagnosing and Fixing SSR Hydration Mismatches."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- The initial client render MUST produce the exact same virtual DOM tree as the server render; defer browser-only divergences until after mount (`useEffect` or `useSyncExternalStore`).
- Never guard initial render with `typeof window !== 'undefined'` when it changes JSX output; that guarantees a hydration mismatch.
- Fix invalid HTML nesting at the source: browser HTML parsers auto-close or hoist malformed tags before React hydrates.
- Prefer CSS-only or pre-hydration `<script>` class injection (e.g., theme class on `<html>`) for visual preferences like dark mode to avoid flash-of-wrong-theme.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Error Message & Component Trace** | Browser console hydration diff, React error code, or SSR framework stack trace. |
| **Affected Route / Component** | Files rendering the mismatched subtree and any shared layouts or providers. |
| **SSR Framework** | Next.js (App/Pages Router), Remix, Astro, or Nuxt version. |
| **Dynamic Data Sources** | Timestamps, currency/locale formatting, feature flags, or persisted client storage read during render. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Error Message & Component Trace": "<Browser console hydration diff, React error code>",
  "Affected Route / Component": "<Files rendering the mismatched subtree and any s>",
  "SSR Framework": "<Next.js (App/Pages Router), Remix, Astro, or Nux>",
  "Dynamic Data Sources": "<Timestamps, currency/locale formatting, feature >"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Reproduce and Pinpoint the Mismatched Node
  - Compare the raw `curl` / View-Source SSR HTML against the hydrated client DOM in DevTools.
  - Check React 18/19 hydration diff output to identify the exact element, attribute, or text node that diverged.

### Step 2: Check for Invalid HTML Structure
  - Audit the component tree for illegal nesting: `<button>` inside `<button>`, `<a>` inside `<a>`, block elements inside `<p>`, or `<tr>` directly inside `<table>` without `<tbody>`.
  - Fix semantic tags so the browser HTML parser builds the exact DOM tree React expects.

### Step 3: Eliminate Non-Deterministic Render Values
  - Move `Date.now()`, `Math.random()`, `crypto.randomUUID()`, and `Intl` timezone-dependent formatting out of initial render or pass fixed server-computed props.
  - Use React `useId()` for accessible IDs instead of random counters.

### Step 4: Defer Client-Only State Safely
  - Use `useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot)` for reading `matchMedia`, `navigator.onLine`, or `localStorage` cleanly.
  - For unavoidable client-only widgets, render a matching server/initial skeleton fallback and mount the client view in `useEffect` (or `suppressHydrationWarning` strictly on leaf text nodes like timestamps).

### Step 5: Verify Zero Console Warnings in Production Build
  - Run a production SSR build (`next build && next start`) and test both cold load and client navigation.
  - Confirm zero hydration errors across different browser timezones and cleared/populated `localStorage`.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- No `typeof window` Branching in JSX: never write `{typeof window !== 'undefined' && <ClientWidget />}`; use `useEffect` mounted state or `useSyncExternalStore`.
- Scoped `suppressHydrationWarning`: permitted only on single leaf elements whose text legitimately differs (e.g., `<time>`), never on container `<div>`s to hide bugs.
- HTML Validity Rule: validate suspect SSR HTML fragments for auto-closed `<p>` or missing `<tbody>` tags.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Slapping `suppressHydrationWarning` on a parent wrapper, masking broken event handlers and mismatched subtree reconciliation.
- [!] Reading `window.innerWidth` during initial render to choose mobile vs. desktop JSX instead of using CSS media queries.
- [!] Using `new Date().toLocaleTimeString()` without an explicit `timeZone` on both server (UTC) and client (local).

### Verification Checklist
- [ ] Root-cause identification of the exact server/client DOM divergence.
- [ ] Fixed HTML nesting, deterministic props/IDs, or `useSyncExternalStore` client snapshot hook.
- [ ] Verified zero hydration warnings in both dev and production SSR builds.
- [ ] Regression test covering SSR HTML output vs. client hydration.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/web-ssr-hydration-bug-fixer.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\web-ssr-hydration-bug-fixer` (Windows) or `~/.gemini/config/plugins/web-ssr-hydration-bug-fixer` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/web-ssr-hydration-bug-fixer/` into `.agents/skills/web-ssr-hydration-bug-fixer` or `.claude/skills/web-ssr-hydration-bug-fixer`.

### Repository Layout / Cấu trúc tệp
```text
web-ssr-hydration-bug-fixer/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/web-ssr-hydration-bug-fixer/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
