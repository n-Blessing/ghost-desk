# Ghost Desk Core: Tasks

- [x] 1. Write menu data for Home, Wallet, Bundles, Language and About with English and Kinyarwanda labels (`js/menu-data.js`)
- [x] 2. Add the menu validator `scripts/check-menus.mjs` (160 characters, unique keys, both labels, goto targets)
- [x] 3. Build the pure session engine: `createSession`, `dial`, `reply`, `tick` (`js/engine.js`)
- [x] 4. Add back (`0`), home (`00`) and invalid-choice handling
- [x] 5. Build the Wallet flows: balance, last 3 transactions, send money with phone, amount, PIN and confirm
- [x] 6. Add PIN masking and the retry limit
- [x] 7. Build the Bundles flow with confirmation and in-memory balance deduction
- [x] 8. Add the Language order switch
- [x] 9. Add the 60-second session timeout
- [x] 10. Build the phone UI and DOM wiring (`index.html`, `css/style.css`, `js/app.js`) with keyboard support and `aria-live`
- [x] 11. Write engine and menu tests (`tests/engine.test.js`, `tests/menus.test.js`)
- [x] 12. Write the README with run, test and page-weight sections
