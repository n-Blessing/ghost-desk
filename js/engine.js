/**
 * engine.js — USSD session state machine.
 *
 * Pure functions only. No DOM, no window, no document.
 * Exported API:
 *   createSession()  — returns a fresh Session object
 *   dial(session)    — start the session, go to home screen
 *   reply(session, input) — process one user input, return updated session + screen text
 *   tick(session)    — call every second; returns expired session when 60s elapsed
 */

import { SCREEN_MAP, BUNDLES } from './menu-data.js';
import { answer as helperAnswer } from './helper.js';

// ── Constants ────────────────────────────────────────────────────────────────

const TIMEOUT_SECONDS = 60;
const DEMO_PIN        = '1234';
const MAX_PIN_TRIES   = 3;

// ── Session factory ──────────────────────────────────────────────────────────

/**
 * Creates a fresh session with default state.
 * @returns {Session}
 */
export function createSession() {
  return {
    active:       false,
    expired:      false,
    screenId:     'home',
    stack:        [],          // navigation history
    secondsLeft:  TIMEOUT_SECONDS,
    lang:         'en',        // 'en' | 'rw'

    // Wallet
    balance:      12500,
    transactions: [
      { label: 'MTN Data 1GB',       amount: -1500, date: '2 Dec' },
      { label: 'Sent to 0788001234', amount: -3000, date: '1 Dec' },
      { label: 'Top-up',             amount: +5000, date: '30 Nov' },
    ],

    // Send-money flow (cleared after each send)
    send: { step: 0, phone: '', amount: 0, pinTries: 0 },

    // Bundle purchase pending confirm
    pendingBundle: null,

    // Helper: last question text
    lastQuestion: '',

    // Current rendered text (what the LCD shows)
    displayText:  '',
    isPinStep:    false,
    isError:      false,
    isSuccess:    false,
  };
}

// ── Dial ─────────────────────────────────────────────────────────────────────

/**
 * Start a session. Resets everything and shows the home screen.
 * @param {Session} s
 * @returns {Session}
 */
export function dial(s) {
  const fresh = createSession();
  fresh.active = true;
  fresh.stack  = ['home'];
  return renderCurrent(fresh);
}

// ── Reply ─────────────────────────────────────────────────────────────────────

/**
 * Process one line of user input. Returns the updated session.
 * The PIN is compared and immediately discarded — never stored after this call.
 * @param {Session} s
 * @param {string} raw
 * @returns {Session}
 */
export function reply(s, raw) {
  if (!s.active || s.expired) return s;

  const input = raw.trim();
  // Reset inactivity timer on every input
  const ns = { ...s, secondsLeft: TIMEOUT_SECONDS };

  // Global navigation shortcuts
  if (input === '00') {
    return renderCurrent(goHome(ns));
  }

  const cur = currentScreen(ns);

  // Back
  if (input === '0' && cur !== 'home') {
    // For send sub-screens, go all the way back to wallet
    if (cur.startsWith('wallet.send')) {
      return renderCurrent(clearSend(replaceTop(ns, 'wallet')));
    }
    return renderCurrent(goBack(ns));
  }

  // Dispatch by screen
  switch (cur) {
    case 'home':                return fromHome(ns, input);
    case 'wallet':              return fromWallet(ns, input);
    case 'wallet.balance':      return fromSimpleBack(ns, input, 'wallet');
    case 'wallet.transactions': return fromSimpleBack(ns, input, 'wallet');
    case 'wallet.send.number':  return fromSendNumber(ns, input);
    case 'wallet.send.amount':  return fromSendAmount(ns, input);
    case 'wallet.send.pin':     return fromSendPin(ns, input);
    case 'wallet.send.confirm': return fromSendConfirm(ns, input);
    case 'wallet.send.done':    return fromSimpleBack(ns, input, 'wallet');
    case 'helper':              return fromHelperInput(ns, input);
    case 'helper.answer':       return fromHelperAnswer(ns, input);
    case 'bundles':             return fromBundles(ns, input);
    case 'bundles.confirm':     return fromBundleConfirm(ns, input);
    case 'bundles.done':        return fromSimpleBack(ns, input, 'bundles');
    case 'language':            return fromLanguage(ns, input);
    case 'about':               return fromSimpleBack(ns, input, 'home');
    default:                    return setError(ns, 'Invalid screen.');
  }
}

// ── Tick ──────────────────────────────────────────────────────────────────────

/**
 * Advance the inactivity timer by one second.
 * Returns an expired session when time runs out.
 * @param {Session} s
 * @returns {Session}
 */
export function tick(s) {
  if (!s.active || s.expired) return s;
  const left = s.secondsLeft - 1;
  if (left <= 0) {
    return {
      ...s,
      active:      false,
      expired:     true,
      secondsLeft: 0,
      displayText: '👻 Session expired.\nDial *123# to restart.',
      isError:     true,
      isPinStep:   false,
      isSuccess:   false,
    };
  }
  return { ...s, secondsLeft: left };
}

// ── Per-screen handlers ───────────────────────────────────────────────────────

function fromHome(s, input) {
  const map = { '1': 'wallet', '2': 'helper', '3': 'bundles', '4': 'language', '5': 'about' };
  if (map[input]) return renderCurrent(pushScreen(s, map[input]));
  return renderInvalid(s, 'home');
}

function fromWallet(s, input) {
  if (input === '1') return renderCurrent(pushScreen(s, 'wallet.balance'));
  if (input === '2') return renderCurrent(pushScreen(s, 'wallet.transactions'));
  if (input === '3') {
    // Push a single 'wallet.send' screen; sub-steps are tracked via s.send.step
    const ns = { ...s, send: { step: 1, phone: '', amount: 0, pinTries: 0 } };
    return renderCurrent(pushScreen(ns, 'wallet.send.number'));
  }
  return renderInvalid(s, 'wallet');
}

function fromSendNumber(s, input) {
  if (!/^07\d{8}$/.test(input)) {
    return setError(s, 'ERR: Invalid number.\nMust be 10 digits\nstarting with 07.');
  }
  // Stay on same stack position; advance step + swap screen id
  const ns = { ...s, send: { ...s.send, phone: input, step: 2 } };
  return renderCurrent(replaceTop(ns, 'wallet.send.amount'));
}

function fromSendAmount(s, input) {
  const amt = parseInt(input, 10);
  if (isNaN(amt) || amt <= 0) {
    return setError(s, 'ERR: Invalid amount.\nEnter a positive number.');
  }
  if (amt > s.balance) {
    return setError(s, `ERR: Insufficient funds.\nBalance: ${fmt(s.balance)}`);
  }
  const ns = { ...s, send: { ...s.send, amount: amt, step: 3 } };
  return renderCurrent(replaceTop(ns, 'wallet.send.pin'));
}

function fromSendPin(s, input) {
  // Compare and immediately discard — never log, never store after this block
  let pin = input;
  const correct = pin === DEMO_PIN;
  pin = null; // discard

  if (!correct) {
    const tries = s.send.pinTries + 1;
    if (tries >= MAX_PIN_TRIES) {
      // Pop back to wallet, clear send flow
      const ns = clearSend(replaceTop(s, 'wallet'));
      return setError(ns, 'ERR: Too many wrong PINs.\nTransaction cancelled.', false);
    }
    const ns = { ...s, send: { ...s.send, pinTries: tries } };
    const left = MAX_PIN_TRIES - tries;
    return { ...ns, displayText: `ERR: Wrong PIN.\n${left} attempt(s) left.`, isError: true, isPinStep: true, isSuccess: false };
  }

  const ns = { ...s, send: { ...s.send, pinTries: 0, step: 4 } };
  return renderCurrent(replaceTop(ns, 'wallet.send.confirm'));
}

function fromSendConfirm(s, input) {
  if (input === '1') {
    // Deduct and record transaction
    const newBal  = s.balance - s.send.amount;
    const newTxns = [
      { label: `Sent to ${s.send.phone}`, amount: -s.send.amount, date: 'Today' },
      ...s.transactions,
    ].slice(0, 3);
    const ns = clearSend({ ...s, balance: newBal, transactions: newTxns });
    const done = replaceTop(ns, 'wallet.send.done');
    return {
      ...done,
      displayText: `Sent!\nTo: ${s.send.phone}\nNew balance: ${fmt(newBal)}`,
      isSuccess:   true,
      isError:     false,
      isPinStep:   false,
    };
  }
  if (input === '2') return renderCurrent(clearSend(replaceTop(s, 'wallet')));
  return renderInvalid(s, 'wallet.send.confirm');
}

function fromHelperInput(s, input) {
  if (!input) return renderInvalid(s, 'helper');
  const { text, goto } = helperAnswer(input, s);
  const ns = { ...s, lastQuestion: input };
  const dest = pushScreen(ns, 'helper.answer');
  const shortcut = goto ? `\nReply 1 to open ${goto.replace('.', ' > ')}` : '';
  const full = `${text}${shortcut}`.slice(0, 160);
  return { ...dest, displayText: full, isPinStep: false, isError: false, isSuccess: false };
}

function fromHelperAnswer(s, input) {
  if (input === '1' && s.lastQuestion) {
    // The last answer may have provided a goto — re-derive it
    const { goto } = helperAnswer(s.lastQuestion, s);
    if (goto && SCREEN_MAP[goto]) {
      return renderCurrent(pushScreen(goHome(s), goto));
    }
  }
  // Any input → back to helper prompt
  return renderCurrent(goBack(s));
}

function fromBundles(s, input) {
  const bundle = BUNDLES.find(b => b.key === input);
  if (!bundle) return renderInvalid(s, 'bundles');
  const ns = { ...s, pendingBundle: bundle };
  return renderCurrent(pushScreen(ns, 'bundles.confirm'));
}

function fromBundleConfirm(s, input) {
  if (input === '1') {
    const b = s.pendingBundle;
    if (!b) return renderInvalid(s, 'bundles.confirm');
    if (b.cost > s.balance) {
      const ns = { ...s, pendingBundle: null };
      return setError(goBack(ns), `ERR: Insufficient funds.\nBalance: ${fmt(s.balance)}`);
    }
    const newBal = s.balance - b.cost;
    const ns = { ...s, balance: newBal, pendingBundle: null };
    const done = pushScreen(ns, 'bundles.done');
    return {
      ...done,
      displayText: `Activated!\n${b.name} ${b.duration}\nNew balance: ${fmt(newBal)}`,
      isSuccess:   true,
      isError:     false,
      isPinStep:   false,
    };
  }
  if (input === '2') return renderCurrent({ ...goBack(s), pendingBundle: null });
  return renderInvalid(s, 'bundles.confirm');
}

function fromLanguage(s, input) {
  if (input === '1') return renderCurrent(goHome({ ...s, lang: 'en' }));
  if (input === '2') return renderCurrent(goHome({ ...s, lang: 'rw' }));
  return renderInvalid(s, 'language');
}

function fromSimpleBack(s, input, fallback) {
  // Any input → go back (or to explicit fallback)
  return renderCurrent(goBack(s) ?? goTo(s, fallback));
}

// ── Navigation helpers ────────────────────────────────────────────────────────

function pushScreen(s, id) {
  return { ...s, stack: [...s.stack, id] };
}

/** Replace the top of the stack with a new screen id (no push). */
function replaceTop(s, id) {
  const stack = s.stack.length > 0 ? [...s.stack.slice(0, -1), id] : [id];
  return { ...s, stack };
}

function goBack(s) {
  if (s.stack.length <= 1) return { ...s, stack: ['home'] };
  return { ...s, stack: s.stack.slice(0, -1) };
}

function goHome(s) {
  return { ...s, stack: ['home'] };
}

function goTo(s, id) {
  return { ...s, stack: [...s.stack, id] };
}

function currentScreen(s) {
  return s.stack[s.stack.length - 1] ?? 'home';
}

function clearSend(s) {
  return { ...s, send: { step: 0, phone: '', amount: 0, pinTries: 0 } };
}

// ── Render helpers ────────────────────────────────────────────────────────────

/**
 * Build the display text for the current screen from SCREEN_MAP and session state.
 */
function renderCurrent(s) {
  const id = currentScreen(s);
  const screen = SCREEN_MAP[id];
  if (!screen) return setError(s, `Unknown screen: ${id}`);

  const L = s.lang; // 'en' | 'rw'
  const other = L === 'en' ? 'rw' : 'en';

  // Dynamic screens
  if (id === 'wallet.balance') {
    return { ...s, displayText: `Balance / Umufuka:\n${fmt(s.balance)}`, isPinStep: false, isError: false, isSuccess: false };
  }
  if (id === 'wallet.transactions') {
    const rows = s.transactions.map((t, i) => {
      const sign = t.amount > 0 ? '+' : '';
      return `${i + 1}. ${t.label} ${sign}${t.amount} RWF (${t.date})`;
    }).join('\n');
    return { ...s, displayText: `Last Txns:\n${rows}`, isPinStep: false, isError: false, isSuccess: false };
  }
  if (id === 'wallet.send.amount') {
    return { ...s, displayText: `To: ${s.send.phone}\n${screen.text[L]} / ${screen.text[other]}`, isPinStep: false, isError: false, isSuccess: false };
  }
  if (id === 'wallet.send.pin') {
    return { ...s, displayText: `Amount: ${fmt(s.send.amount)}\n${screen.text[L]} / ${screen.text[other]}`, isPinStep: true, isError: false, isSuccess: false };
  }
  if (id === 'wallet.send.confirm') {
    const lines = [
      `To: ${s.send.phone}`,
      `Amt: ${fmt(s.send.amount)}`,
      `1. Confirm / Emeza   2. Cancel / Hagarika`,
    ].join('\n');
    return { ...s, displayText: lines, isPinStep: false, isError: false, isSuccess: false };
  }
  if (id === 'bundles.confirm' && s.pendingBundle) {
    const b = s.pendingBundle;
    const after = fmt(s.balance - b.cost);
    const text = `${b.name} ${b.duration}\nCost: ${fmt(b.cost)}\nBal after: ${after}\n1.Confirm 2.Cancel`;
    return { ...s, displayText: text, isPinStep: false, isError: false, isSuccess: false };
  }

  // Standard screen: title + options
  const title = `${screen.text[L]} / ${screen.text[other]}`;
  const opts  = screen.options.map(o => `${o.key}. ${o.label[L]} / ${o.label[other]}`).join('\n');
  const nav   = buildNav(s);
  const parts = [title, opts, nav].filter(Boolean).join('\n');

  return { ...s, displayText: parts.slice(0, 160), isPinStep: false, isError: false, isSuccess: false };
}

function buildNav(s) {
  const parts = [];
  if (s.stack.length > 1) parts.push('0:Back');
  parts.push('00:Home');
  return parts.join('  ');
}

function setError(s, msg, isPinStep = false) {
  return { ...s, displayText: msg, isError: true, isPinStep, isSuccess: false };
}

function renderInvalid(s, screenId) {
  const base = renderCurrent({ ...s }); // re-render current screen
  return { ...base, displayText: `Invalid choice.\n\n${base.displayText}`, isError: true };
}

// ── Utilities ────────────────────────────────────────────────────────────────

function fmt(rwf) {
  return `${rwf.toLocaleString('en-RW')} RWF`;
}
