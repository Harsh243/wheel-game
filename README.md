# Fate Forge

A fantasy character-generator game website. Players spin fair, branching wheels (10 to 18 spins) to build a character, then save it to the Hall of Legends with a rank from F to SSS.

## Run it

```bash
npm install
npm run dev          # local dev server
npm test             # engine and content tests
npm run build        # production build in dist/ (any static host)
npm run build:single # everything inlined into one dist/index.html
npm run calibrate    # simulate 20,000 runs and print rank cut-offs
```

## Pages

Home, Games, Play (Spin the Wheel), Hall of Legends, Legend detail, Profile, Settings. Routes are hash names: `#home`, `#games`, `#play`, `#hall`, `#legend-<id>`, `#profile`, `#controls`.

## Stack

Vite, React 18, TypeScript, Tailwind CSS 4, Motion, Zod, Vitest. All game content is JSON in `src/content/`, validated at startup.

Editing with an AI assistant? Point it at `AI_GUIDE.md` first.
