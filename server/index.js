import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import db from './db.js';
import { generateParentLetter } from './ai-letter.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'zos-secret-key-change-in-production';

app.use(cors());
app.use(express.json());

// ── Auth middleware ──────────────────────────────────────────────────────────
function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: 'No token provided' });

  const token = header.split(' ')[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

// ── Auth routes ─────────────────────────────────────────────────────────────
app.post('/api/auth/register', (req, res) => {
  const { full_name, email, password, role } = req.body;
  if (!full_name || !email || !password) {
    return res.status(400).json({ message: 'full_name, email and password are required' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return res.status(409).json({ message: 'Email already registered' });

  const hash = bcrypt.hashSync(password, 10);
  const info = db.prepare(
    'INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)'
  ).run(full_name, email, hash, role || 'user');

  res.status(201).json({ id: info.lastInsertRowid });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: '24h',
  });

  res.json({ token, user: { id: user.id, full_name: user.full_name, role: user.role } });
});

// ── Protected routes ────────────────────────────────────────────────────────
app.use('/api', authMiddleware);

// ── Dashboard ───────────────────────────────────────────────────────────────
app.get('/api/dashboard/metrics', (_req, res) => {
  const totalChildren = db.prepare('SELECT COUNT(*) as c FROM children').get().c;
  const reEnrolled = db.prepare("SELECT COUNT(*) as c FROM children WHERE status = 'enrolled'").get().c;
  const schools = db.prepare('SELECT COUNT(*) as c FROM schools').get().c;
  const ngoSupports = 0;

  res.json({ totalChildren, reEnrolled, schools, ngoSupports });
});

// ── Schools ─────────────────────────────────────────────────────────────────
app.post('/api/schools', (req, res) => {
  const { name, district } = req.body;
  if (!name) return res.status(400).json({ message: 'School name is required' });

  const info = db.prepare('INSERT INTO schools (name, district) VALUES (?, ?)').run(name, district || null);
  res.status(201).json({ id: info.lastInsertRowid, name, district });
});

app.get('/api/schools', (_req, res) => {
  const rows = db.prepare('SELECT * FROM schools ORDER BY id DESC').all();
  res.json(rows);
});

// ── Children ────────────────────────────────────────────────────────────────
app.get('/api/children', (_req, res) => {
  const rows = db.prepare('SELECT * FROM children ORDER BY id DESC').all();
  res.json(rows);
});

app.get('/api/children/:id', (req, res) => {
  const child = db.prepare('SELECT * FROM children WHERE id = ?').get(req.params.id);
  if (!child) return res.status(404).json({ message: 'Child not found' });
  res.json(child);
});

app.post('/api/children', (req, res) => {
  const { full_name, dob, gender, district, parent_name, parent_phone, parent_email, dropout_reason } = req.body;
  if (!full_name) return res.status(400).json({ message: 'full_name is required' });

  const info = db.prepare(
    `INSERT INTO children (full_name, dob, gender, district, parent_name, parent_phone, parent_email, dropout_reason)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(full_name, dob || null, gender || null, district || null, parent_name || null, parent_phone || null, parent_email || null, dropout_reason || null);

  res.status(201).json({ id: info.lastInsertRowid });
});

// ── Attendance ──────────────────────────────────────────────────────────────
app.post('/api/attendance', async (req, res) => {
  const { child_id, date, status } = req.body;
  if (!child_id || !date || !status) {
    return res.status(400).json({ message: 'child_id, date, and status are required' });
  }

  const child = db.prepare('SELECT * FROM children WHERE id = ?').get(child_id);
  if (!child) return res.status(404).json({ message: 'Child not found' });

  const info = db.prepare(
    'INSERT INTO attendance (child_id, date, status) VALUES (?, ?, ?)'
  ).run(child_id, date, status);

  // If absent → auto-generate AI parent letter
  if (status === 'absent') {
    try {
      const letterBody = await generateParentLetter(child, date);

      db.prepare(
        `INSERT INTO parent_letters
           (child_id, attendance_id, absence_date, student_name, parent_name, parent_phone, parent_email, body)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        child.id,
        info.lastInsertRowid,
        date,
        child.full_name,
        child.parent_name || null,
        child.parent_phone || null,
        child.parent_email || null,
        letterBody
      );

      console.log(`[AI] Generated parent letter for ${child.full_name} (absence ${date})`);
    } catch (err) {
      console.error('Failed to generate parent letter:', err);
    }
  }

  res.status(201).json({ id: info.lastInsertRowid, letterGenerated: status === 'absent' });
});

app.get('/api/attendance/latest-absences', (_req, res) => {
  const rows = db.prepare(
    `SELECT a.id, a.date, a.status, c.full_name
     FROM attendance a
     JOIN children c ON c.id = a.child_id
     WHERE a.status = 'absent'
     ORDER BY a.date DESC, a.id DESC
     LIMIT 10`
  ).all();
  res.json(rows);
});

// ── Parent Letters ──────────────────────────────────────────────────────────
app.get('/api/parent-letters', (_req, res) => {
  const rows = db.prepare('SELECT * FROM parent_letters ORDER BY id DESC').all();
  res.json(rows);
});

app.get('/api/parent-letters/:id', (req, res) => {
  const letter = db.prepare('SELECT * FROM parent_letters WHERE id = ?').get(req.params.id);
  if (!letter) return res.status(404).json({ message: 'Letter not found' });
  res.json(letter);
});

// Send a single letter (mock SMS / email)
app.post('/api/parent-letters/:id/send', (req, res) => {
  const letter = db.prepare('SELECT * FROM parent_letters WHERE id = ?').get(req.params.id);
  if (!letter) return res.status(404).json({ message: 'Letter not found' });
  if (letter.status === 'sent') return res.status(400).json({ message: 'Letter already sent' });

  // Mock SMS / email sending
  if (letter.parent_phone) {
    console.log(`[SMS MOCK] Sending letter to ${letter.parent_phone} for student ${letter.student_name}`);
  }
  if (letter.parent_email) {
    console.log(`[EMAIL MOCK] Sending letter to ${letter.parent_email} for student ${letter.student_name}`);
  }
  if (!letter.parent_phone && !letter.parent_email) {
    console.log(`[NOTIFICATION] No phone/email on file for ${letter.student_name}. Letter stored for manual delivery.`);
  }

  db.prepare("UPDATE parent_letters SET status = 'sent', sent_at = datetime('now') WHERE id = ?").run(letter.id);
  res.json({ success: true, message: 'Letter sent (mock)' });
});

// Regenerate a letter with AI
app.post('/api/parent-letters/:id/regenerate', async (req, res) => {
  const letter = db.prepare('SELECT * FROM parent_letters WHERE id = ?').get(req.params.id);
  if (!letter) return res.status(404).json({ message: 'Letter not found' });

  const child = db.prepare('SELECT * FROM children WHERE id = ?').get(letter.child_id);
  if (!child) return res.status(404).json({ message: 'Child not found' });

  try {
    const newBody = await generateParentLetter(child, letter.absence_date);
    db.prepare("UPDATE parent_letters SET body = ?, status = 'draft', sent_at = NULL WHERE id = ?").run(newBody, letter.id);
    const updated = db.prepare('SELECT * FROM parent_letters WHERE id = ?').get(letter.id);
    res.json(updated);
  } catch (err) {
    console.error('Regeneration failed:', err);
    res.status(500).json({ message: 'Failed to regenerate letter' });
  }
});

// Generate letters for all absences that don't have one yet
app.post('/api/parent-letters/generate-for-absences', async (_req, res) => {
  const absences = db.prepare(
    `SELECT a.id AS attendance_id, a.date, a.child_id, c.*
     FROM attendance a
     JOIN children c ON c.id = a.child_id
     WHERE a.status = 'absent'
       AND NOT EXISTS (
         SELECT 1 FROM parent_letters pl WHERE pl.attendance_id = a.id
       )`
  ).all();

  let generated = 0;
  for (const row of absences) {
    try {
      const letterBody = await generateParentLetter(row, row.date);
      db.prepare(
        `INSERT INTO parent_letters
           (child_id, attendance_id, absence_date, student_name, parent_name, parent_phone, parent_email, body)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(row.child_id, row.attendance_id, row.date, row.full_name, row.parent_name, row.parent_phone, row.parent_email, letterBody);
      generated++;
    } catch (err) {
      console.error(`Failed to generate letter for child ${row.child_id}:`, err);
    }
  }

  res.json({ generated });
});

// Send all draft letters
app.post('/api/parent-letters/send-all-drafts', (_req, res) => {
  const drafts = db.prepare("SELECT * FROM parent_letters WHERE status = 'draft'").all();

  let sent = 0;
  for (const letter of drafts) {
    if (letter.parent_phone) {
      console.log(`[SMS MOCK] Sending to ${letter.parent_phone} for ${letter.student_name}`);
    }
    if (letter.parent_email) {
      console.log(`[EMAIL MOCK] Sending to ${letter.parent_email} for ${letter.student_name}`);
    }

    db.prepare("UPDATE parent_letters SET status = 'sent', sent_at = datetime('now') WHERE id = ?").run(letter.id);
    sent++;
  }

  res.json({ sent });
});

// ── Start ───────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
