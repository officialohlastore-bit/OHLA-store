---
name: OH LA Language System
description: How the bilingual Arabic/English system works in the OH LA store.
---

## Pattern

- `src/lib/translations.ts` — `t.en` / `t.ar` typed objects. Export `Lang = "en" | "ar"`.
- `src/hooks/use-language.tsx` — `LanguageProvider` + `useLanguage()` returning `{ lang, toggleLang, T }`.
- `App.tsx` wraps everything with `<LanguageProvider>` (inside QueryClientProvider, outside AuthProvider).
- RTL: `useEffect` in LanguageProvider sets `document.documentElement.setAttribute("dir", "rtl")` and `lang="ar"`.
- Arabic font: `Cairo` (Google Fonts), applied via `style={{ fontFamily: "'Cairo', sans-serif" }}` on root div when `isRTL`.
- Language stored in `localStorage` key `ohla-lang`.

## Conventions

- Every component reads `const { T, lang } = useLanguage(); const isRTL = lang === "ar";`
- RTL layout: add `flex-row-reverse` or `text-right` conditionally with `isRTL`.
- Admin sidebar: `right-0 border-l` when RTL, `left-0 border-r` when LTR. `main` uses `mr-64` / `ml-64` accordingly.

**Why:** `processing` appeared as both a checkout loading label and an admin order status — caused duplicate key in TypeScript object. Renamed to `processingOrder` (checkout) and `processingStatus` (admin status badge).

## Gotcha

Do NOT reuse the same key name in two sections of the same `en`/`ar` object. TypeScript won't catch it but Vite/esbuild will warn and the later key silently wins.
