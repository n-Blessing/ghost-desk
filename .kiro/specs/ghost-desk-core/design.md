# Ghost Desk Core: Design

## Overview
A static single-page app that simulates a USSD session on a feature phone. No server, no build step, no dependencies. Requirements are in `requirements.md` in this folder (EARS format).

## Architecture
| Module | Responsibility |
|---|---|
| `js/menu-data.js` | All screen definitions (`SCREENS`, `SCREEN_MAP`) and `BUNDLES`, with English and Kinyarwanda labels |
| `js/engine.js` | Pure state machine: `createSession()`, `dial(s)`, `reply(s, raw)`, `tick(s)`. No DOM, no storage |
| `js/helper.js` | Rule-based Helper (see the `ghost-desk-helper` spec) |
| `js/app.js` | DOM wiring only: renders `displayText`, handles Send, End, Enter and the 1-second tick |
| `css/style.css` | Retro phosphor phone theme, `prefers-reduced-motion` support |

## Key decisions
- **Pure engine.** Every function takes a session object and returns a new one. This keeps the engine testable with `node --test` and keeps business logic out of the UI.
- **160-character screens.** Every rendered screen is cut to 160 characters, and `scripts/check-menus.mjs` validates menu data before it reaches the browser.
- **Timeout.** `TIMEOUT_SECONDS = 60`; `tick()` counts down and expires the session.
- **PIN.** Demo PIN `1234`, compared in memory only, `MAX_PIN_TRIES = 3` (first try plus 2 retries), input uses `type="password"`.
- **Navigation.** `0` goes back one screen, `00` goes home, anything else invalid shows "Invalid choice" and stays put.
- **Privacy.** Nothing is written to localStorage, sessionStorage, cookies or the network.

## Testing
- `tests/engine.test.js`: state machine flows (dial, navigation, send money, PIN retries, timeout).
- `tests/menus.test.js`: structure of menu data (unique keys, both labels, goto targets exist).
- `scripts/check-menus.mjs`: standalone validator, also run by the menu hook.
