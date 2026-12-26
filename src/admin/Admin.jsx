import { useCallback, useEffect, useRef, useState } from 'react'
import { api, getPassword, setPassword } from './api.js'
import { defaults, merge } from '../content/store.jsx'
import * as panels from './panels.jsx'

const tabs = [['Sections', 'Sections'], ['Content', 'Text & images'], ['Menu', 'Menu'], ['Gallery', 'Gallery'], ['Reviews', 'Reviews'], ['Design', 'Colours & fonts'], ['Shop', 'Shop details']]
const button = 'rounded-lg px-2.5 py-2 text-sm font-semibold disabled:opacity-40 sm:px-4'

export default function Admin() {
  const [content, setContent] = useState(null)
  const [saved, setSaved] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const [problems, setProblems] = useState([])

  useEffect(() => {
    api('health').then((d) => setProblems(d.problems || [])).catch((e) => setProblems([e.message]))
  }, [])

  const open = useCallback(async (password) => {
    setBusy(true); setError('')
    try {
      setPassword(password)
      await api('login', 'POST')
      const { content: stored } = await api(`content?fresh=${Date.now()}`)
      const loaded = merge(stored)
      setContent(loaded); setSaved(loaded)
    } catch (e) { setPassword(''); setError(e.message) }
    setBusy(false)
  }, [])

  useEffect(() => { document.title = 'Admin | Waffles & Wow'; if (getPassword()) open(getPassword()) }, [open])

  if (!content) {
    return (
      <main className="grid min-h-dvh place-items-center bg-neutral-100 p-5 text-neutral-900">
        <form className="w-full max-w-sm space-y-3 rounded-xl bg-white p-6 shadow" onSubmit={(e) => { e.preventDefault(); open(e.target.password.value) }}>
          <h1 className="text-2xl font-bold">Website admin</h1>
          <label className="block text-sm font-semibold">Password
            <input name="password" type="password" required autoComplete="current-password" className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2" />
          </label>
          <button className={`${button} w-full bg-neutral-900 text-white`} disabled={busy}>Log in</button>
          <p role="alert" className="text-sm text-red-700">{error}</p>
          {problems.length > 0 && (
            <div className="rounded-lg bg-amber-100 p-3 text-sm text-amber-950">
              <p className="font-bold">Setup needs attention</p>
              <ul className="mt-1 list-disc space-y-1 pl-4">{problems.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
          )}
        </form>
      </main>
    )
  }
  return <Editor content={content} setContent={setContent} saved={saved} setSaved={setSaved} logout={() => { setPassword(''); setContent(null) }} />
}

function Editor({ content, setContent, saved, setSaved, logout }) {
  const [tab, setTab] = useState('Sections')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [phone, setPhone] = useState(true)
  const [preview, setPreview] = useState(false) // small screens toggle
  const frame = useRef(null)
  const latest = useRef(content)
  latest.current = content
  const dirty = content !== saved
  const Panel = panels[tab]

  const send = useCallback(() => frame.current?.contentWindow?.postMessage({ type: 'ww-content', content: latest.current }, location.origin), [])
  useEffect(send, [content, send])
  useEffect(() => {
    const ready = (e) => e.origin === location.origin && e.data?.type === 'ww-ready' && send()
    addEventListener('message', ready)
    return () => removeEventListener('message', ready)
  }, [send])
  useEffect(() => {
    if (!dirty) return
    const warn = (e) => e.preventDefault()
    addEventListener('beforeunload', warn)
    return () => removeEventListener('beforeunload', warn)
  }, [dirty])

  const save = async () => {
    setBusy(true); setStatus('Saving…')
    const sending = content
    try {
      await api('content', 'PUT', { content: sending })
      setSaved(sending); setStatus('Saved. Visitors see it within about a minute.')
    } catch (e) { setStatus(`Not saved: ${e.message}`) }
    setBusy(false)
  }

  const download = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' }))
    a.download = 'waffles-and-wow-content.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const restore = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (!Array.isArray(data.sections) || !data.menu) throw new Error()
      setContent(merge(data)); setStatus('Backup loaded. Press Save to publish it.')
    } catch { setStatus('That file is not a site backup.') }
  }

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-neutral-100 text-neutral-900">
      <header className="flex flex-wrap items-center gap-2 border-b border-neutral-200 bg-white px-4 py-2">
        <h1 className="mr-auto text-lg font-bold max-sm:sr-only">Website admin</h1>
        <span role="status" className="text-sm empty:hidden max-sm:w-full">{status || (dirty ? 'Unsaved changes' : '')}</span>
        <button className={`${button} border border-neutral-300 lg:hidden`} onClick={() => setPreview(!preview)}>{preview ? 'Edit' : 'Preview'}</button>
        <button className={`${button} border border-neutral-300`} disabled={!dirty} onClick={() => confirm('Discard unsaved changes?') && (setContent(saved), setStatus(''))}>Discard</button>
        <button className={`${button} bg-green-700 text-white`} disabled={!dirty || busy} onClick={save}>Save</button>
        <a className={`${button} border border-neutral-300`} href="/" target="_blank" rel="noreferrer">View site</a>
        <button className={`${button} underline`} onClick={() => (!dirty || confirm('Log out without saving?')) && logout()}>Log out</button>
      </header>
      <div className="flex min-h-0 flex-1">
        <div className={`${preview ? 'hidden' : 'flex'} w-full min-w-0 flex-col lg:flex lg:w-[30rem] lg:shrink-0`}>
          <nav aria-label="Admin sections" className="flex shrink-0 gap-1 overflow-x-auto border-b border-neutral-200 bg-white p-2 sm:flex-wrap">
            {tabs.map(([id, label]) => (
              <button key={id} aria-current={tab === id} onClick={() => setTab(id)} className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${tab === id ? 'bg-neutral-900 text-white' : 'bg-neutral-100'}`}>{label}</button>
            ))}
          </nav>
          <div key={tab} className="relative flex-1 space-y-3 overflow-y-auto overscroll-contain p-3">
            <Panel c={content} set={(next) => { setStatus(''); setContent(next) }} />
            <div className="flex flex-wrap gap-3 border-t border-neutral-300 pt-4 text-sm">
              <button className="underline" onClick={download}>Download backup</button>
              <label className="relative cursor-pointer underline">Load backup<input type="file" accept="application/json" className="sr-only" onChange={restore} /></label>
              <button className="text-red-700 underline" onClick={() => confirm('Put back the original website? Press Save afterwards to publish it.') && setContent(structuredClone(defaults))}>Restore original site</button>
            </div>
          </div>
        </div>
        <div className={`${preview ? 'flex' : 'hidden'} min-w-0 flex-1 flex-col items-center gap-2 p-3 lg:flex`}>
          <div className="hidden gap-1 lg:flex">
            {[[true, 'Phone'], [false, 'Full width']].map(([value, label]) => (
              <button key={label} aria-pressed={phone === value} onClick={() => setPhone(value)} className={`rounded-full px-3 py-1 text-sm ${phone === value ? 'bg-neutral-900 text-white' : 'bg-white'}`}>{label}</button>
            ))}
          </div>
          <iframe ref={frame} src="/?preview=1" title="Live preview" className={`min-h-0 w-full flex-1 rounded-xl border border-neutral-300 bg-white ${phone ? 'max-w-[390px]' : ''}`} />
        </div>
      </div>
    </div>
  )
}
