import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, randomUUID } from 'node:crypto';
import { chmodSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const tokenHash = token => createHash('sha256').update(token).digest('hex');
const hour = 60 * 60 * 1000;

export function openStore(filename, key) {
  if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(filename, { timeout: 5000 });
  if (filename !== ':memory:') chmodSync(filename, 0o600);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      submission TEXT UNIQUE NOT NULL,
      encrypted TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','cancelled')),
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS appointments_status ON appointments(status, created_at DESC);
    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      submission TEXT UNIQUE NOT NULL,
      encrypted TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS enquiries_received ON enquiries(created_at DESC);
    CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, csrf TEXT NOT NULL, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS limits (id TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
  `);

  const insert = db.prepare('INSERT INTO appointments (id, submission, encrypted, created_at, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(submission) DO NOTHING');
  const bySubmission = db.prepare('SELECT id FROM appointments WHERE submission = ?');
  const insertEnquiry = db.prepare('INSERT INTO enquiries (id, submission, encrypted, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(submission) DO NOTHING');
  const enquiryBySubmission = db.prepare('SELECT id FROM enquiries WHERE submission = ?');
  const listEnquiries = db.prepare('SELECT * FROM enquiries ORDER BY created_at DESC, id LIMIT ? OFFSET ?');
  const change = db.prepare('UPDATE appointments SET status = ?, updated_at = ? WHERE id = ? AND status = ?');
  const listAll = db.prepare('SELECT * FROM appointments ORDER BY created_at DESC, id LIMIT ? OFFSET ?');
  const listStatus = db.prepare('SELECT * FROM appointments WHERE status = ? ORDER BY created_at DESC, id LIMIT ? OFFSET ?');
  const sessionLookup = db.prepare('SELECT csrf FROM sessions WHERE token_hash = ? AND expires > ?');
  const addSession = db.prepare('INSERT INTO sessions VALUES (?, ?, ?)');
  const removeSession = db.prepare('DELETE FROM sessions WHERE token_hash = ?');
  const expireSessions = db.prepare('DELETE FROM sessions WHERE expires <= ?');
  const expireLimits = db.prepare('DELETE FROM limits WHERE expires <= ?');
  const rate = db.prepare(`
    INSERT INTO limits VALUES (?, 1, ?) ON CONFLICT(id) DO UPDATE SET
      count = CASE WHEN expires <= ? THEN 1 ELSE count + 1 END,
      expires = CASE WHEN expires <= ? THEN excluded.expires ELSE expires END
    RETURNING count
  `);

  function seal(id, values) {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    cipher.setAAD(Buffer.from(id));
    const encrypted = Buffer.concat([cipher.update(JSON.stringify(values), 'utf8'), cipher.final()]);
    return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64url');
  }

  function unseal(row) {
    const packet = Buffer.from(row.encrypted, 'base64url');
    const decipher = createDecipheriv('aes-256-gcm', key, packet.subarray(0, 12));
    decipher.setAAD(Buffer.from(row.id));
    decipher.setAuthTag(packet.subarray(12, 28));
    const data = Buffer.concat([decipher.update(packet.subarray(28)), decipher.final()]);
    return { id: row.id, status: row.status, createdAt: row.created_at, ...JSON.parse(data.toString('utf8')) };
  }

  return {
    createAppointment(submission, values) {
      const id = randomUUID();
      const now = Date.now();
      const hash = tokenHash(submission);
      insert.run(id, hash, seal(id, values), now, now);
      return bySubmission.get(hash).id;
    },
    createEnquiry(submission, values) {
      const id = randomUUID();
      const hash = tokenHash(submission);
      insertEnquiry.run(id, hash, seal(id, values), Date.now());
      return enquiryBySubmission.get(hash).id;
    },
    listEnquiries(page) {
      return listEnquiries.all(26, (page - 1) * 25).map(unseal);
    },
    listAppointments(status, page) {
      const offset = (page - 1) * 25;
      return (status ? listStatus.all(status, 26, offset) : listAll.all(26, offset)).map(unseal);
    },
    updateAppointment(id, from, to) {
      return change.run(to, Date.now(), id, from).changes === 1;
    },
    createSession() {
      const token = randomBytes(32).toString('base64url');
      const csrf = randomBytes(32).toString('base64url');
      addSession.run(tokenHash(token), csrf, Date.now() + 8 * hour);
      return token;
    },
    getSession(token) {
      return token ? sessionLookup.get(tokenHash(token), Date.now()) : undefined;
    },
    deleteSession(token) {
      removeSession.run(tokenHash(token));
    },
    allow(scope, address, maximum, interval) {
      const now = Date.now();
      const id = createHmac('sha256', key).update(scope + '\0' + address).digest('hex');
      return rate.get(id, now + interval, now, now).count <= maximum;
    },
    prune() {
      const now = Date.now();
      expireSessions.run(now);
      expireLimits.run(now);
    },
    close() { db.close(); }
  };
}
