const KEY = 'ww-admin'
export const getPassword = () => sessionStorage.getItem(KEY) || ''
export const setPassword = (p) => (p ? sessionStorage.setItem(KEY, p) : sessionStorage.removeItem(KEY))

export async function api(path, method = 'GET', body) {
  const res = await fetch(`/api/${path}`, {
    method,
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', 'x-admin-password': encodeURIComponent(getPassword()) },
    body: body && JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok || !data) {
    throw new Error(data?.error || `The server part of the site did not answer (/api/${path.split('?')[0]}, error ${res.status}). Check that the api and server folders were deployed.`)
  }
  return data
}

// Shrinks photos in the browser before upload, keeping transparency where possible.
export async function uploadImage(file) {
  const bitmap = await createImageBitmap(file).catch(() => { throw new Error('That file is not a readable image.') })
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  let dataUrl = canvas.toDataURL('image/webp', 0.84)
  if (!dataUrl.startsWith('data:image/webp')) // some browsers cannot write WebP
    dataUrl = canvas.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.84)
  return (await api('upload', 'POST', { dataUrl })).url
}
