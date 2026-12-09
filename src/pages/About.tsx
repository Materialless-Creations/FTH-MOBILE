import { Link } from 'react-router-dom'

export default function About() {
  return <div className="mx-auto max-w-3xl space-y-6">
    <div className="mb-6">
      <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted">About</p>
      <h1 className="serif mt-2 text-[40px] font-semibold leading-tight text-fg sm:text-[52px]">About FTH Mobile</h1>
      <p className="mt-3 text-[15px] leading-7 text-muted">A companion for worship and study — built for everyone, 100% free.</p>
    </div>

    <section className="card">
      <h2 className="serif text-[26px] font-semibold text-fg">Faith Tabernacle Congregation Hymnal</h2>
      <p className="mt-3 text-[15px] leading-7 text-fg/80">
        FTH Mobile is a fast, offline-capable Progressive Web App for the Faith Tabernacle Congregation Hymns (1–1000), arranged by Mark C. Agorson, and for Bible reading.
      </p>
      <p className="mt-3 text-[15px] leading-7 text-fg/80">
        It brings Scripture and song together in one lightweight place — no account, no clutter, just the words that matter.
      </p>
    </section>

    <section className="card">
      <h2 className="serif text-[26px] font-semibold text-fg">Features</h2>
      <ul className="mt-3 space-y-2 text-[15px] leading-7 text-fg/80">
        <li>· 1,000 hymns with instant search by number, title, or lyric</li>
        <li>· 21 canonical topical categories and hymn metadata (time/key signatures)</li>
        <li>· Bible reader (KJV sample dataset bundled; ready for full KJV drop-in)</li>
        <li>· Local-first notes with auto-linking (<code className="font-mono text-[12px] text-fg">Hymn 47</code>, <code className="font-mono text-[12px] text-fg">John 3:16</code>)</li>
        <li>· Dark/light mode, adjustable reading size, offline PWA caching</li>
        <li>· Export/import notes as JSON or Markdown</li>
      </ul>
    </section>

    <section className="card">
      <h2 className="serif text-[26px] font-semibold text-fg">Data &amp; Offline</h2>
      <p className="mt-3 text-[15px] leading-7 text-fg/80">
        Hymns and Bible data are bundled with the app and cached on your device after the first visit. Notes are stored locally in IndexedDB and never leave your device.
      </p>
    </section>

    <section className="card">
      <h2 className="serif text-[26px] font-semibold text-fg">Credits</h2>
      <p className="mt-3 text-[15px] leading-7 text-fg/80">
        Hymns arranged by Mark C. Agorson. Built with Vite + React + TypeScript + Tailwind CSS. 100% free and open.
      </p>
    </section>

    <section className="card">
      <h2 className="serif text-[26px] font-semibold text-fg">Feedback &amp; Support</h2>
      <p className="mt-3 text-[15px] leading-7 text-fg/80">
        Found a bug or have a suggestion? We'd love to hear from you.
      </p>
      <div className="mt-4">
        <a href="mailto:feedback@fthmobile.app?subject=FTH%20Mobile%20Feedback" className="pill-primary no-underline">Send Feedback</a>
      </div>
    </section>

    <div className="pt-2">
      <Link to="/" className="pill-outline no-underline">Back to Home</Link>
    </div>
  </div>
}