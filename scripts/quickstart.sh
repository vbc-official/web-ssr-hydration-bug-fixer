#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="018"
SKILL_SLUG="web-ssr-hydration-bug-fixer"
REPO_URL="https://github.com/vbc-official/web-ssr-hydration-bug-fixer.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Error Message & Component Trace" "Browser console hydration diff, React error code, or SSR framework stack trace."
  printf '  - %s: %s\n' "Affected Route / Component" "Files rendering the mismatched subtree and any shared layouts or providers."
  printf '  - %s: %s\n' "SSR Framework" "Next.js (App/Pages Router), Remix, Astro, or Nuxt version."
  printf '  - %s: %s\n' "Dynamic Data Sources" "Timestamps, currency/locale formatting, feature flags, or persisted client storage read during render."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Root-cause identification of the exact server/client DOM divergence."
  printf '%s\n' "2. [ ] Fixed HTML nesting, deterministic props/IDs, or `useSyncExternalStore` client snapshot hook."
  printf '%s\n' "3. [ ] Verified zero hydration warnings in both dev and production SSR builds."
  printf '%s\n' "4. [ ] Regression test covering SSR HTML output vs. client hydration."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
