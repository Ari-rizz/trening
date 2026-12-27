# Project memory

## Product intent & audience

- IronGrid: workout/plan-tracking PWA also packaged as a Capacitor app on iOS (WKWebView); Next.js/Node stack.
- Core flow: user creates workout plans ("planutkast") and picks exercises from a large library (~617 exercises).
- Exercise search is part of a shared exercise-list component used in both the "Øvelser" tab and the "Velg øvelse" picker — one fix repairs both, including search.
- Norwegian-speaking end user; user-facing messaging in Norwegian.
- User cannot capture Xcode/crash logs — fixes must work without log-based confirmation.
- App and PWA must work identically; same web code serves both.

## Brand personality & voice

- User-facing text in Norwegian; technical analysis acceptable in English.

## Visual design & UX direction

- Global design instructions live in `.bolt/prompt` (not restated here).
- Exercise list rows: small colored muscle-group icons instead of per-row `<video>` thumbnails; video only on the exercise detail page. Rows kept lightweight for fast drawing.
- Windowed exercise list (~30 rows + sentinel/scroll-spy load-more) as the standard list pattern across all list views: search results, popular, grouped list; reuse in-house rather than add a virtualization package.
- Load-more must feel instant: trigger early (~70 % scroll), load from in-memory data only, no spinner at the boundary.
- Stabilize list keys so the list doesn't remount on each search keystroke.
- Error fallback UX: error boundary shows a "noe gikk galt, last på nytt" screen instead of a white screen.

## Decisions, constraints & rationale

- **WKWebView white-screen root cause (code-confirmed; log confirmation waived):** iOS jetsams the content process — ExercisesTab rendered all ~617 rows per keystroke, each with a video metadata player. Ruled out reload/refresh/auth-listener/service-worker causes; stock AppDelegate.
- Approved fix plan (both PWA and app):
  1. Window the shared exercise list (search, popular, group views), stabilize keys, remove list thumbnails; early (~70 %) memory-only load-more.
  2. Persist plan draft (name, description, exercises, supersets, sets/reps/weight) to localStorage on every change; restore on mount of "Ny plan"; clear on save/cancel.
  3. Global error boundary + `window.onerror`/`unhandledrejection` console logging.
  4. Build verification; physical-device test: 20 searches + 20 adds in both "Velg øvelse" and "Øvelser" tab, plus draft-survival after forced WebView restart.
- TemplateEditor draft lives only in local React state — reason drafts were lost on WebView restart; localStorage persistence is the fix.
- Stay within default stack (shadcn/ui, lucide-react, Tailwind).
- **Apple SDK notice (Dec 2026):** App built with iOS 26.2 SDK; from April 2027 App Store uploads require iOS 27 SDK (Xcode 27+). No action needed now; future fix is updating Xcode on the build Mac only — no project/code changes. Do **not** raise the iOS deployment target (16.1); it's unrelated to the SDK requirement and raising it would exclude older-device users.
- Auth/secure storage requirements remain as configured; never store tokens/codes in memory or code.

## Open questions & assumptions

- Memory-kill diagnosis is code-evidence only; success validated by the 20×20 device test across both search and picker contexts.
- Unverified: whether other heavy screens share the unvirtualized-list pattern — audit after the fix.
- Draft-restoration after a real WebView restart needs on-device verification post-fix.