# VibeChat (Animated UI)

A simple public chat with an animated, glassy interface.

## Run locally

```bash
npm install
npm start
# visit http://localhost:3000
```

## What's new (vs the basic version)
- Animated gradient background (floating orbs)
- Glassmorphism panels, modern typography
- Online users list
- Typing indicator
- Message timestamps
- Subtle sounds (you can replace `public/beep-in.mp3` and `public/beep-out.mp3` with your own)

## Files
- `server.js` — Express + Socket.IO (now includes typing + users list)
- `public/index.html` — UI markup
- `public/style.css` — Animated styles (orbs, glass, bubbles)
- `public/client.js` — Frontend logic
