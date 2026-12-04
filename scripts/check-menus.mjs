/**
 * check-menus.mjs — validates menu-data.js
 *
 * Checks:
 *   1. Every screen is ≤ 160 characters (en text + rw text combined with separator).
 *   2. Option keys are unique per screen.
 *   3. Every option has an English and Kinyarwanda label.
 *   4. Every goto target exists as a screen id.
 *   5. No TODO-RW labels remain (reports them without failing).
 *
 * Run: node scripts/check-menus.mjs
 */

import { SCREENS, SCREEN_MAP } from '../js/menu-data.js';

let errors   = 0;
let warnings = 0;

function fail(msg)  { console.error(`  ✗ ${msg}`); errors++;   }
function warn(msg)  { console.warn(` ⚠  ${msg}`);  warnings++; }
function pass(msg)  { console.log(  `  ✓ ${msg}`); }

console.log('\n── Checking menu-data.js ──────────────────────────\n');

for (const screen of SCREENS) {
  console.log(`Screen: ${screen.id}`);

  // 1. Text length (combined en + " / " + rw)
  const combined = `${screen.text.en} / ${screen.text.rw}`;
  if (combined.length > 160) {
    fail(`Text too long (${combined.length} chars): "${combined.slice(0, 60)}…"`);
  } else {
    pass(`Text length OK (${combined.length} chars)`);
  }

  // 2+3. Option keys unique + labels present
  const seenKeys = new Set();
  for (const opt of screen.options) {
    if (seenKeys.has(opt.key)) {
      fail(`Duplicate key "${opt.key}"`);
    }
    seenKeys.add(opt.key);

    if (!opt.label?.en) fail(`Option ${opt.key}: missing English label`);
    if (!opt.label?.rw) fail(`Option ${opt.key}: missing Kinyarwanda label`);

    if (opt.label?.en === 'TODO-RW' || opt.label?.rw === 'TODO-RW') {
      warn(`Option ${opt.key}: TODO-RW placeholder`);
    }

    // 4. goto target exists
    if (opt.goto && !SCREEN_MAP[opt.goto]) {
      fail(`Option ${opt.key} goto "${opt.goto}" does not exist`);
    }
  }
  if (screen.options.length > 0) pass(`${screen.options.length} option(s) valid`);

  // Check input.next target
  if (screen.input?.next && !SCREEN_MAP[screen.input.next]) {
    fail(`input.next "${screen.input.next}" does not exist`);
  }
}

console.log('\n── Summary ─────────────────────────────────────────');
console.log(`   Screens checked: ${SCREENS.length}`);
console.log(`   Errors:   ${errors}`);
console.log(`   Warnings: ${warnings}`);

if (errors > 0) {
  console.error('\n✗ Validation FAILED\n');
  process.exit(1);
} else {
  console.log('\n✓ Validation PASSED\n');
  process.exit(0);
}
