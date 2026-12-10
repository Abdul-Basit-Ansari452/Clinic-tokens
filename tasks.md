# tasks.md: small steps in order

Write 5 to 8 tasks. Each one needs its rule numbers and a check.

- [x] Task 1 (R1, R6): Set up `logic.js` with `createClinic({ limit, tokens })` that stores state (default limit 20, tokens list, next token starting at 1) and returns `book`, `cancel`, `callNext`, `getTokens`. Implement `book({ name, phone })` to trim/validate name and phone and issue tokens starting at 1, increasing by 1; refuse invalid input with `{ ok: false, error }` and no state change. Check: run `tests.html` and confirm T1 and T2 pass.

- [x] Task 2 (R2, R6): Add duplicate-phone protection in `book()`: refuse when the same phone already has a `waiting` token, but allow booking again if that phone's previous token is `called` or `cancelled`. Check: run `tests.html` and confirm T3 passes; manually verify a called/cancelled phone can book again.

- [x] Task 3 (R3, R4, R6): Enforce the daily limit (default 20; count `waiting` + `called`, do not count `cancelled`) in `book()`. Implement `cancel(token)` so only a `waiting` token can be cancelled (mark `cancelled`, never reuse its number) and refusals leave state unchanged. Check: run `tests.html` and confirm T4, T5, and T6 pass.

- [x] Task 4 (R5, R6): Implement `callNext()` to pick the lowest waiting token number, mark it `called`, and return it. If nobody is waiting, return a clear `{ ok: false, error }` and change nothing. Check: run `tests.html` and confirm T7 and T8 pass; confirm all given T1-T8 still pass.

- [x] Task 5 (R7): Build the `index.html` page structure (booking form for name/phone, call-next button, message area, token list area) and create `ui.js`. Wire `ui.js` to load/save clinic data in `localStorage` (`{ limit, nextToken, tokens }`) and restore it on page load by passing saved data into `createClinic(...)`. Check: book/cancel/call a few tokens, refresh the page, and confirm data and next token number are preserved.

- [x] Task 6 (R1-R7): Connect UI actions in `ui.js` to logic functions: book form submits to `book()`, cancel action calls `cancel()`, call-next calls `callNext()`. After each successful change save to localStorage and re-render. On refusal show the clear error message; on success show a clear confirmation. Check: manually test all main flows and edge cases (missing fields, duplicate waiting phone, limit reached, cancel non-waiting/missing, call next when none waiting).

- [x] Task 7 (R1-R7): Final verification and cleanup. Confirm `logic.js` has no DOM/localStorage code, files are loaded with normal script tags, and no test files (`test-tool.js`, `tests.html`, T1-T8 in `tests.js`) were changed. Check: run `tests.html` (all T1-T8 pass) and do a full manual browser smoke test including refresh persistence.

- [x] Task 8 (R8, R6): Update `book()` in `logic.js` for the new rule: one phone number can book at most 2 tokens in one day. Waiting, called and cancelled tokens all count toward this per-phone limit. Keep the existing R2 waiting-phone check. On refusal, return a clear error and make no state change (do not increment/use `nextToken`). Check: add your own test(s) at the bottom of `tests.js` under "MY TESTS" (do not touch T1-T8) for a 3rd booking by the same phone being refused and for refused booking not consuming a token number; run `tests.html` and confirm T1-T8 still pass and the new test(s) pass. Also manually verify in the UI.

- [ ] Task 9 (R8, R6, R7): Update `ui.js`/UI messaging if needed so the R8 refusal shows a clear message, and confirm saved/restored data still behaves correctly with the per-phone limit after refresh. Check: manual browser smoke test covering R8 cases (phone with called/cancelled/waiting history reaches 2-token max), refresh persistence, and confirm no regressions in T1-T8.
