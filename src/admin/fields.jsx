import { useState } from 'react'
import { ArrowUp, ArrowDown, Trash2 } from 'lucide-react'
import { assets, src } from '../content/store.jsx'
import { uploadImage } from './api.js'

const box = 'mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-normal'

export function Text({ label, value, onChange, multiline, hint, ...props }) {
  const Tag = multiline ? 'textarea' : 'input'
  return (
    <label className="block text-sm font-semibold">
      {label}
      <Tag className={box} rows={multiline ? 4 : undefined} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...props} />
      {hint && <span className="mt-1 block text-xs font-normal text-neutral-500">{hint}</span>}
    </label>
  )
}

// Keeps what is typed as text, so the box can be empty while you retype a price.
export function Price({ value, onChange }) {
  const [text, setText] = useState(String(value))
  const [last, setLast] = useState(value)
  if (value !== last) { // changed from outside, for example by Discard
    setLast(value)
    if (Number(text) !== value) setText(String(value))
  }
  return (
    <Text label="Price ₹" inputMode="decimal" value={text} onBlur={() => setText(String(value))}
      onChange={(v) => {
        if (!/^\d{0,6}(\.\d{0,2})?$/.test(v)) return
        setText(v)
        onChange(Number(v) || 0)
      }} />
  )
}

export function Select({ label, value, onChange, options }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <select className={box} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </label>
  )
}

export function Check({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 text-sm font-semibold">
      <input type="checkbox" className="size-4" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}

export function Image({ label, value, onChange, optional }) {
  const [state, setState] = useState('')
  const pick = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setState('Uploading…')
    try { onChange(await uploadImage(file)); setState('') }
    catch (err) { setState(err.message) }
  }
  return (
    <div className="text-sm">
      <p className="font-semibold">{label}</p>
      <div className="mt-1 flex items-center gap-3">
        {value
          ? <img src={src(value)} alt="" className="size-20 rounded-lg border border-neutral-300 bg-neutral-100 object-contain" />
          : <div className="grid size-20 place-items-center rounded-lg border border-dashed border-neutral-300 text-xs text-neutral-500">No image</div>}
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <label className="relative cursor-pointer rounded-lg bg-neutral-900 px-3 py-2 font-semibold text-white focus-within:outline-2">
            Upload image
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pick} />
          </label>
          <select aria-label={`${label}: choose a built-in image`} className="max-w-full rounded-lg border border-neutral-300 bg-white px-2 py-1"
            value={assets[value] ? value : ''} onChange={(e) => e.target.value && onChange(e.target.value)}>
            <option value="">Built-in images…</option>
            {Object.keys(assets).map((a) => <option key={a} value={a}>{a.slice(6)}</option>)}
          </select>
          {optional && value && <button type="button" className="text-red-700 underline" onClick={() => onChange('')}>Remove image</button>}
        </div>
      </div>
      <p role="status" className="mt-1 text-red-700">{state}</p>
    </div>
  )
}

export function Card({ title, children }) {
  return (
    <div className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4">
      {title && <h3 className="text-base font-bold">{title}</h3>}
      {children}
    </div>
  )
}

export function Add({ onClick, children }) {
  return <button type="button" onClick={onClick} className="w-full rounded-lg border-2 border-dashed border-neutral-300 py-3 text-sm font-semibold">{children}</button>
}

export const move = (list, i, d) => {
  const next = [...list]
  const [item] = next.splice(i, 1)
  next.splice(i + d, 0, item)
  return next
}

export function RowTools({ list, index, onChange, name, confirmText }) {
  const btn = 'grid size-9 place-items-center rounded-lg border border-neutral-300 bg-white disabled:opacity-30'
  return (
    <div className="flex justify-end gap-1">
      <button type="button" className={btn} disabled={index === 0} onClick={() => onChange(move(list, index, -1))} aria-label={`Move ${name} up`}><ArrowUp size={16} /></button>
      <button type="button" className={btn} disabled={index === list.length - 1} onClick={() => onChange(move(list, index, 1))} aria-label={`Move ${name} down`}><ArrowDown size={16} /></button>
      {confirmText !== false && (
        <button type="button" className={`${btn} text-red-700`} onClick={() => confirm(confirmText || `Delete ${name}?`) && onChange(list.filter((_, i) => i !== index))} aria-label={`Delete ${name}`}><Trash2 size={16} /></button>
      )}
    </div>
  )
}
