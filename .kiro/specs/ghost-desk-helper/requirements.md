# Ghost Desk Helper: Requirements

## Overview
A plain-English Helper inside the phone menu. The visitor types a short question and gets a short answer plus a menu shortcut. It is rule-based and runs entirely in the browser.

## Requirements
### HR-1: Answer a question
- **WHEN** a visitor opens Helper and types a question
- **THEN** the system SHALL return an answer of 160 characters or fewer and, where one applies, a shortcut to the matching menu screen.

### HR-2: Supported intents
- The Helper SHALL recognise these intents: balance, send money, transactions, bundles, language, PIN, hours and help.

### HR-3: Typo tolerance
- **WHEN** a word of 5 or more letters is within one edit (Levenshtein distance 1) of a known keyword
- **THEN** the system SHALL treat it as that keyword.

### HR-4: Kinyarwanda keywords
- **WHEN** a question contains a supported Kinyarwanda keyword
- **THEN** the system SHALL match the same intent as the English keyword.

### HR-5: Unknown questions
- **WHEN** no intent matches
- **THEN** the system SHALL say it did not understand and point to the main menu.

### HR-6: Safety and privacy
- Answers about money SHALL remind the visitor never to share their PIN.
- The Helper SHALL NOT store, log or send the visitor's text anywhere.

### HR-7: Replaceable provider
- The Helper SHALL expose `answer(question, context)` returning `{ text, goto, confidence }`, so another backend could replace it without UI changes.
