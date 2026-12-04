/**
 * engine.test.js — tests for engine.js using node:test
 * Run: node --test tests/engine.test.js
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createSession, dial, reply, tick } from '../js/engine.js';

// Helper: start a fresh session at home
function fresh() { return dial(createSession()); }

describe('createSession', () => {
  it('starts inactive', () => {
    const s = createSession();
    assert.equal(s.active, false);
    assert.equal(s.balance, 12500);
  });
});

describe('dial', () => {
  it('activates session and shows home', () => {
    const s = fresh();
    assert.equal(s.active, true);
    assert.ok(s.displayText.includes('GhostTel'));
  });
});

describe('navigation', () => {
  it('1 goes to Wallet', () => {
    const s = reply(fresh(), '1');
    assert.ok(s.displayText.toLowerCase().includes('wallet'));
  });

  it('0 goes back from Wallet to Home', () => {
    const s = reply(reply(fresh(), '1'), '0');
    assert.ok(s.displayText.includes('GhostTel'));
  });

  it('00 always returns home', () => {
    const s = reply(reply(reply(fresh(), '1'), '1'), '00');
    assert.ok(s.displayText.includes('GhostTel'));
  });

  it('invalid input shows error', () => {
    const s = reply(fresh(), '9');
    assert.equal(s.isError, true);
    assert.ok(s.displayText.includes('Invalid'));
  });
});

describe('wallet — balance', () => {
  it('shows balance', () => {
    const s = reply(reply(fresh(), '1'), '1');
    assert.ok(s.displayText.includes('12,500') || s.displayText.includes('12500'));
  });
});

describe('wallet — transactions', () => {
  it('shows 3 transactions', () => {
    const s = reply(reply(fresh(), '1'), '2');
    assert.ok(s.displayText.includes('1.'));
    assert.ok(s.displayText.includes('2.'));
    assert.ok(s.displayText.includes('3.'));
  });
});

describe('send money flow', () => {
  function atSendNumber() {
    return reply(reply(fresh(), '1'), '3');
  }

  it('rejects invalid phone number', () => {
    const s = reply(atSendNumber(), '12345');
    assert.equal(s.isError, true);
  });

  it('rejects phone not starting with 07', () => {
    const s = reply(atSendNumber(), '0612345678');
    assert.equal(s.isError, true);
  });

  it('accepts valid phone number', () => {
    const s = reply(atSendNumber(), '0788001234');
    assert.equal(s.isError, false);
    assert.ok(s.displayText.includes('0788001234'));
  });

  it('rejects amount exceeding balance', () => {
    let s = atSendNumber();
    s = reply(s, '0788001234');
    s = reply(s, '99999');
    assert.equal(s.isError, true);
    assert.ok(s.displayText.includes('Insufficient'));
  });

  it('wrong PIN shows error with retries remaining', () => {
    let s = atSendNumber();
    s = reply(s, '0788001234');
    s = reply(s, '1000');
    s = reply(s, '0000'); // wrong PIN
    assert.equal(s.isError, true);
    assert.ok(s.displayText.includes('Wrong PIN') || s.displayText.includes('attempt'));
  });

  it('3 wrong PINs cancels transaction', () => {
    let s = atSendNumber();
    s = reply(s, '0788001234');
    s = reply(s, '1000');
    s = reply(s, '0000'); // wrong 1
    s = reply(s, '0001'); // wrong 2
    s = reply(s, '0002'); // wrong 3 — cancel
    assert.equal(s.isError, true);
    assert.ok(s.displayText.toLowerCase().includes('cancel') || s.displayText.includes('PIN'));
  });

  it('correct PIN + confirm deducts balance', () => {
    let s = atSendNumber();
    s = reply(s, '0788001234');
    s = reply(s, '1000');
    s = reply(s, '1234'); // correct PIN
    s = reply(s, '1');    // confirm
    assert.equal(s.isSuccess, true);
    assert.equal(s.balance, 11500);
  });

  it('cancel send restores wallet screen', () => {
    let s = atSendNumber();
    s = reply(s, '0788001234');
    s = reply(s, '1000');
    s = reply(s, '1234');
    s = reply(s, '2'); // cancel
    assert.ok(s.displayText.toLowerCase().includes('wallet'));
  });
});

describe('bundles', () => {
  it('shows 3 bundles', () => {
    const s = reply(fresh(), '3');
    assert.ok(s.displayText.includes('1GB'));
    assert.ok(s.displayText.includes('5GB'));
    assert.ok(s.displayText.includes('20GB'));
  });

  it('buying a bundle deducts balance', () => {
    let s = reply(fresh(), '3');
    s = reply(s, '1'); // Ghost 1GB — 500 RWF
    s = reply(s, '1'); // confirm
    assert.equal(s.isSuccess, true);
    assert.equal(s.balance, 12000);
  });

  it('cancelling a bundle keeps balance unchanged', () => {
    let s = reply(fresh(), '3');
    s = reply(s, '2'); // Ghost 5GB
    s = reply(s, '2'); // cancel
    assert.equal(s.balance, 12500);
  });
});

describe('language', () => {
  it('switching to Kinyarwanda first changes home labels', () => {
    let s = reply(fresh(), '4'); // language menu
    s = reply(s, '2');           // Kinyarwanda first
    assert.equal(s.lang, 'rw');
    assert.ok(s.displayText.includes('GhostTel'));
  });
});

describe('timeout', () => {
  it('expires after 60 ticks', () => {
    let s = fresh();
    for (let i = 0; i < 60; i++) s = tick(s);
    assert.equal(s.expired, true);
    assert.ok(s.displayText.includes('expired'));
  });

  it('replying resets the timer', () => {
    let s = fresh();
    for (let i = 0; i < 59; i++) s = tick(s);
    s = reply(s, '1'); // reset timer
    s = tick(s);       // 1 more tick — should NOT expire
    assert.equal(s.expired, false);
  });
});
