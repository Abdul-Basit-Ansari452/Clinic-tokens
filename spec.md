# spec.md: WHAT we are building

## Goal
Build a simple one-page web app for a small clinic so staff can issue token numbers and call the next patient in order. This reduces crowding and arguments at the desk. The app is for one clinic day (single day, no login).

## Features
- Book a token by entering a patient's name and phone number.
- Cancel an existing waiting token.
- Call the next patient (the lowest waiting token number).
- Show all tokens with their status: `waiting`, `called`, or `cancelled`.
- Show a clear message when an action is refused or when nobody is waiting.
- Keep token data after the page is refreshed (saved in the browser).

## Rules
(Use the same numbers as client-brief.md.)
- R1: A booking needs a name and a phone number. Both must be provided (non-empty after trimming). Tokens start at 1 and go up by 1 for each new booking; token numbers are never reused.
- R2: One phone number cannot have two waiting tokens. After a patient's token is called or cancelled, that same phone number can book again. (See R8 for the updated per-phone daily limit.)
- R3: The daily limit is 20 patients (default). Cancelled tokens do not count toward the limit. Called patients do count toward the limit. When the limit is reached, new bookings are refused.
- R4: Only a waiting token can be cancelled. A cancelled token's number is never used again.
- R5: "Call next" picks the lowest waiting token number and marks it as called.
- R6: If something is refused, or nobody is waiting, nothing changes and the page shows a clear message. (Logic functions return `{ ok: false, error: "clear message" }` and do not mutate state.)
- R7: The data is still there after refreshing the page (persisted in localStorage).
- R8: One phone number can book at most 2 tokens in one day. Waiting, called and cancelled tokens all count toward this limit. A refused booking does not use a token number.

## Edge cases
(What can go wrong? What should the app do then?)
- Missing name or phone on booking: refuse with a clear message; no token created (R1, R6).
- Name/phone contain only spaces: treat as missing after trim; refuse (R1, R6).
- Same phone books again while already waiting: refuse with a clear message; no duplicate token (R2, R6).
- Same phone books after their previous token was called or cancelled: allow only if that phone has fewer than 2 total tokens that day (R2, R8).
- Same phone has already booked 2 tokens in one day (waiting/called/cancelled all count): refuse any further booking for that phone with a clear message (R8, R6).
- A refused booking (for any reason) does not create a token record and does not increment/use the next token number (R6, R8).
- Booking when daily limit is reached (counting waiting + called, not cancelled): refuse with a clear message (R3, R6).
- Cancel a token that is already called: refuse; state unchanged (R4, R6).
- Cancel a token that is already cancelled: refuse; state unchanged (R4, R6).
- Cancel a token number that does not exist: refuse with a clear message; state unchanged (R4, R6).
- After a cancellation frees clinic capacity, the next booking gets the next new number (not the cancelled number) (R3, R4).
- "Call next" when no tokens exist: refuse with a clear message; state unchanged (R5, R6).
- "Call next" when all tokens are called or cancelled (none waiting): refuse with a clear message; state unchanged (R5, R6).
- Page refresh: previously saved tokens and the next-token counter/state must be restored so numbering continues correctly (R7, R1).
- Corrupted/missing localStorage data on load: start with a safe empty/default state (assumption; confirm).

## Not included
(What are we NOT building?)
- Login or user accounts.
- SMS or notifications.
- Automatic new-day reset.
- Multi-day history or reports.
- Editing a booked token.
- Backend/server/database (browser-only).
- Build tools, packages, or frameworks.

## Assumptions (please confirm)
- A1: "Daily limit 20" means at most 20 non-cancelled tokens (waiting + called). Cancelling frees a slot for a new booking, but the cancelled number is not reused.
- A2: Phone comparison is an exact match after trimming whitespace (no special normalization of dashes/spaces inside the number).
- A3: Name/phone validation is "non-empty after trim" only; no specific phone format required.
- A4: No manual "Reset day" button (not in brief). If you want one for convenience, we can add it as a small extra.
- A5: The UI shows tokens in creation order with a visible status label; "Call next" and "Cancel" actions are available via simple buttons/inputs.

## Change log
- Version 1: first version (spec drafted from client brief and AGENTS.md; awaiting confirmation of assumptions).
- Version 2: Client rule change — added R8. One phone number can book at most 2 tokens in one day. Waiting, called and cancelled tokens all count toward this per-phone limit. A refused booking does not use a token number. R2 note updated to reference R8.
