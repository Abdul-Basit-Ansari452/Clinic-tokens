# plan.md: HOW we will build it

## Files
(What does each file do?)
- `index.html`: The single-page UI. Contains the booking form (name, phone), buttons for booking/calling next, the token list display, and a message area. Loads `logic.js` then `ui.js` with normal `<script>` tags (no modules).
- `ui.js`: Connects the page to the logic. Handles button clicks/form submit, reads inputs, calls `logic.js` functions, renders tokens/status/messages, and saves/loads clinic data using `localStorage` (R7). No business rules here.
- `logic.js`: The rules only. Exposes `createClinic(...)` and returns `book`, `cancel`, `callNext`, `getTokens`. No DOM, no `localStorage`, no alerts. Enforces R1-R6 and returns `{ ok: true/false, ... }` results.
- `tests.html`: Provided test runner page (do not touch).
- `test-tool.js`: Provided tiny test helper (do not touch).
- `tests.js`: Contains given tests T1-T8 (do not touch). Our own tests may be added only at the bottom under "MY TESTS" if requested/needed.
- `spec.md`, `plan.md`, `tasks.md`: Project planning docs. Must be read/updated before code work.

## Data
(What do we save, and what does it look like?)
- In-memory state (inside `createClinic` in `logic.js`):
  - `limit`: number, default `20` (can be overridden for tests).
  - `nextToken`: number, starts at `1`, increases by 1 on each successful booking, never decreases/reused.
  - `tokens`: array of token records in creation order, e.g.
    - `{ token: 1, name: "Ali", phone: "0300-1", status: "waiting" }`
    - `status` is one of `"waiting" | "called" | "cancelled"`.
- `getTokens()` returns a copy/list of token records (same shape) so UI can render them safely.
- localStorage (handled by `ui.js`, not `logic.js`):
  - Key: `clinicTokensData` (clear, single key).
  - Value: JSON string of `{ limit, nextToken, tokens }`.
  - On load: `ui.js` reads and parses saved data; if valid, passes `tokens` (and limit if stored) into `createClinic(...)` to restore state (R7).
  - After every successful state-changing action (`book`, `cancel`, `callNext` that returns `ok: true`): `ui.js` saves latest state.
  - On missing/corrupted data: fall back to default empty clinic state.

## Functions
(Which function follows which rule?)
- `createClinic({ limit, tokens })` (R1, R3, R7 support)
  - Sets up state with defaults (`limit = 20`, empty tokens, `nextToken = 1` or derived from saved tokens).
  - Accepts optional saved `tokens` to restore previous state.
  - Returns the API object below.
- `book({ name, phone })` (R1, R2, R3, R6, R8)
  - Trims/validates name and phone are present.
  - Checks daily clinic limit using non-cancelled tokens (waiting + called).
  - Checks the phone does not already have a waiting token (R2).
  - Checks the phone has booked fewer than 2 tokens in total for the day (waiting + called + cancelled all count) (R8).
  - On success: creates token with `nextToken`, increments `nextToken`, stores record as `waiting`, returns `{ ok: true, token }`.
  - On refusal: returns `{ ok: false, error: "..." }` and changes nothing (including `nextToken`) (R6, R8).
- `cancel(token)` (R4, R6)
  - Finds the token record.
  - Allows only if status is `waiting`.
  - On success: marks as `cancelled`, returns `{ ok: true }`.
  - On refusal: returns `{ ok: false, error: "..." }` and changes nothing.
- `callNext()` (R5, R6)
  - Finds waiting tokens and picks the lowest token number.
  - If none waiting: refuses with clear message.
  - On success: marks that token `called`, returns `{ ok: true, token }`.
- `getTokens()` (supports UI + tests)
  - Returns the token list (creation order) with `token, name, phone, status`.
- UI helpers in `ui.js` (R6, R7, display)
  - `loadClinic()` / `saveClinic()`: localStorage read/write.
  - `renderTokens()`: show tokens and statuses.
  - `showMessage(text, isError)`: show clear success/error messages.
  - Event handlers for book/cancel/call-next buttons.

## How we will test
- Run `tests.html` in a browser to execute the provided T1-T8 (must pass unchanged).
- Manual UI checks (after logic passes):
  - Book valid token -> appears as waiting, message shown.
  - Book invalid/missing fields -> clear error, no change.
  - Duplicate waiting phone -> refused.
  - Same phone books a 3rd token in the same day (including called/cancelled) -> refused (R8).
  - A refused booking does not consume a token number (R8/R6).
  - Cancel waiting token -> status becomes cancelled.
  - Call next -> lowest waiting becomes called.
  - Refresh page -> tokens/status/next number persist.
- If we add our own tests, add them only at the bottom of `tests.js` under "MY TESTS" and do not touch T1-T8.
- Test after each task before moving to the next (per AGENTS.md).
