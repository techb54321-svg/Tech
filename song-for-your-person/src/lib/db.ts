// The database: one SQLite file (data/app.db) using the SQLite engine that is
// built into Node.js, so there is nothing extra to install or run.
import "server-only";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { config } from "./config";
import type { Lyrics, Order, OrderStatus, SongRequest } from "./types";

let db: DatabaseSync | null = null;

function getDb() {
  if (db) return db;
  fs.mkdirSync(config.dataDir, { recursive: true });
  db = new DatabaseSync(path.join(config.dataDir, "app.db"));
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      share_id TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      status TEXT NOT NULL,
      request_json TEXT NOT NULL,
      lyrics_json TEXT NOT NULL,
      regenerations INTEGER NOT NULL DEFAULT 0,
      stripe_session_id TEXT,
      music_prompt TEXT,
      audio_file TEXT,
      audio_mime TEXT,
      error TEXT,
      generation_attempts INTEGER NOT NULL DEFAULT 0
    );
  `);
  return db;
}

type Row = Record<string, string | number | null>;

function toOrder(r: Row): Order {
  return {
    id: r.id as string,
    shareId: r.share_id as string,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
    status: r.status as OrderStatus,
    request: JSON.parse(r.request_json as string),
    lyrics: JSON.parse(r.lyrics_json as string),
    regenerations: Number(r.regenerations),
    stripeSessionId: (r.stripe_session_id as string) ?? null,
    musicPrompt: (r.music_prompt as string) ?? null,
    audioFile: (r.audio_file as string) ?? null,
    audioMime: (r.audio_mime as string) ?? null,
    error: (r.error as string) ?? null,
    generationAttempts: Number(r.generation_attempts),
  };
}

const now = () => new Date().toISOString();
/** Long random IDs: knowing one is what lets you see an order or a song. */
const randomId = (bytes: number) => crypto.randomBytes(bytes).toString("base64url");

export function createOrder(request: SongRequest, lyrics: Lyrics): Order {
  const id = randomId(16);
  const t = now();
  getDb()
    .prepare(
      `INSERT INTO orders (id, share_id, created_at, updated_at, status, request_json, lyrics_json)
       VALUES (?, ?, ?, ?, 'draft', ?, ?)`,
    )
    .run(id, randomId(12), t, t, JSON.stringify(request), JSON.stringify(lyrics));
  return getOrder(id)!;
}

export function getOrder(id: string): Order | null {
  const r = getDb().prepare(`SELECT * FROM orders WHERE id = ?`).get(id) as Row | undefined;
  return r ? toOrder(r) : null;
}

export function getOrderByShareId(shareId: string): Order | null {
  const r = getDb().prepare(`SELECT * FROM orders WHERE share_id = ?`).get(shareId) as
    | Row
    | undefined;
  return r ? toOrder(r) : null;
}

/** Saves new lyrics while the order is still a draft. Returns false if not allowed. */
export function updateDraftLyrics(
  id: string,
  request: SongRequest,
  lyrics: Lyrics,
  maxRegenerations: number,
): boolean {
  const res = getDb()
    .prepare(
      `UPDATE orders SET request_json = ?, lyrics_json = ?, regenerations = regenerations + 1, updated_at = ?
       WHERE id = ? AND status = 'draft' AND regenerations < ?`,
    )
    .run(JSON.stringify(request), JSON.stringify(lyrics), now(), id, maxRegenerations);
  return res.changes === 1;
}

export function setStripeSession(id: string, sessionId: string) {
  getDb()
    .prepare(`UPDATE orders SET stripe_session_id = ?, updated_at = ? WHERE id = ? AND status = 'draft'`)
    .run(sessionId, now(), id);
}

/**
 * Marks a draft as paid. Only succeeds once per order, so if Stripe sends the
 * same webhook twice we still only make (and pay ElevenLabs for) one song.
 */
export function markPaid(id: string): boolean {
  const res = getDb()
    .prepare(`UPDATE orders SET status = 'paid', updated_at = ? WHERE id = ? AND status = 'draft'`)
    .run(now(), id);
  return res.changes === 1;
}

/** Moves a paid (or failed) order to "generating". Only one caller can win. */
export function claimForGeneration(id: string, maxAttempts: number): boolean {
  const res = getDb()
    .prepare(
      `UPDATE orders SET status = 'generating', error = NULL,
         generation_attempts = generation_attempts + 1, updated_at = ?
       WHERE id = ? AND status IN ('paid', 'failed') AND generation_attempts < ?`,
    )
    .run(now(), id, maxAttempts);
  return res.changes === 1;
}

export function markReady(id: string, audioFile: string, audioMime: string, musicPrompt: string) {
  getDb()
    .prepare(
      `UPDATE orders SET status = 'ready', audio_file = ?, audio_mime = ?, music_prompt = ?, error = NULL, updated_at = ?
       WHERE id = ?`,
    )
    .run(audioFile, audioMime, musicPrompt, now(), id);
}

export function markFailed(id: string, error: string) {
  getDb()
    .prepare(`UPDATE orders SET status = 'failed', error = ?, updated_at = ? WHERE id = ?`)
    .run(error.slice(0, 500), now(), id);
}
