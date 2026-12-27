# Project memory

## Product intent & audience

- IronGrid: workout/plan-tracking PWA also packaged as a Capacitor app on iOS (WKWebView); Next.js/Node stack.
- Core flow: user creates workout plans ("planutkast") and picks exercises from a large library (~617 exercises) via a "Velg øvelse" screen.
- Norwegian-speaking end user; user-facing messaging in Norwegian.
- User cannot capture Xcode/crash logs — fixes must work without log-based confirmation.
- Both app and PWA must work identically; same web code serves both, so fixes are shared.

## Brand personality & voice

- Norwegian communication; technical analysis in English acceptable but user-facing text in Norwegian.

## Visual design & UX direction

- Global design instructions live in `.bolt/prompt` (not restated here).
- Exercise list rows: replace per-row `<video preload="metadata">` thumbnails with small colored icons per muscle group; video only on exercise detail page.
- Windowed exercise list (~30 rows + sentinel/scroll-spy load-more) as the standard list pattern; reuse in-house rather than add a virtualization package.
- Error fallback UX: error boundary shows a "noe gikk galt, last på nytt" screen instead of a white screen.

## Decisions, constraints & rationale

- **Root cause (code-confirmed; log confirmation waived by user):** WKWebView content-process memory kill. ExercisesTab rendered all ~617 rows per keystroke, each row loading a video metadata player; iOS jetsams the process (white screen → relaunch at Dashboard). Ruled out: `window.location.reload`, `router.refresh`, auth-listener reload, service-worker reload; stock AppDelegate.
- Agreed fix plan (approved, "do what's absolutely best", both PWA and app):
  1. Window exercise list, stabilize keys to avoid remount per keystroke, remove list thumbnails.
  2. Persist plan draft (name, description, exercises, supersets) to localStorage on every change; restore on mount of "Ny plan"; clear on save/cancel.
  3. Global error boundary + `window.onerror`/`unhandledrejection` console logging for diagnosability.
  4. Build verification; physical-device test: 20 searches + 20 adds, plus draft-survival after forced WebView restart.
- TemplateEditor draft lives only in local React state — reason drafts were lost on WebView restart; localStorage persistence is the fix.
- Stay within default stack (shadcn/ui, lucide-react, Tailwind).
- Auth/secure storage requirements remain as configured; never store tokens/codes in memory or code.

## Open questions & assumptions

- Memory-kill diagnosis is based on code evidence alone (no device logs available); success is validated by the 20×20 device test.
- Unverified: whether other heavy screens share the unvirtualized-list pattern — worth auditing after the fix.
- Draft-restoration behavior after a real WebView restart still needs on-device verification post-fix.