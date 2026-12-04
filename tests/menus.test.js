/**
 * menus.test.js — validates menu-data.js via node:test
 * Run: node --test tests/menus.test.js
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SCREENS, SCREEN_MAP } from '../js/menu-data.js';

describe('menu-data — structure', () => {
  it('has at least 10 screens', () => {
    assert.ok(SCREENS.length >= 10, `Only ${SCREENS.length} screens found`);
  });

  it('home screen exists', () => {
    assert.ok(SCREEN_MAP['home'], 'home screen missing');
  });

  it('every screen has id, text.en, text.rw, options array', () => {
    for (const s of SCREENS) {
      assert.ok(s.id,              `Screen missing id`);
      assert.ok(s.text?.en != null, `Screen ${s.id} missing text.en`);
      assert.ok(s.text?.rw != null, `Screen ${s.id} missing text.rw`);
      assert.ok(Array.isArray(s.options), `Screen ${s.id} options is not an array`);
    }
  });
});

describe('menu-data — 160-char rule', () => {
  for (const s of SCREENS) {
    it(`screen "${s.id}" combined text ≤ 160 chars`, () => {
      const combined = `${s.text.en} / ${s.text.rw}`;
      assert.ok(combined.length <= 160,
        `"${s.id}" combined text is ${combined.length} chars: "${combined.slice(0, 80)}…"`);
    });
  }
});

describe('menu-data — option uniqueness', () => {
  for (const s of SCREENS) {
    if (s.options.length === 0) continue;
    it(`screen "${s.id}" has unique option keys`, () => {
      const keys = s.options.map(o => o.key);
      const unique = new Set(keys);
      assert.equal(unique.size, keys.length, `Duplicate keys: ${keys}`);
    });
  }
});

describe('menu-data — labels present', () => {
  for (const s of SCREENS) {
    for (const opt of s.options) {
      it(`screen "${s.id}" option ${opt.key} has en+rw labels`, () => {
        assert.ok(opt.label?.en, `${s.id}[${opt.key}] missing en label`);
        assert.ok(opt.label?.rw, `${s.id}[${opt.key}] missing rw label`);
      });
    }
  }
});

describe('menu-data — goto targets exist', () => {
  for (const s of SCREENS) {
    for (const opt of s.options) {
      if (!opt.goto) continue;
      it(`screen "${s.id}" option ${opt.key} goto "${opt.goto}" exists`, () => {
        assert.ok(SCREEN_MAP[opt.goto], `Target "${opt.goto}" does not exist`);
      });
    }
    if (s.input?.next) {
      it(`screen "${s.id}" input.next "${s.input.next}" exists`, () => {
        assert.ok(SCREEN_MAP[s.input.next], `Target "${s.input.next}" does not exist`);
      });
    }
  }
});
