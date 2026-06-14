import defaultContent from './defaultContent.js'

const TOKEN_KEY = 'mehrabi_admin_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY) || ''
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

export async function fetchContent() {
  try {
    // no-store so the page always reads the latest saved content, never a cached copy
    const res = await fetch('/api/content', { cache: 'no-store' })
    if (!res.ok) throw new Error('bad')
    return await res.json()
  } catch {
    return defaultContent // fallback if the API is down
  }
}

export async function login(password) {
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  })
  if (!res.ok) throw new Error('wrong-password')
  const { token } = await res.json()
  setToken(token)
  return token
}

export async function saveContent(content) {
  const res = await fetch('/api/content', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(content),
  })
  if (res.status === 401) throw new Error('unauthorized')
  if (!res.ok) throw new Error('save-failed')
  return true
}

export async function resetContent() {
  const res = await fetch('/api/reset', {
    method: 'POST',
    headers: { Authorization: `Bearer ${getToken()}` },
  })
  if (!res.ok) throw new Error('reset-failed')
  return await res.json()
}
