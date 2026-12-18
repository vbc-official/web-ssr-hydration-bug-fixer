---
name: web-ssr-hydration-bug-fixer
description: >-
  Use when: Fixing React hydration warnings ('Text content does not match server-rendered HTML' or React #418/#423/#425 errors). Isolates and resolves Server-Side Rendering (SSR) hydration mismatches in React, Next.js, and Vue/Nuxt caused by non-deterministic values, browser-only globals, invalid HTML nesting, or timezone drift. Produces: Root-cause identification of the exact server/client DOM divergence. | Kích hoạt khi cần: Chẩn đoán và Sửa lỗi SSR Hydration Mismatch - Khoanh vùng và xử lý triệt để lỗi SSR hydration mismatch trong React, Next.js và Vue/Nuxt do giá trị không tất định, biến global trình duyệt, HTML lồng sai hoặc lệch múi giờ..
---

# Diagnosing and Fixing SSR Hydration Mismatches (Chẩn đoán và Sửa lỗi SSR Hydration Mismatch)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Frontend & Web Engineering | **Repository:** `vbc-official/web-ssr-hydration-bug-fixer`
> **VI Summary:** Khoanh vùng và xử lý triệt để lỗi SSR hydration mismatch trong React, Next.js và Vue/Nuxt do giá trị không tất định, biến global trình duyệt, HTML lồng sai hoặc lệch múi giờ.

## 1. When to Use / Khi nào kích hoạt
- Fixing React hydration warnings ('Text content does not match server-rendered HTML' or React #418/#423/#425 errors).
- Eliminating layout flashes or broken event listeners after SSR page load in Next.js, Remix, or Nuxt.
- Handling locale dates, `window.matchMedia`, `localStorage` themes, or third-party browser extensions that mutate DOM before hydration.
- Resolving invalid HTML nesting (e.g., `<p>` inside `<p>`, `<div>` inside `<tbody>`, nested `<a>` tags) that browsers auto-repair differently than SSR.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- The initial client render MUST produce the exact same virtual DOM tree as the server render; defer browser-only divergences until after mount (`useEffect` or `useSyncExternalStore`).
- Never guard initial render with `typeof window !== 'undefined'` when it changes JSX output; that guarantees a hydration mismatch.
- Fix invalid HTML nesting at the source: browser HTML parsers auto-close or hoist malformed tags before React hydrates.
- Prefer CSS-only or pre-hydration `<script>` class injection (e.g., theme class on `<html>`) for visual preferences like dark mode to avoid flash-of-wrong-theme.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Error Message & Component Trace** | Browser console hydration diff, React error code, or SSR framework stack trace. |
| **Affected Route / Component** | Files rendering the mismatched subtree and any shared layouts or providers. |
| **SSR Framework** | Next.js (App/Pages Router), Remix, Astro, or Nuxt version. |
| **Dynamic Data Sources** | Timestamps, currency/locale formatting, feature flags, or persisted client storage read during render. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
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

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- No `typeof window` Branching in JSX: never write `{typeof window !== 'undefined' && <ClientWidget />}`; use `useEffect` mounted state or `useSyncExternalStore`.
- Scoped `suppressHydrationWarning`: permitted only on single leaf elements whose text legitimately differs (e.g., `<time>`), never on container `<div>`s to hide bugs.
- HTML Validity Rule: validate suspect SSR HTML fragments for auto-closed `<p>` or missing `<tbody>` tags.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Slapping `suppressHydrationWarning` on a parent wrapper, masking broken event handlers and mismatched subtree reconciliation.
- [!] Reading `window.innerWidth` during initial render to choose mobile vs. desktop JSX instead of using CSS media queries.
- [!] Using `new Date().toLocaleTimeString()` without an explicit `timeZone` on both server (UTC) and client (local).

### Verification Checklist
- [ ] Root-cause identification of the exact server/client DOM divergence.
- [ ] Fixed HTML nesting, deterministic props/IDs, or `useSyncExternalStore` client snapshot hook.
- [ ] Verified zero hydration warnings in both dev and production SSR builds.
- [ ] Regression test covering SSR HTML output vs. client hydration.
