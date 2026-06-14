import express from 'express'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import defaultContent from '../src/defaultContent.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_FILE = path.join(__dirname, 'content.json')

// --- Config ---
// Use a dedicated var so a host-injected PORT (e.g. from a preview runner) can't
// steal the Vite dev port. The Vite proxy in vite.config.js targets 4323.
const PORT = process.env.API_PORT || 4323
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'
const TOKEN = 'mehrabi-law-secret-token' // simple bearer token for a single-admin setup

// --- Storage helpers ---
function readContent() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'))
  } catch {
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultContent, null, 2))
    return defaultContent
  }
}
function writeContent(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2))
}
// Seed on first run
if (!fs.existsSync(DATA_FILE)) writeContent(defaultContent)

// --- App ---
const app = express()
app.use(express.json({ limit: '2mb' }))

function requireAuth(req, res, next) {
  const auth = req.headers.authorization || ''
  if (auth === `Bearer ${TOKEN}`) return next()
  res.status(401).json({ error: 'unauthorized' })
}

// Public: get content
app.get('/api/content', (req, res) => res.json(readContent()))

// Login -> returns token
app.post('/api/login', (req, res) => {
  if ((req.body?.password || '') === ADMIN_PASSWORD) return res.json({ token: TOKEN })
  res.status(401).json({ error: 'wrong-password' })
})

// Protected: save full content
app.put('/api/content', requireAuth, (req, res) => {
  if (!req.body || typeof req.body !== 'object') return res.status(400).json({ error: 'bad-body' })
  writeContent(req.body)
  res.json({ ok: true })
})

// Protected: reset to defaults
app.post('/api/reset', requireAuth, (req, res) => {
  writeContent(defaultContent)
  res.json(defaultContent)
})

app.listen(PORT, () => console.log(`  ➜  API:     http://localhost:${PORT}/`))
