import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'data', 'school.db');

import fs from 'fs';
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name   TEXT NOT NULL,
    email       TEXT NOT NULL UNIQUE,
    password    TEXT NOT NULL,
    role        TEXT NOT NULL DEFAULT 'user',
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS schools (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    district    TEXT,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS children (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name       TEXT NOT NULL,
    dob             TEXT,
    gender          TEXT,
    district        TEXT,
    parent_name     TEXT,
    parent_phone    TEXT,
    parent_email    TEXT,
    dropout_reason  TEXT,
    status          TEXT NOT NULL DEFAULT 'enrolled',
    school_id       INTEGER REFERENCES schools(id),
    created_at      TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS attendance (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    child_id    INTEGER NOT NULL REFERENCES children(id),
    date        TEXT NOT NULL,
    status      TEXT NOT NULL DEFAULT 'present',
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS parent_letters (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    child_id        INTEGER NOT NULL REFERENCES children(id),
    attendance_id   INTEGER REFERENCES attendance(id),
    absence_date    TEXT NOT NULL,
    student_name    TEXT NOT NULL,
    parent_name     TEXT,
    parent_phone    TEXT,
    parent_email    TEXT,
    body            TEXT NOT NULL,
    status          TEXT NOT NULL DEFAULT 'draft',
    sent_at         TEXT,
    created_at      TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export default db;
