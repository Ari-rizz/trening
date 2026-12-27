# Project memory

## Product intent & audience

- IronGrid: workout/plan-tracking PWA packaged as a Capacitor app on iOS (WKWebView), built with Next.js/Node stack.
- Core flow: user creates workout plans ("planutkast") and picks exercises from a large library (~617 exercises from a database) via a "Velg øvelse" screen.
- Norwegian-speaking end user; testing happens on a physical iPhone with real usage sessions (e.g., 20 rapid searches/adds as acceptance criteria).
- Shared scheme and version bump workflow already in place (from earlier context).

## Brand personality & voice

- Communication with user in Norwegian; technical evidence/analysis often presented in English is acceptable but user-facing messaging is Norwegian.

## Visual design & UX direction

- Global design instructions live in `.bolt/prompt` (production-quality, non-cookie-cutter; not restated here).
- Exercise list UI: ExerciseTab rendered inside "Velg øvelse" screen; rows include database-sourced exercise data and public images (confirmed small in size).
- Existing pattern to reuse where possible: workout tab list handling (windowing/sentinel-based load-more preferred over new libraries).

## Decisions, constraints & rationale

- **Root cause (confirmed by code evidence, pending Xcode log confirmation):** WKWebView content-process memory kill — `filtered.map(...)` (ExercisesTab ~line 352) renders all ~617 rows with no virtualization; each keystroke re-renders hundreds of rows, iOS jetsams the process (white screen → app relaunch at Dashboard).
- Ruled out with evidence: no `window.location.reload`, no `router.refresh`, no Supabase auth-listener reload, no service-worker/live-update reload; AppDelegate is stock Capacitor with no `webViewWebContentProcessDidTerminate` handling.
- No error boundary, `window.onerror`, or `unhandledrejection` logging existed — adding for field diagnosability.
- TemplateEditor holds plan draft in local React state only (no persistence) — reason drafts are lost on WebView restart.
- Agreed fix plan: (1) window the exercise list to ~30 rows + sentinel load-more, stabilize keys so ExercisesTab doesn't remount per keystroke, lazy-load small thumbnails; (2) persist draft (name, description, exercises) to localStorage on every change and restore on mount; (3) add error boundary + global error/rejection logging (console, optionally DB); (4) verify via Xcode logs (`0xdead10cc`/jetsam/WebContent termination) and physical-device test of 20 searches + 20 adds.
- Stay within default stack (shadcn/ui, lucide-react, Tailwind); implement list windowing in-house rather than adding a virtualization package unless needed.
- Auth/secure storage requirements remain as configured; never store tokens/codes in memory or code.

## Open questions & assumptions

- Assumed memory kill based on strong code evidence; awaiting Xcode crash/jetsam logs from the device for 100% confirmation — user must capture while reproducing.
- Unverified: whether other heavy screens share the unvirtualized-list pattern (worth auditing after the fix).
- Test plan (20 searches + 20 adds on physical iPhone) not yet executed; draft-survival behavior after a forced WebView restart needs verification post-fix.