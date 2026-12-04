# Ghost Desk Helper: Design

- **Module:** `js/helper.js`, a pure function `answer(question, context) -> { text, goto, confidence }`. No DOM, no network, no storage.
- **Intent table:** each intent has `name`, `keywords`, `synonyms`, `answer` (160 characters or fewer) and an optional `goto` screen id.
- **Matching:** lower-case and tokenise the question, match keywords and synonyms, then fall back to Levenshtein distance 1 for words of 5 or more letters. Highest score wins; otherwise return the unknown-question answer.
- **Wiring:** `js/app.js` sends Helper input to `answer()` and offers the `goto` shortcut as a numbered option.
- **Tests:** `tests/helper.test.js` covers each intent, typos, Kinyarwanda keywords and unknown questions.
