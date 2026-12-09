# FTH — Faith Tabernacle Hymnal & Companion

A fast, offline-capable static Progressive Web App for the **Faith Tabernacle Congregation Hymns (1–1000)** and Bible reading.

**Live:** https://materialless-creations.github.io/FTH-MOBILE/

## Features
- 1,000 hymns (Faith Tabernacle Congregation Hymns, arranged by Mark C. Agorson) with instant search by number, title, or lyric.
- Canonical 21 topical categories and hymn metadata (time/key signatures, chorus/part cues).
- Alphabetical (A–Z) and topical indexes, plus a number-search keypad.
- Hymn reader with part cues (Sop/Alto/Tenor/Bass/ATB), favourites, music-sheet placeholder and jump-to-number.
- Bible reader (KJV sample dataset bundled; schema ready for full KJV drop-in) with book/chapter/verse search and a versions list.
- Local-first notes with folders, auto-linking (`Hymn 47`, `John 3:16`) and a full-screen writing view.
- Favourites, feedback thread, settings and about screens.
- Dark/light mode, adjustable reading size, offline PWA caching.

## Stack
Vite + React + TypeScript + Tailwind CSS + Fuse.js + vite-plugin-pwa. No backend.

## Development
```bash
npm install
npm run dev
```

## Build / Deploy
```bash
npm run build
npm run deploy   # publishes dist/ to gh-pages
```

Source-of-truth hymn data: `sources/FTH-1-1000.source.md` (preserved). Generated data: `public/data/hymns.json`, `public/data/bible.json`.
