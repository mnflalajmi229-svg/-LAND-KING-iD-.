const Database = require('better-sqlite3');
const path = require('node:path');
const fs = require('node:fs');

const dir = path.join(__dirname, '..', 'data');
fs.mkdirSync(dir, { recursive: true });

const db = new Database(path.join(dir, 'land-king.sqlite'));
db.pragma('journal_mode = WAL');

db.exec(`
CREATE TABLE IF NOT EXISTS flights (
  id TEXT PRIMARY KEY,
  channel_id TEXT NOT NULL,
  message_id TEXT,
  captain_id TEXT NOT NULL,
  captain_psn TEXT NOT NULL,
  copilot_id TEXT NOT NULL,
  copilot_psn TEXT NOT NULL,
  flight_time TEXT NOT NULL,
  boarding_time TEXT NOT NULL,
  takeoff_time TEXT NOT NULL,
  seats INTEGER NOT NULL DEFAULT 99,
  closed INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS passengers (
  flight_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  PRIMARY KEY (flight_id, user_id)
);

CREATE TABLE IF NOT EXISTS points (
  user_id TEXT PRIMARY KEY,
  points INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS police_duty (
  user_id TEXT PRIMARY KEY,
  logged_in INTEGER NOT NULL DEFAULT 0,
  login_at TEXT,
  logout_at TEXT
);

CREATE TABLE IF NOT EXISTS tickets (
  channel_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  ticket_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ticket_counters (
  ticket_type TEXT PRIMARY KEY,
  last_number INTEGER NOT NULL DEFAULT 0
);

INSERT OR IGNORE INTO ticket_counters (ticket_type, last_number)
VALUES ('مساعدة', 0), ('قيادة', 0);

CREATE TABLE IF NOT EXISTS admin_points (
  user_id TEXT PRIMARY KEY,
  points INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS fines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  officer_id TEXT NOT NULL,
  violation_type TEXT NOT NULL,
  amount INTEGER NOT NULL,
  paid INTEGER NOT NULL DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_fines_user
ON fines (guild_id, user_id);
`);

module.exports = db;
