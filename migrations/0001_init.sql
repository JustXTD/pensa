CREATE TABLE waitlist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  lang TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  ref TEXT,
  confirm TEXT UNIQUE,
  confirm_until INTEGER,
  token TEXT UNIQUE,
  place INTEGER,
  created_at INTEGER NOT NULL,
  confirmed_at INTEGER
);
CREATE INDEX waitlist_place ON waitlist(place);
CREATE INDEX waitlist_ref ON waitlist(ref);
CREATE TABLE messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  topic TEXT NOT NULL,
  msg TEXT NOT NULL,
  lang TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE hits (key TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL);
