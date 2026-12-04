# 👻 Ghost Desk

A retro USSD feature-phone simulator running entirely in the browser.
Dial `*123#` and navigate numbered menus just like on a real GhostTel session — wallet, data bundles, and a plain-English Helper.

**Live demo:** https://n-Blessing.github.io/ghost-desk/

---

## What it is

Ghost Desk simulates the old-school USSD text-menu experience that runs on feature phones.
Everything is fictional: the balance, the transactions, the operator. No real money moves.

| Menu | What it does |
|------|-------------|
| **Wallet** | Check balance, view last 3 transactions, send money (multi-step with PIN) |
| **Helper** | Type a question in plain English; get a short answer + menu shortcut |
| **Bundles** | Browse and "buy" one of three fictional data packages |
| **Language** | Switch label order between English first and Kinyarwanda first |
| **About** | Version info |

Navigation rules (same as real USSD):
- Type a number → open that option
- `0` → go back one screen
- `00` → go home
- Invalid input → "Invalid choice", stay on same screen
- 60 seconds of inactivity → 👻 Session expired

---

## How to run

No build step. Open `index.html` in any modern browser.

```
# or start a local server so ES modules load correctly:
npx serve .
# then visit http://localhost:3000
```

### Run tests

```bash
npm test
# or individually:
node --test tests/engine.test.js
node --test tests/helper.test.js
node --test tests/menus.test.js
```

### Validate menu data

```bash
npm run check-menus
```

---

## Page weight

| File | Size |
|------|------|
| `index.html` | ~3 KB |
| `css/style.css` | ~6 KB |
| `js/app.js` | ~2 KB |
| `js/engine.js` | ~8 KB |
| `js/helper.js` | ~4 KB |
| `js/menu-data.js` | ~5 KB |
| **Total** | **~28 KB uncompressed** |

Well under the 100 KB target. Zero external requests — works offline after first load.

---

## Project structure

```
index.html              # single page: phone frame, screen, input, buttons
css/style.css           # retro Nokia phosphor theme, reduced-motion support
js/
  menu-data.js          # all screen definitions + English/Kinyarwanda labels
  engine.js             # pure state machine: createSession, dial, reply, tick
  helper.js             # rule-based Helper: answer(question) → {text, goto}
  app.js                # DOM wiring only — no business logic
tests/
  engine.test.js        # state machine tests (node --test)
  helper.test.js        # Helper intent + typo tests
  menus.test.js         # menu-data structural validation
scripts/
  check-menus.mjs       # standalone menu validator (length, keys, goto targets)
.kiro/
  steering/             # project rules and accessibility standards (committed)
requirements.md         # EARS acceptance criteria for all user stories
package.json            # type:module + test script (no dependencies)
LICENSE                 # MIT
```

---

## How I built this with Kiro

Ghost Desk was built as a [Kiroween 2026](https://kiro.dev) entry in the **Resurrection** category — bringing back the pre-smartphone USSD experience.

### Spec 1 — Core (phone + menus)
I described the product and all nine user stories in Kiro's Requirements-First spec flow. Kiro generated the EARS-style `requirements.md`, then designed the module split (`engine.js` as a pure state machine, `app.js` for DOM only), and implemented everything task by task. I reviewed each screen's character count and the PIN security model before approving.

### Spec 2 — Helper
A second spec added the rule-based Helper with intent matching, Levenshtein typo tolerance, Kinyarwanda keyword support, and 12+ test cases. The provider interface (`answer(question, context)`) means a smarter backend could be swapped in without touching the UI.

### What worked well
- Keeping `engine.js` free of DOM references made it trivially testable in Node.
- The `check-menus.mjs` validator caught label issues before they hit the browser.
- Kiro's supervised-mode hunks let me approve the PIN handling and language switching line by line.

### Kinyarwanda labels
All Kinyarwanda labels in `js/menu-data.js` are written by the project owner (a native speaker). None are machine-translated.

---

## Demo credentials

| Field | Value |
|-------|-------|
| Dial code | `*123#` |
| Demo PIN | `1234` |
| Starting balance | 12,500 RWF |

All data is fictional. Never enter a real PIN.

---

## License

MIT © Blessing Namara, 2026
