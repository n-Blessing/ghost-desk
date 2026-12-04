# Ghost Desk — Project Steering

## What this is
A fully static, single-page USSD feature-phone simulator called **Ghost Desk**, themed around the fictional carrier **GhostTel**. It runs entirely in the browser with no build step, no server, and no external dependencies.

## Technology rules
- Plain HTML5, CSS3, and JavaScript ES modules only.
- Zero external libraries, frameworks, fonts, or CDN requests of any kind.
- All assets must be inlined or co-located so the app works fully offline after first load.
- Total payload (HTML + CSS + JS) must stay under 100 KB uncompressed.

## File layout
```
index.html          — entry point, all markup
src/
  css/
    style.css       — all styles (one file)
  js/
    app.js          — ES module entry, wires everything together
    state.js        — reactive session state (balance, language pref, etc.)
    screens.js      — screen definitions tree
    router.js       — navigation logic (push/pop/home)
    timer.js        — 60-second session-timeout logic
    input.js        — keyboard and button input handling
    i18n.js         — bilingual label map (English / Kinyarwanda)
```

## Coding standards
- Use `const` / `let`, never `var`.
- No `innerHTML` with untrusted data; use `textContent` or `createElement`.
- All screen text must be ≤ 160 characters.
- PIN is never stored in a variable that persists beyond the send-money flow; never logged to console.
- Accessibility: every interactive element has a visible focus ring and an `aria-label`. Live screen output is in an `aria-live="polite"` region.
- Animations must be wrapped in `@media (prefers-reduced-motion: no-preference)`.
- CSS custom properties for all colours and dimensions.

## Design language
- Retro Nokia-style green-on-black LCD aesthetic.
- Monospace font stack: `"Courier New", Courier, monospace`.
- Phone body is a fixed-size card centred on the page with rounded corners and a soft glow.
- Screen area is a rectangular inset with scanline overlay effect.
