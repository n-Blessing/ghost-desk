/**
 * menu-data.js — all USSD menu screens with English and Kinyarwanda labels.
 *
 * Structure per screen:
 *   id      — unique dot-separated string, e.g. "wallet.send.number"
 *   text    — { en: string, rw: string } shown at the top of the screen
 *   options — array of { key: string, label: { en, rw }, goto: string }
 *   input   — optional { type: "text"|"number"|"pin", next: string }
 *
 * RULE: en + rw label text combined (displayed as "EN / RW") must be ≤ 160 chars.
 * Kinyarwanda labels are written by the project owner. Never invent them.
 */

export const SCREENS = [
  // ── HOME ──────────────────────────────────────────────────────────────────
  {
    id: 'home',
    text: {
      en: 'GhostTel *123#',
      rw: 'GhostTel *123#',
    },
    options: [
      { key: '1', label: { en: 'Wallet',   rw: 'Umufuka'    }, goto: 'wallet'   },
      { key: '2', label: { en: 'Helper',   rw: 'Inzobere'   }, goto: 'helper'   },
      { key: '3', label: { en: 'Bundles',  rw: 'Amafaranga' }, goto: 'bundles'  },
      { key: '4', label: { en: 'Language', rw: 'Ururimi'    }, goto: 'language' },
      { key: '5', label: { en: 'About',    rw: 'Ibyerekeye' }, goto: 'about'    },
    ],
  },

  // ── WALLET ────────────────────────────────────────────────────────────────
  {
    id: 'wallet',
    text: { en: 'Wallet', rw: 'Umufuka' },
    options: [
      { key: '1', label: { en: 'Check Balance',  rw: 'Reba Umufuka' }, goto: 'wallet.balance'      },
      { key: '2', label: { en: 'Last 3 Txns',    rw: 'Ibikorwa 3'   }, goto: 'wallet.transactions' },
      { key: '3', label: { en: 'Send Money',     rw: 'Ohereza'      }, goto: 'wallet.send.number'  },
    ],
  },

  // ── WALLET — balance ──────────────────────────────────────────────────────
  {
    id: 'wallet.balance',
    text: { en: 'Balance', rw: 'Umufuka' },
    options: [],
    // text is dynamic; engine injects balance value
  },

  // ── WALLET — transactions ─────────────────────────────────────────────────
  {
    id: 'wallet.transactions',
    text: { en: 'Last Transactions', rw: 'Ibikorwa bishya' },
    options: [],
    // text is dynamic; engine injects transactions
  },

  // ── WALLET — send: step 1 (phone number) ─────────────────────────────────
  {
    id: 'wallet.send.number',
    text: {
      en: 'Send Money\nEnter 10-digit number\nstarting with 07:',
      rw: 'Ohereza\nUnjura nimero y\'imibare 10\nutangira na 07:',
    },
    options: [],
    input: { type: 'text', next: 'wallet.send.amount' },
  },

  // ── WALLET — send: step 2 (amount) ───────────────────────────────────────
  {
    id: 'wallet.send.amount',
    text: { en: 'Enter amount (RWF):', rw: 'Injira amafaranga (RWF):' },
    options: [],
    input: { type: 'number', next: 'wallet.send.pin' },
  },

  // ── WALLET — send: step 3 (PIN) ───────────────────────────────────────────
  {
    id: 'wallet.send.pin',
    text: { en: 'Enter 4-digit PIN:', rw: 'Injira PIN y\'imibare 4:' },
    options: [],
    input: { type: 'pin', next: 'wallet.send.confirm' },
  },

  // ── WALLET — send: step 4 (confirm) ──────────────────────────────────────
  {
    id: 'wallet.send.confirm',
    text: { en: 'Confirm transaction?', rw: 'Emeza ibikorwa?' },
    options: [
      { key: '1', label: { en: 'Confirm', rw: 'Emeza'    }, goto: 'wallet.send.done'   },
      { key: '2', label: { en: 'Cancel',  rw: 'Hagarika' }, goto: 'wallet'             },
    ],
  },

  // ── WALLET — send: done ───────────────────────────────────────────────────
  {
    id: 'wallet.send.done',
    text: { en: 'Transaction sent!', rw: 'Byoherejwe!' },
    options: [],
    // dynamic text; engine injects new balance
  },

  // ── HELPER ────────────────────────────────────────────────────────────────
  {
    id: 'helper',
    text: {
      en: 'Helper\nType your question:',
      rw: 'Inzobere\nAndika ikibazo:',
    },
    options: [],
    input: { type: 'text', next: 'helper.answer' },
  },

  // ── HELPER — answer ───────────────────────────────────────────────────────
  {
    id: 'helper.answer',
    text: { en: '', rw: '' },
    // text is always dynamic — set by engine from helper.js
    options: [],
  },

  // ── BUNDLES ───────────────────────────────────────────────────────────────
  {
    id: 'bundles',
    text: { en: 'Bundles', rw: 'Amafaranga' },
    options: [
      { key: '1', label: { en: 'Ghost 1GB  24hrs  500 RWF',  rw: 'Ghost 1GB  amasaha 24  500 RWF'  }, goto: 'bundles.confirm' },
      { key: '2', label: { en: 'Ghost 5GB  7days 1500 RWF',  rw: 'Ghost 5GB  iminsi 7  1500 RWF'   }, goto: 'bundles.confirm' },
      { key: '3', label: { en: 'Ghost 20GB 30days 4000 RWF', rw: 'Ghost 20GB iminsi 30 4000 RWF'   }, goto: 'bundles.confirm' },
    ],
  },

  // ── BUNDLES — confirm ─────────────────────────────────────────────────────
  {
    id: 'bundles.confirm',
    text: { en: 'Confirm bundle?', rw: 'Emeza bundle?' },
    options: [
      { key: '1', label: { en: 'Confirm', rw: 'Emeza'    }, goto: 'bundles.done' },
      { key: '2', label: { en: 'Cancel',  rw: 'Hagarika' }, goto: 'bundles'      },
    ],
  },

  // ── BUNDLES — done ────────────────────────────────────────────────────────
  {
    id: 'bundles.done',
    text: { en: 'Bundle activated!', rw: 'Bundle yarakozwe!' },
    options: [],
    // dynamic: engine injects bundle name + new balance
  },

  // ── LANGUAGE ──────────────────────────────────────────────────────────────
  {
    id: 'language',
    text: { en: 'Language', rw: 'Ururimi' },
    options: [
      { key: '1', label: { en: 'English first',     rw: 'Icyongereza mbere'  }, goto: 'home' },
      { key: '2', label: { en: 'Kinyarwanda first', rw: 'Ikinyarwanda mbere' }, goto: 'home' },
    ],
  },

  // ── ABOUT ─────────────────────────────────────────────────────────────────
  {
    id: 'about',
    text: {
      en: 'GhostTel v1.0\nDemo USSD simulator.\nNo real money.\nAll data fictional.',
      rw: 'GhostTel v1.0\nIgikoresho cya USSD.\nNta mafaranga nyayo.\nAmakuru ni imitego.',
    },
    options: [],
  },
];

/** Convenience map: id → screen object */
export const SCREEN_MAP = Object.fromEntries(SCREENS.map(s => [s.id, s]));

/** All bundle definitions (mirrors options on bundles screen) */
export const BUNDLES = [
  { key: '1', name: 'Ghost 1GB',  duration: '24hrs',  cost: 500  },
  { key: '2', name: 'Ghost 5GB',  duration: '7days',  cost: 1500 },
  { key: '3', name: 'Ghost 20GB', duration: '30days', cost: 4000 },
];
