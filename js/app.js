/**
 * app.js — DOM wiring only. No business logic.
 *
 * Calls engine.js for all state transitions.
 * Calls timer via setInterval → engine.tick().
 */

import { createSession, dial, reply, tick } from './engine.js';

// ── DOM refs ─────────────────────────────────────────────────────────────────
const dialScreen    = document.getElementById('dial-screen');
const sessionScreen = document.getElementById('session-screen');
const lcdOutput     = document.getElementById('lcd-output');
const textInput     = document.getElementById('text-input');
const sendBtn       = document.getElementById('btn-send');
const dialBtn       = document.getElementById('btn-dial');
const endBtn        = document.getElementById('btn-end');
const pinNotice     = document.getElementById('pin-notice');

// ── App state ─────────────────────────────────────────────────────────────────
let session   = createSession();
let tickTimer = null;

// ── Render ────────────────────────────────────────────────────────────────────
function render(s) {
  lcdOutput.textContent = s.displayText;
  lcdOutput.className   = '';
  if (s.isError)   lcdOutput.classList.add('lcd--error');
  if (s.isSuccess) lcdOutput.classList.add('lcd--success');

  textInput.type = s.isPinStep ? 'password' : 'text';
  textInput.setAttribute('aria-label', s.isPinStep ? 'Enter PIN' : 'Enter menu option');
  pinNotice.hidden = !s.isPinStep;
  textInput.value  = '';
  textInput.focus();
}

function showDialScreen() {
  dialScreen.hidden    = false;
  sessionScreen.hidden = true;
  stopTick();
  dialBtn.focus();
}

function showSessionScreen(s) {
  dialScreen.hidden    = true;
  sessionScreen.hidden = false;
  render(s);
}

// ── Tick ──────────────────────────────────────────────────────────────────────
function startTick() {
  stopTick();
  tickTimer = setInterval(() => {
    session = tick(session);
    if (session.expired) {
      // Show expired message briefly then return to dial
      render(session);
      textInput.disabled = true;
      sendBtn.disabled   = true;
      setTimeout(() => {
        textInput.disabled = false;
        sendBtn.disabled   = false;
        session = createSession();
        showDialScreen();
      }, 3000);
      stopTick();
    }
  }, 1000);
}

function stopTick() {
  if (tickTimer !== null) {
    clearInterval(tickTimer);
    tickTimer = null;
  }
}

// ── Lifecycle ─────────────────────────────────────────────────────────────────
function startSession() {
  session = dial(createSession());
  showSessionScreen(session);
  startTick();
}

function endSession() {
  session = createSession();
  showDialScreen();
}

// ── Events ────────────────────────────────────────────────────────────────────
dialBtn.addEventListener('click', startSession);
endBtn.addEventListener('click', endSession);

sendBtn.addEventListener('click', () => {
  if (!session.active) return;
  session = reply(session, textInput.value);
  render(session);
  if (session.expired) {
    stopTick();
    textInput.disabled = true;
    sendBtn.disabled   = true;
    setTimeout(() => {
      textInput.disabled = false;
      sendBtn.disabled   = false;
      session = createSession();
      showDialScreen();
    }, 3000);
  }
});

textInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); sendBtn.click(); }
});

// ── Boot ──────────────────────────────────────────────────────────────────────
showDialScreen();
