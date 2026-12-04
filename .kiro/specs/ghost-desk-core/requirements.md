# Ghost Desk — Requirements

## Overview
Ghost Desk is a static, in-browser simulator of an old USSD feature-phone session. Users interact with a fictional carrier menu (GhostTel) using numbered inputs, exactly as they would on a real USSD session dialed via `*123#`.

---

## Functional Requirements

### FR-1 — Dial to start
- **WHEN** a visitor clicks "Dial *123#" (or presses Enter on the dial button)
- **THEN** the system SHALL display the GhostTel home menu with numbered options, each showing an English label and a Kinyarwanda label side by side.

### FR-2 — Navigation
- **WHEN** a visitor types a valid option number and presses Send (or Enter)
- **THEN** the system SHALL navigate to the corresponding sub-screen.
- **WHEN** a visitor types `0` and presses Send
- **THEN** the system SHALL go back one screen (or stay on home if already there).
- **WHEN** a visitor types `00` and presses Send
- **THEN** the system SHALL return to the home menu immediately.
- **WHEN** a visitor types anything that is not a valid option for the current screen
- **THEN** the system SHALL show "Invalid choice" and keep the visitor on the same screen.

### FR-3 — Wallet menu
- **WHILE** the visitor is in the Wallet sub-menu
- **WHEN** they select "Check balance"
- **THEN** the system SHALL display the current fictional balance (starting at 12,500 RWF).
- **WHEN** they select "Last transactions"
- **THEN** the system SHALL display the last 3 fictional transactions.
- **WHEN** they select "Send money", the system SHALL guide the visitor through a multi-step flow:
  1. Enter a 10-digit phone number starting with `07`.
  2. Enter an amount.
  3. Enter a 4-digit PIN (masked on screen, never stored or logged beyond the flow).
  4. Confirm the transaction.
- **IF** the PIN entered matches the demo PIN (`1234`)
- **THEN** the system SHALL deduct the amount from the fictional balance and show a success message.
- **IF** the PIN is wrong
- **THEN** the system SHALL show an error and allow up to 2 retries before aborting.

### FR-4 — Bundles menu
- **WHEN** a visitor opens the Bundles menu
- **THEN** the system SHALL display three fictional data bundles.
- **WHEN** a visitor selects a bundle
- **THEN** the system SHALL show a confirmation step.
- **WHEN** the visitor confirms
- **THEN** the system SHALL deduct the bundle cost from the fictional balance (in-memory only) and show a success message.

### FR-5 — Language menu
- **WHEN** a visitor opens the Language menu
- **THEN** the system SHALL offer options to set label order to "English first" or "Kinyarwanda first".
- **WHEN** a visitor selects a language order
- **THEN** all subsequent menus SHALL reflect that order.

### FR-6 — Session timeout
- **WHEN** the visitor does nothing for 60 seconds during an active session
- **THEN** the system SHALL expire the session with the message: "Session expired. Dial *123# to restart."
- **WHEN** the session is expired
- **THEN** the visitor must dial `*123#` again to begin a new session.

### FR-7 — 160-character limit
- **FOR EACH** screen the system renders
- **THE** total visible text on that screen SHALL NOT exceed 160 characters.

---

## Non-Functional Requirements

### NFR-1 — Payload size
- The total uncompressed size of `index.html` + all CSS + all JS SHALL be under 100 KB.

### NFR-2 — Offline capability
- After the first load in a browser, the app SHALL function without any network requests.
- No external fonts, CDN scripts, analytics, or tracking of any kind.

### NFR-3 — Accessibility
- **WHILE** using only a keyboard, a visitor SHALL be able to complete every flow end-to-end.
- **WHEN** `prefers-reduced-motion` is set, all animations and transitions SHALL be disabled.
- Screen output SHALL be announced by screen readers via `aria-live="polite"`.
- The PIN input SHALL use `type="password"` while masked.

### NFR-4 — Security / Privacy
- The PIN `1234` is compared once in-memory and immediately discarded.
- No data is ever written to `localStorage`, `sessionStorage`, cookies, or any external endpoint.
- No `console.log` or `console.debug` calls that expose the PIN.

---

## Out of Scope
- Real money movement.
- Real operator integration.
- User accounts or persistent authentication.
- Server-side logic of any kind.
- Analytics or usage tracking.
- Any paid or premium service.
