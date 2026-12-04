/**
 * helper.test.js — tests for helper.js
 * Run: node --test tests/helper.test.js
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { answer } from '../js/helper.js';

describe('helper — balance intent', () => {
  it('exact: "balance"', () => {
    const r = answer('balance');
    assert.ok(r.confidence > 0);
    assert.equal(r.goto, 'wallet.balance');
    assert.ok(r.text.length <= 160);
  });

  it('phrase: "how much money do I have"', () => {
    const r = answer('how much money do I have');
    assert.ok(r.confidence > 0);
    assert.equal(r.goto, 'wallet.balance');
  });

  it('typo: "blance"', () => {
    const r = answer('blance');
    assert.ok(r.confidence > 0);
    assert.equal(r.goto, 'wallet.balance');
  });

  it('Kinyarwanda: "umufuka"', () => {
    const r = answer('umufuka');
    assert.ok(r.confidence > 0);
    assert.equal(r.goto, 'wallet.balance');
  });
});

describe('helper — send money intent', () => {
  it('exact: "send money"', () => {
    const r = answer('send money');
    assert.ok(r.confidence > 0);
    assert.equal(r.goto, 'wallet.send.number');
  });

  it('typo: "sned mony"', () => {
    const r = answer('sned mony');
    assert.ok(r.confidence > 0);
  });

  it('Kinyarwanda: "ohereza"', () => {
    const r = answer('ohereza');
    assert.ok(r.confidence > 0);
    assert.equal(r.goto, 'wallet.send.number');
  });
});

describe('helper — transactions intent', () => {
  it('exact: "history"', () => {
    const r = answer('history');
    assert.ok(r.confidence > 0);
    assert.equal(r.goto, 'wallet.transactions');
  });

  it('typo: "historry"', () => {
    const r = answer('historry');
    assert.ok(r.confidence > 0);
  });
});

describe('helper — bundles intent', () => {
  it('exact: "data bundle"', () => {
    const r = answer('data bundle');
    assert.ok(r.confidence > 0);
    assert.equal(r.goto, 'bundles');
  });

  it('typo: "bundel"', () => {
    const r = answer('bundel');
    assert.ok(r.confidence > 0);
    assert.equal(r.goto, 'bundles');
  });
});

describe('helper — PIN intent', () => {
  it('mentions PIN warning', () => {
    const r = answer('forgot pin');
    assert.ok(r.text.toLowerCase().includes('never share your pin'));
  });

  it('never asks user to type PIN', () => {
    const r = answer('pin reset');
    assert.ok(!r.text.toLowerCase().includes('type your pin'));
    assert.ok(!r.text.toLowerCase().includes('enter your pin'));
  });
});

describe('helper — unknown input', () => {
  it('returns zero confidence and helpful fallback', () => {
    const r = answer('xyzzy foobarbaz');
    assert.equal(r.confidence, 0);
    assert.ok(r.text.length > 0);
    assert.ok(r.text.length <= 160);
  });

  it('empty string returns fallback', () => {
    const r = answer('');
    assert.ok(r.text.length > 0);
  });
});

describe('helper — answer length', () => {
  const queries = ['balance', 'send money', 'history', 'bundles', 'language', 'pin', 'hours', 'help', 'xyzzy'];
  for (const q of queries) {
    it(`"${q}" answer ≤ 160 chars`, () => {
      const r = answer(q);
      assert.ok(r.text.length <= 160, `Got ${r.text.length}: "${r.text}"`);
    });
  }
});
