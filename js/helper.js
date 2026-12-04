/**
 * helper.js — rule-based plain-English Helper.
 *
 * Pure function: answer(question, context) → { text, goto, confidence }
 *
 * No DOM, no network, no storage of user text.
 * Implements a provider interface so a different backend could replace it.
 *
 * Typo tolerance: words of 5+ letters are matched with Levenshtein distance ≤ 1.
 */

// ── Intent table ─────────────────────────────────────────────────────────────
// Each intent: { name, keywords, synonyms, answer, goto? }
// answer is ≤ 160 characters.

const INTENTS = [
  {
    name: 'balance',
    keywords: ['balance', 'umufuka', 'mbwiko', 'much money', 'how much', 'ngahe'],
    synonyms:  ['blance', 'balence', 'balnce', 'umufuca'],
    answer:    'Your fictional balance is shown in Wallet > Check Balance. Never share your PIN.',
    goto:      'wallet.balance',
  },
  {
    name: 'send_money',
    keywords: ['send', 'transfer', 'ohereza', 'send money', 'snd mony', 'pesa'],
    synonyms:  ['sned', 'snend', 'transfr', 'oherza'],
    answer:    'Go to Wallet > Send Money. Enter phone (07...), amount, 4-digit PIN. Never share your PIN.',
    goto:      'wallet.send.number',
  },
  {
    name: 'transactions',
    keywords: ['history', 'transactions', 'ibikorwa', 'last', 'recent', 'txns'],
    synonyms:  ['historry', 'transactons', 'ibykorwa'],
    answer:    'Your last 3 transactions are in Wallet > Last 3 Txns.',
    goto:      'wallet.transactions',
  },
  {
    name: 'bundles',
    keywords: ['bundle', 'data', 'internet', 'amafaranga', 'gb', 'mbs', 'buy data'],
    synonyms:  ['bundel', 'bunde', 'bundl', 'intrnet'],
    answer:    'Choose a data bundle in the Bundles menu: 1GB, 5GB, or 20GB.',
    goto:      'bundles',
  },
  {
    name: 'language',
    keywords: ['language', 'ururimi', 'english', 'kinyarwanda', 'change language'],
    synonyms:  ['languag', 'languge', 'urupimi'],
    answer:    'Switch label order (English/Kinyarwanda) in the Language menu.',
    goto:      'language',
  },
  {
    name: 'pin',
    keywords: ['pin', 'password', 'code', 'pin reset', 'forgot pin', 'change pin'],
    synonyms:  ['pim', 'passord', 'pasword'],
    answer:    'Never share your PIN. The demo PIN is 1234 for this simulator only. No real PINs.',
    goto:      null,
  },
  {
    name: 'hours',
    keywords: ['hours', 'open', 'available', 'igihe', '24/7', 'when'],
    synonyms:  ['houres', 'openn', 'availble'],
    answer:    'GhostTel is a demo — available 24/7 in your browser. No real service.',
    goto:      null,
  },
  {
    name: 'help',
    keywords: ['help', 'inzobere', 'assist', 'what can', 'menu', 'options'],
    synonyms:  ['halp', 'hlep', 'assits'],
    answer:    'Main options: 1.Wallet  3.Bundles  4.Language. Type a question or pick a number.',
    goto:      'home',
  },
];

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Answer a plain-English question using the intent table.
 * @param {string} question   - raw user input
 * @param {object} _context   - session context (reserved for future use)
 * @returns {{ text: string, goto: string|null, confidence: number }}
 */
export function answer(question, _context = {}) {
  const q = question.toLowerCase().trim();
  const words = tokenise(q);

  let best = null;
  let bestScore = 0;

  for (const intent of INTENTS) {
    const score = scoreIntent(words, intent);
    if (score > bestScore) {
      bestScore = score;
      best = intent;
    }
  }

  if (!best || bestScore === 0) {
    return {
      text: 'Not sure I understand. Try: balance, send, bundles, language. / Birenze ubushobozi bwanjye.',
      goto: null,
      confidence: 0,
    };
  }

  return {
    text:       best.answer.slice(0, 160),
    goto:       best.goto,
    confidence: bestScore,
  };
}

// ── Scoring ───────────────────────────────────────────────────────────────────

/**
 * Score an intent against an array of query words.
 * Returns a number > 0 when matched.
 */
function scoreIntent(words, intent) {
  const all = [...intent.keywords, ...intent.synonyms];
  let score = 0;

  for (const word of words) {
    for (const kw of all) {
      // Exact phrase match (highest weight)
      if (kw === word) { score += 2; break; }
      // Partial phrase match (keyword contains word or vice versa)
      if (kw.includes(word) || word.includes(kw)) { score += 1; break; }
      // Typo tolerance: Levenshtein ≤ 1 for words ≥ 5 chars
      if (word.length >= 5 && kw.length >= 5 && levenshtein(word, kw) <= 1) { score += 1; break; }
    }
  }
  return score;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Tokenise a string into lowercase words, stripping punctuation. */
function tokenise(str) {
  return str.replace(/[^a-z0-9 '-]/g, ' ').split(/\s+/).filter(Boolean);
}

/**
 * Levenshtein distance between two strings.
 * Runs in O(a.length * b.length) — fine for short words.
 */
function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}
