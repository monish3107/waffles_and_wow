import { useEffect, useState } from 'react'
import App from './App.jsx'
import { ContentContext, applyTheme, merge } from './content/store.jsx'

const KEY = 'ww-content'
const inAdminPreview = new URLSearchParams(location.search).has('preview') && window.parent !== window
const cached = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }

export default function Site() {
  const [content, setContent] = useState(() => (cached() ? merge(cached()) : null))

  useEffect(() => {
    if (inAdminPreview) {
      // The admin page sends its unsaved draft here.
      const onMessage = (e) => {
        if (e.origin === location.origin && e.source === window.parent && e.data?.type === 'ww-content') setContent(merge(e.data.content))
      }
      addEventListener('message', onMessage)
      window.parent.postMessage({ type: 'ww-ready' }, location.origin)
      return () => removeEventListener('message', onMessage)
    }
    fetch('/api/content', { signal: AbortSignal.timeout(4000) })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(({ content: saved }) => {
        try { saved ? localStorage.setItem(KEY, JSON.stringify(saved)) : localStorage.removeItem(KEY) } catch { /* storage off */ }
        setContent(merge(saved))
      })
      .catch(() => setContent((now) => now ?? merge(null)))
  }, [])

  useEffect(() => { if (content) applyTheme(content.theme) }, [content])

  if (!content) return null
  return <ContentContext.Provider value={content}><App /></ContentContext.Provider>
}
