# Accessibility Standards — Ghost Desk

## Keyboard navigation
- Tab order: dial input → Send button → Cancel/Back buttons.
- Enter key on the input fires Send.
- All buttons reachable by Tab and activated by Enter or Space.

## Screen reader support
- The screen output `<div>` carries `role="log"` and `aria-live="polite"` so each new screen is announced.
- The input `<input>` has `aria-label="Enter menu option"`.
- Send button has `aria-label="Send"`.
- PIN input uses `type="password"` while PIN is being entered, then clears.

## Reduced motion
- All CSS transitions and animations are defined inside `@media (prefers-reduced-motion: no-preference)`.
- The scanline flicker and glow pulse are animation-only; removing them does not break layout.

## Contrast
- Green `#39ff14` on black `#0a0a0a` meets WCAG AA for normal text at the used font size.
- Error text uses amber `#ffb300` to distinguish it without relying on colour alone (prefix: "ERR:").
