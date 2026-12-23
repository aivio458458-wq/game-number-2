# WonderKids AI

**Learn • Play • Explore • Create**

WonderKids AI is a colorful, child-safe, offline-ready HTML5 mobile educational gaming platform built for children aged **5–12**. It runs completely in the browser with **zero backend, zero ads, zero external APIs, and zero accounts required**.

## Highlights

- **Mobile Portrait Game Frame**: Reference `390 × 844` portrait layout inside a centered smartphone frame (`max-width: 430px`, `max-height: 900px`) on desktop, and full-bleed with safe-area insets on mobile phones.
- **8 Learning Worlds & 48 Playable Games**:
  - **ABC Kingdom**: Alphabet Adventure, Letter Match, Missing Letters, Word Builder, Spelling Stars, Picture Vocabulary
  - **Math Magic**: Number Counting, Addition Adventure, Subtraction Quest, Multiplication Master, Division Challenge, Number Sequence, Math Race
  - **Science Lab**: Animal Explorer, Human Body Explorer, Space Explorer, Plant World, Weather Wonders, Nature Detective
  - **World Explorer**: Flag Finder (inline SVG flags), Country Quest, Ocean Adventure, Continent Challenge, Landmark Explorer
  - **Game Zone**: Memory Master, Picture Match, Word Builder Sprint, Puzzle Planet, Brain Battle, Maze Adventure (Canvas DFS), Smart Sorter, Spot the Difference
  - **Story World**: Animal Adventures, Friendship Tales, Moral Stories, Space Stories
  - **Creative Studio**: Magic Drawing, Coloring World, Shape Designer, Pattern Maker, Emoji Art (with IndexedDB artwork gallery)
  - **Quiz Arena**: General Knowledge, English, Mathematics, Science, Animals, Space, Geography
- **1,000 Unlocked Levels Per Game**: Deterministic procedural generation across 5 stages — **Beginner (1–200)**, **Explorer (201–400)**, **Challenger (401–600)**, **Expert (601–800)**, and **Master (801–1000)** — without preloading all levels into memory.
- **Age-Adaptive Difficulty**: Switch between **5–6**, **7–8**, **9–10**, and **11–12** years anytime.
- **Local Progress & Rewards**: Stars, 3-star ratings, XP explorer level, 12 badges, bookmarks, daily challenges, and saved Studio drawings stored in `localStorage` and `IndexedDB`.
- **Child-Safe Audio**: Synthesized Web Audio API effects and gentle optional melody, muted by default until enabled.
- **Offline PWA**: `public/manifest.json`, real PNG icons (including safe-zone maskable icon), `public/service-worker.js` with automatic build-time precache manifest injection, in-app Install button (plus iOS Safari guide), and offline status banner.
- **Parent Settings Gate**: Adult multiplication confirmation protecting hints, reduced motion, JSON backup export, and progress reset.

## Project Structure

```text
.
├── .github/workflows/deploy.yml   # GitHub Pages build & deploy workflow
├── index.html                     # Entry HTML with safe-area & PWA tags
├── vite.config.ts                 # Relative base ('./') + SW precache injection
├── public/
│   ├── manifest.json              # Subpath-safe Web App Manifest
│   ├── service-worker.js          # Offline-first service worker
│   ├── icon.svg
│   ├── pwa-192x192.png
│   ├── pwa-512x512.png
│   ├── pwa-maskable-512x512.png
│   └── apple-touch-icon.png
└── src/
    ├── main.tsx                   # App mount + relative SW registration
    ├── index.css                  # Portrait frame, safe areas, 3D cartoon CSS
    ├── App.tsx                    # View routing & badge toast
    ├── types/game.ts
    ├── assets/images/             # Bundled local 3D cartoon artwork
    ├── data/
    │   ├── catalog.ts             # 8 worlds & 48 games
    │   ├── wordBank.ts
    │   ├── quizBank.ts
    │   ├── storyBank.ts
    │   └── achievements.ts
    ├── engine/
    │   ├── rng.ts                 # Deterministic Mulberry32 PRNG & stages
    │   ├── levelEngine.ts         # 1,000-level procedural dispatcher
    │   ├── questionGenerator.ts   # Validated quiz/math/phonics/flag generator
    │   ├── puzzleGenerator.ts     # Maze, memory, word, sorter, spot-diff, story, studio
    │   ├── scoringEngine.ts       # Stars, XP & achievement evaluator
    │   ├── progressManager.ts     # LocalStorage + IndexedDB persistence
    │   └── audio.ts               # Offline Web Audio synthesizer
    ├── hooks/
    │   ├── useProgress.ts
    │   ├── usePWAInstall.ts
    │   └── useOnlineStatus.ts
    ├── components/                # PhoneFrame, HomeView, WorldView, LevelSelector, GameShell, etc.
    └── games/                     # Lazy-loaded playable game engine UIs
```

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Deploy to GitHub Pages (Free)

1. Push this repository to GitHub (default branch `main`).
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Every push to `main` automatically runs `.github/workflows/deploy.yml`, builds `./dist` with relative paths (`base: './'`), injects the precache manifest into `dist/service-worker.js`, and publishes your site.
5. Both root hosting and repository subpath hosting (`https://<username>.github.io/<repo-name>/`) work out of the box, including offline PWA caching!
