import { Navigate, Route, Routes } from 'react-router-dom'
import { Suspense, lazy, useEffect, useState } from 'react'
import Layout from './components/Layout'
import { loadPrefs, savePrefs } from './lib/store'
import type { Prefs } from './lib/types'
import { PrefsContext } from './lib/prefs-context'

const Home = lazy(() => import('./pages/Home'))
const Bible = lazy(() => import('./pages/Bible'))
const BibleSearch = lazy(() => import('./pages/BibleSearch'))
const BibleVersions = lazy(() => import('./pages/BibleVersions'))
const Hymns = lazy(() => import('./pages/Hymns'))
const HymnDetail = lazy(() => import('./pages/HymnDetail'))
const MusicSheet = lazy(() => import('./pages/MusicSheet'))
const NumberSearch = lazy(() => import('./pages/NumberSearch'))
const Notes = lazy(() => import('./pages/Notes'))
const NoteEditor = lazy(() => import('./pages/NoteEditor'))
const About = lazy(() => import('./pages/About'))
const Favorites = lazy(() => import('./pages/Favorites'))
const Feedback = lazy(() => import('./pages/Feedback'))
const Settings = lazy(() => import('./pages/Settings'))

function Fallback() {
  return <div className="card mx-auto max-w-xl py-10 text-center text-muted">Loading…</div>
}

export default function App() {
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs)
  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme
    document.documentElement.style.setProperty('--reader-size', prefs.fontSize + 'px')
    savePrefs(prefs)
  }, [prefs])

  return (
    <PrefsContext.Provider value={{ prefs, setPrefs }}>
      <Suspense fallback={<Fallback />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/bible" element={<Bible />} />
            <Route path="/bible/search" element={<BibleSearch />} />
            <Route path="/bible/versions" element={<BibleVersions />} />
            <Route path="/bible/:bookId/:chapter" element={<Bible />} />
            <Route path="/hymns" element={<Hymns />} />
            <Route path="/hymns/number" element={<NumberSearch />} />
            <Route path="/hymns/:number" element={<HymnDetail />} />
            <Route path="/hymns/:number/sheet" element={<MusicSheet />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/notes/:id" element={<NoteEditor />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </PrefsContext.Provider>
  )
}
