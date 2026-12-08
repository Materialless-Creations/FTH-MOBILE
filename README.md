# FTH — Faith Tabernacle Hymnal & Companion

A fast, offline-capable static Progressive Web App for the **Faith Tabernacle Congregation Hymns (1–1000)** and Bible reading.

**Live:** https://materialless-creations.github.io/FTH-MOBILE/

## Features
- 1,000 hymns (Faith Tabernacle Congregation Hymns, arranged by Mark C. Agorson) with instant search by number, title, or lyric.
- Canonical 21 topical categories and hymn metadata (time/key signatures, chorus/part cues).
- Bible reader (KJV sample dataset bundled; schema ready for full KJV drop-in).
- Local-first notes with auto-linking (`Hymn 47`, `John 3:16`) and JSON/Markdown export/import.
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
