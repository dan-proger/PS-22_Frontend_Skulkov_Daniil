import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomBytes } from 'node:crypto';
const home = resolve(process.env.DATA_DIR || 'server/data');
export const uploads = resolve(home, 'uploads');
mkdirSync(uploads, { recursive: true });
const key = resolve(home, 'jwt.key');
if (!process.env.JWT_SECRET && !existsSync(key))
    writeFileSync(key, randomBytes(48).toString('hex'), { mode: 0o600 });
export const secret = process.env.JWT_SECRET || readFileSync(key, 'utf8');
export const db = new DatabaseSync(resolve(home, 'slides.db'));
db.exec(`PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE NOT NULL,salt TEXT NOT NULL,hash TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS presentations(id TEXT PRIMARY KEY,owner INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,data TEXT NOT NULL,changed INTEGER NOT NULL);`);
