import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { neon } from '@neondatabase/serverless';
import type { ExecutionDayRow, SectionId } from '../src/domain/progression.ts';
import { createInitialExecutionLog, isSectionId } from '../src/domain/progression.ts';

export type ActivityEventType =
  | 'login'
  | 'logout'
  | 'activation'
  | 'completed_challenge'
  | 'access_granted'
  | 'access_revoked'
  | 'access_reactivated'
  | 'access_deleted'
  | 'denied_login';

export interface ActivityEvent {
  id: string;
  type: ActivityEventType;
  email: string;
  detail: string;
  timestamp: string;
}

export interface MemberRecord {
  email: string;
  name: string;
  active: boolean;
  passwordHash: string | null;
  tokenVersion: number;
  grantedAt: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
  lastLogoutAt: string | null;
  completedTasks: string[];
  notes: Record<string, string>;
  executionLog: ExecutionDayRow[];
  lastSection: SectionId;
}

export interface AdminConfigRecord {
  adminEmail: string | null;
  adminPasswordHash: string | null;
  adminTokenVersion: number;
  sessionSecret: string | null;
}

export interface StoreSchema {
  adminEmail: string | null;
  adminPasswordHash: string | null;
  adminTokenVersion: number;
  sessionSecret?: string | null;
  members: Record<string, MemberRecord>;
  activityLog: ActivityEvent[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'members-store.json');
const MAX_ACTIVITY_EVENTS = 250;

const ALLOWED_EVENT_TYPES = new Set<ActivityEventType>([
  'login',
  'logout',
  'activation',
  'completed_challenge',
  'access_granted',
  'access_revoked',
  'access_reactivated',
  'access_deleted',
  'denied_login',
]);

function getDatabaseUrl(): string {
  return process.env.DATABASE_URL?.trim() || '';
}

export function isDatabaseConfigured(): boolean {
  return getDatabaseUrl().length > 0;
}

function toIsoString(value: unknown, fallback: string): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    return value;
  }
  return fallback;
}

function toNullableIsoString(value: unknown): string | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    return value;
  }
  return null;
}

function parseJsonValue<T>(value: unknown, fallback: T): T {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return (value as T) ?? fallback;
}

export function normalizeMemberRecord(
  raw: Record<string, unknown>,
  fallbackEmail = '',
): MemberRecord {
  const nowFallback = new Date().toISOString();
  const email =
    typeof raw.email === 'string' && raw.email.trim() ? raw.email.trim().toLowerCase() : fallbackEmail;
  const createdAt = toIsoString(raw.createdAt ?? raw.created_at, nowFallback);
  const grantedAt = toIsoString(raw.grantedAt ?? raw.granted_at, createdAt);
  const updatedAt = toIsoString(raw.updatedAt ?? raw.updated_at, createdAt);

  const rawTasks = parseJsonValue<unknown>(raw.completedTasks ?? raw.completed_tasks, []);
  const completedTasks = Array.isArray(rawTasks)
    ? rawTasks.filter((item): item is string => typeof item === 'string')
    : [];

  const rawNotes = parseJsonValue<unknown>(raw.notes, {});
  const notes: Record<string, string> = {};
  if (rawNotes && typeof rawNotes === 'object' && !Array.isArray(rawNotes)) {
    for (const [k, v] of Object.entries(rawNotes)) {
      if (typeof v === 'string') {
        notes[k] = v;
      }
    }
  }

  const rawExecution = parseJsonValue<unknown>(raw.executionLog ?? raw.execution_log, []);
  const executionLog =
    Array.isArray(rawExecution) && rawExecution.length === 8
      ? (rawExecution as ExecutionDayRow[])
      : createInitialExecutionLog();

  const rawSection = raw.lastSection ?? raw.last_section;
  const lastSection: SectionId =
    typeof rawSection === 'string' && isSectionId(rawSection) ? rawSection : 'inicio';

  const rawName = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : email.split('@')[0];
  const rawTokenVersion = raw.tokenVersion ?? raw.token_version;
  const tokenVersion =
    typeof rawTokenVersion === 'number' && Number.isFinite(rawTokenVersion)
      ? Math.max(1, Math.floor(rawTokenVersion))
      : 1;

  const rawPasswordHash = raw.passwordHash ?? raw.password_hash;

  return {
    email,
    name: rawName,
    active: typeof raw.active === 'boolean' ? raw.active : false,
    passwordHash: typeof rawPasswordHash === 'string' && rawPasswordHash.length > 0 ? rawPasswordHash : null,
    tokenVersion,
    grantedAt,
    createdAt,
    updatedAt,
    lastLoginAt: toNullableIsoString(raw.lastLoginAt ?? raw.last_login_at),
    lastLogoutAt: toNullableIsoString(raw.lastLogoutAt ?? raw.last_logout_at),
    completedTasks,
    notes,
    executionLog,
    lastSection,
  };
}

export function createDefaultMemberRecord(
  email: string,
  name: string,
  options?: { active?: boolean },
): MemberRecord {
  const now = new Date().toISOString();
  const active = options?.active ?? true;
  return {
    email,
    name: name.trim().slice(0, 80) || email.split('@')[0],
    active,
    passwordHash: null,
    tokenVersion: 1,
    grantedAt: now,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: null,
    lastLogoutAt: null,
    completedTasks: [],
    notes: {},
    executionLog: createInitialExecutionLog(),
    lastSection: 'inicio',
  };
}

function makeActivityEvent(type: ActivityEventType, email: string, detail: string): ActivityEvent {
  return {
    id: `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
    type,
    email,
    detail,
    timestamp: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------
// Local JSON File Store (used automatically when DATABASE_URL is not set)
// ---------------------------------------------------------------------------

function ensureStoreFile(): StoreSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreSchema = {
      adminEmail: null,
      adminPasswordHash: null,
      adminTokenVersion: 1,
      sessionSecret: crypto.randomBytes(32).toString('hex'),
      members: {},
      activityLog: [],
    };
    writeStoreSync(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreSchema>;
    const rawMembers = parsed.members && typeof parsed.members === 'object' ? parsed.members : {};
    const normalizedMembers: Record<string, MemberRecord> = {};
    for (const [key, val] of Object.entries(rawMembers)) {
      if (val && typeof val === 'object') {
        normalizedMembers[key] = normalizeMemberRecord(val as unknown as Record<string, unknown>, key);
      }
    }
    const activityLog = Array.isArray(parsed.activityLog)
      ? parsed.activityLog.filter(
          (ev): ev is ActivityEvent =>
            Boolean(ev) &&
            typeof ev.id === 'string' &&
            typeof ev.email === 'string' &&
            typeof ev.detail === 'string' &&
            typeof ev.timestamp === 'string' &&
            ALLOWED_EVENT_TYPES.has(ev.type),
        )
      : [];

    const sessionSecret =
      typeof parsed.sessionSecret === 'string' && parsed.sessionSecret.length >= 16
        ? parsed.sessionSecret
        : crypto.randomBytes(32).toString('hex');

    return {
      adminEmail: typeof parsed.adminEmail === 'string' ? parsed.adminEmail : null,
      adminPasswordHash: typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : null,
      adminTokenVersion: typeof parsed.adminTokenVersion === 'number' ? parsed.adminTokenVersion : 1,
      sessionSecret,
      members: normalizedMembers,
      activityLog,
    };
  } catch {
    const fallback: StoreSchema = {
      adminEmail: null,
      adminPasswordHash: null,
      adminTokenVersion: 1,
      sessionSecret: crypto.randomBytes(32).toString('hex'),
      members: {},
      activityLog: [],
    };
    writeStoreSync(fallback);
    return fallback;
  }
}

export function readStore(): StoreSchema {
  return ensureStoreFile();
}

export function writeStoreSync(data: StoreSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
  const tmpPath = `${STORE_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, STORE_PATH);
}

function appendFileActivityEvent(
  store: StoreSchema,
  type: ActivityEventType,
  email: string,
  detail: string,
): void {
  const event = makeActivityEvent(type, email, detail);
  store.activityLog = [event, ...store.activityLog].slice(0, MAX_ACTIVITY_EVENTS);
}

// ---------------------------------------------------------------------------
// Neon PostgreSQL Store (used automatically when DATABASE_URL is configured)
// ---------------------------------------------------------------------------

let neonSchemaPromise: Promise<void> | null = null;
let cachedDatabaseUrl = '';

function getNeonSql() {
  const url = getDatabaseUrl();
  return neon(url);
}

async function ensureNeonSchema(): Promise<ReturnType<typeof getNeonSql>> {
  const url = getDatabaseUrl();
  const sql = getNeonSql();
  if (!neonSchemaPromise || cachedDatabaseUrl !== url) {
    cachedDatabaseUrl = url;
    neonSchemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS app_admin (
          id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
          email TEXT,
          password_hash TEXT,
          token_version INTEGER NOT NULL DEFAULT 1,
          session_secret TEXT,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        ALTER TABLE app_admin
        ADD COLUMN IF NOT EXISTS session_secret TEXT
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS members (
          email TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          active BOOLEAN NOT NULL DEFAULT TRUE,
          password_hash TEXT,
          token_version INTEGER NOT NULL DEFAULT 1,
          granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          last_login_at TIMESTAMPTZ,
          last_logout_at TIMESTAMPTZ,
          completed_tasks JSONB NOT NULL DEFAULT '[]'::jsonb,
          notes JSONB NOT NULL DEFAULT '{}'::jsonb,
          execution_log JSONB NOT NULL DEFAULT '[]'::jsonb,
          last_section TEXT NOT NULL DEFAULT 'inicio'
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS activity_log (
          id TEXT PRIMARY KEY,
          type TEXT NOT NULL,
          email TEXT NOT NULL,
          detail TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_activity_log_created_at
        ON activity_log (created_at DESC)
      `;

      const fallbackSecret = crypto.randomBytes(32).toString('hex');
      await sql`
        INSERT INTO app_admin (id, token_version, session_secret)
        VALUES (1, 1, ${fallbackSecret})
        ON CONFLICT (id) DO NOTHING
      `;
      await sql`
        UPDATE app_admin
        SET session_secret = ${fallbackSecret}
        WHERE id = 1 AND (session_secret IS NULL OR session_secret = '')
      `;
    })().catch((err) => {
      neonSchemaPromise = null;
      throw err;
    });
  }
  await neonSchemaPromise;
  return sql;
}

async function insertNeonActivity(
  sql: ReturnType<typeof getNeonSql>,
  type: ActivityEventType,
  email: string,
  detail: string,
): Promise<void> {
  const ev = makeActivityEvent(type, email, detail);
  await sql`
    INSERT INTO activity_log (id, type, email, detail, created_at)
    VALUES (${ev.id}, ${ev.type}, ${ev.email}, ${ev.detail}, ${ev.timestamp})
  `;
}

async function fetchNeonActivityLog(sql: ReturnType<typeof getNeonSql>): Promise<ActivityEvent[]> {
  const rows = (await sql`
    SELECT id, type, email, detail, created_at
    FROM activity_log
    ORDER BY created_at DESC
    LIMIT ${MAX_ACTIVITY_EVENTS}
  `) as Array<Record<string, unknown>>;

  return rows
    .filter((row) => typeof row.type === 'string' && ALLOWED_EVENT_TYPES.has(row.type as ActivityEventType))
    .map((row) => ({
      id: String(row.id),
      type: row.type as ActivityEventType,
      email: String(row.email),
      detail: String(row.detail),
      timestamp: toIsoString(row.created_at, new Date().toISOString()),
    }));
}

// ---------------------------------------------------------------------------
// Unified Async Repository API (Neon PostgreSQL or Local JSON fallback)
// ---------------------------------------------------------------------------

export async function getAdminConfig(): Promise<AdminConfigRecord> {
  if (!isDatabaseConfigured()) {
    const store = readStore();
    return {
      adminEmail: store.adminEmail,
      adminPasswordHash: store.adminPasswordHash,
      adminTokenVersion: store.adminTokenVersion,
      sessionSecret: store.sessionSecret || null,
    };
  }

  const sql = await ensureNeonSchema();
  const rows = (await sql`
    SELECT email, password_hash, token_version, session_secret
    FROM app_admin
    WHERE id = 1
    LIMIT 1
  `) as Array<Record<string, unknown>>;

  const row = rows[0] || {};
  return {
    adminEmail: typeof row.email === 'string' && row.email.length > 0 ? row.email : null,
    adminPasswordHash:
      typeof row.password_hash === 'string' && row.password_hash.length > 0 ? row.password_hash : null,
    adminTokenVersion:
      typeof row.token_version === 'number' && Number.isFinite(row.token_version)
        ? row.token_version
        : 1,
    sessionSecret:
      typeof row.session_secret === 'string' && row.session_secret.length >= 16
        ? row.session_secret
        : null,
  };
}

export async function claimAdminCredentials(
  email: string,
  passwordHash: string,
): Promise<{ ok: true; config: AdminConfigRecord } | { ok: false }> {
  if (!isDatabaseConfigured()) {
    const store = readStore();
    if (store.adminPasswordHash) {
      return { ok: false };
    }
    store.adminEmail = email;
    store.adminPasswordHash = passwordHash;
    store.adminTokenVersion += 1;
    writeStoreSync(store);
    return {
      ok: true,
      config: {
        adminEmail: store.adminEmail,
        adminPasswordHash: store.adminPasswordHash,
        adminTokenVersion: store.adminTokenVersion,
        sessionSecret: store.sessionSecret || null,
      },
    };
  }

  const sql = await ensureNeonSchema();
  const rows = (await sql`
    UPDATE app_admin
    SET
      email = ${email},
      password_hash = ${passwordHash},
      token_version = token_version + 1,
      updated_at = NOW()
    WHERE id = 1 AND (password_hash IS NULL OR password_hash = '')
    RETURNING email, password_hash, token_version, session_secret
  `) as Array<Record<string, unknown>>;

  if (rows.length === 0) {
    return { ok: false };
  }

  const row = rows[0];
  return {
    ok: true,
    config: {
      adminEmail: typeof row.email === 'string' ? row.email : email,
      adminPasswordHash: typeof row.password_hash === 'string' ? row.password_hash : passwordHash,
      adminTokenVersion: typeof row.token_version === 'number' ? row.token_version : 2,
      sessionSecret: typeof row.session_secret === 'string' ? row.session_secret : null,
    },
  };
}

export async function getMemberByEmail(email: string): Promise<MemberRecord | null> {
  if (!isDatabaseConfigured()) {
    const store = readStore();
    return store.members[email] || null;
  }

  const sql = await ensureNeonSchema();
  const rows = (await sql`
    SELECT *
    FROM members
    WHERE email = ${email}
    LIMIT 1
  `) as Array<Record<string, unknown>>;

  if (rows.length === 0) return null;
  return normalizeMemberRecord(rows[0], email);
}

export async function listMembersAndActivity(): Promise<{
  members: MemberRecord[];
  activityLog: ActivityEvent[];
}> {
  if (!isDatabaseConfigured()) {
    const store = readStore();
    const members = Object.values(store.members).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return { members, activityLog: store.activityLog };
  }

  const sql = await ensureNeonSchema();
  const [memberRows, activityLog] = await Promise.all([
    sql`
      SELECT *
      FROM members
      ORDER BY created_at DESC
    ` as Promise<Array<Record<string, unknown>>>,
    fetchNeonActivityLog(sql),
  ]);

  return {
    members: memberRows.map((row) => normalizeMemberRecord(row)),
    activityLog,
  };
}

export async function grantOrReactivateMember(
  email: string,
  rawName: string,
): Promise<{ member: MemberRecord; activityLog: ActivityEvent[] }> {
  if (!isDatabaseConfigured()) {
    const store = readStore();
    const existing = store.members[email];
    const nowIso = new Date().toISOString();
    if (existing) {
      existing.active = true;
      existing.grantedAt = nowIso;
      if (rawName.trim()) {
        existing.name = rawName.trim().slice(0, 80);
      }
      existing.updatedAt = nowIso;
      appendFileActivityEvent(store, 'access_reactivated', email, 'Acesso liberado/reativado pelo ADM.');
    } else {
      store.members[email] = createDefaultMemberRecord(email, rawName, { active: true });
      appendFileActivityEvent(store, 'access_granted', email, 'Novo comprador liberado manualmente pelo ADM.');
    }
    writeStoreSync(store);
    return { member: store.members[email], activityLog: store.activityLog };
  }

  const sql = await ensureNeonSchema();
  const existing = await getMemberByEmail(email);
  const cleanName = rawName.trim().slice(0, 80);

  if (existing) {
    const nextName = cleanName || existing.name;
    const rows = (await sql`
      UPDATE members
      SET
        active = TRUE,
        name = ${nextName},
        granted_at = NOW(),
        updated_at = NOW()
      WHERE email = ${email}
      RETURNING *
    `) as Array<Record<string, unknown>>;
    await insertNeonActivity(sql, 'access_reactivated', email, 'Acesso liberado/reativado pelo ADM.');
    const activityLog = await fetchNeonActivityLog(sql);
    return { member: normalizeMemberRecord(rows[0], email), activityLog };
  }

  const initial = createDefaultMemberRecord(email, rawName, { active: true });
  const rows = (await sql`
    INSERT INTO members (
      email, name, active, password_hash, token_version,
      granted_at, created_at, updated_at, last_login_at, last_logout_at,
      completed_tasks, notes, execution_log, last_section
    )
    VALUES (
      ${initial.email},
      ${initial.name},
      TRUE,
      NULL,
      1,
      ${initial.grantedAt},
      ${initial.createdAt},
      ${initial.updatedAt},
      NULL,
      NULL,
      ${JSON.stringify(initial.completedTasks)}::jsonb,
      ${JSON.stringify(initial.notes)}::jsonb,
      ${JSON.stringify(initial.executionLog)}::jsonb,
      ${initial.lastSection}
    )
    RETURNING *
  `) as Array<Record<string, unknown>>;

  await insertNeonActivity(sql, 'access_granted', email, 'Novo comprador liberado manualmente pelo ADM.');
  const activityLog = await fetchNeonActivityLog(sql);
  return { member: normalizeMemberRecord(rows[0], email), activityLog };
}

export async function setMemberActiveStatus(
  email: string,
  active: boolean,
): Promise<{ member: MemberRecord; activityLog: ActivityEvent[] } | null> {
  if (!isDatabaseConfigured()) {
    const store = readStore();
    const member = store.members[email];
    if (!member) return null;
    const nowIso = new Date().toISOString();
    member.active = active;
    if (!active) {
      member.tokenVersion += 1;
      appendFileActivityEvent(store, 'access_revoked', email, 'Acesso bloqueado pelo ADM.');
    } else {
      member.grantedAt = nowIso;
      appendFileActivityEvent(store, 'access_reactivated', email, 'Acesso reativado pelo ADM.');
    }
    member.updatedAt = nowIso;
    writeStoreSync(store);
    return { member, activityLog: store.activityLog };
  }

  const sql = await ensureNeonSchema();
  const rows = active
    ? ((await sql`
        UPDATE members
        SET active = TRUE, granted_at = NOW(), updated_at = NOW()
        WHERE email = ${email}
        RETURNING *
      `) as Array<Record<string, unknown>>)
    : ((await sql`
        UPDATE members
        SET active = FALSE, token_version = token_version + 1, updated_at = NOW()
        WHERE email = ${email}
        RETURNING *
      `) as Array<Record<string, unknown>>);

  if (rows.length === 0) return null;

  await insertNeonActivity(
    sql,
    active ? 'access_reactivated' : 'access_revoked',
    email,
    active ? 'Acesso reativado pelo ADM.' : 'Acesso bloqueado pelo ADM.',
  );
  const activityLog = await fetchNeonActivityLog(sql);
  return { member: normalizeMemberRecord(rows[0], email), activityLog };
}

export async function deleteMemberRecord(
  email: string,
): Promise<{ deletedEmail: string; activityLog: ActivityEvent[] } | null> {
  if (!isDatabaseConfigured()) {
    const store = readStore();
    if (!store.members[email]) return null;
    delete store.members[email];
    appendFileActivityEvent(store, 'access_deleted', email, 'Cadastro e acesso excluídos pelo ADM.');
    writeStoreSync(store);
    return { deletedEmail: email, activityLog: store.activityLog };
  }

  const sql = await ensureNeonSchema();
  const rows = (await sql`
    DELETE FROM members
    WHERE email = ${email}
    RETURNING email
  `) as Array<Record<string, unknown>>;

  if (rows.length === 0) return null;
  await insertNeonActivity(sql, 'access_deleted', email, 'Cadastro e acesso excluídos pelo ADM.');
  const activityLog = await fetchNeonActivityLog(sql);
  return { deletedEmail: email, activityLog };
}

export async function activateMemberPassword(
  email: string,
  passwordHash: string,
): Promise<MemberRecord | null> {
  if (!isDatabaseConfigured()) {
    const store = readStore();
    const member = store.members[email];
    if (!member || !member.active || member.passwordHash) return null;
    const now = new Date().toISOString();
    member.passwordHash = passwordHash;
    member.lastLoginAt = now;
    member.updatedAt = now;
    appendFileActivityEvent(store, 'activation', member.email, 'Definiu senha de primeiro acesso e entrou.');
    writeStoreSync(store);
    return member;
  }

  const sql = await ensureNeonSchema();
  const rows = (await sql`
    UPDATE members
    SET
      password_hash = ${passwordHash},
      last_login_at = NOW(),
      updated_at = NOW()
    WHERE email = ${email} AND active = TRUE AND (password_hash IS NULL OR password_hash = '')
    RETURNING *
  `) as Array<Record<string, unknown>>;

  if (rows.length === 0) return null;
  await insertNeonActivity(sql, 'activation', email, 'Definiu senha de primeiro acesso e entrou.');
  return normalizeMemberRecord(rows[0], email);
}

export async function recordMemberLogin(email: string): Promise<void> {
  if (!isDatabaseConfigured()) {
    const store = readStore();
    const member = store.members[email];
    if (!member) return;
    const now = new Date().toISOString();
    member.lastLoginAt = now;
    member.updatedAt = now;
    appendFileActivityEvent(store, 'login', member.email, 'Entrou na área de membros.');
    writeStoreSync(store);
    return;
  }

  const sql = await ensureNeonSchema();
  await sql`
    UPDATE members
    SET last_login_at = NOW(), updated_at = NOW()
    WHERE email = ${email}
  `;
  await insertNeonActivity(sql, 'login', email, 'Entrou na área de membros.');
}

export async function recordMemberLogout(email: string): Promise<void> {
  if (!isDatabaseConfigured()) {
    const store = readStore();
    const member = store.members[email];
    if (!member) return;
    const now = new Date().toISOString();
    member.lastLogoutAt = now;
    member.updatedAt = now;
    appendFileActivityEvent(store, 'logout', member.email, 'Saiu da área de membros.');
    writeStoreSync(store);
    return;
  }

  const sql = await ensureNeonSchema();
  const rows = (await sql`
    UPDATE members
    SET last_logout_at = NOW(), updated_at = NOW()
    WHERE email = ${email}
    RETURNING email
  `) as Array<Record<string, unknown>>;

  if (rows.length > 0) {
    await insertNeonActivity(sql, 'logout', email, 'Saiu da área de membros.');
  }
}

export async function updateMemberProgressRecord(
  email: string,
  updates: {
    completedTasks: string[];
    notes: Record<string, string>;
    executionLog: ExecutionDayRow[];
    lastSection: SectionId;
    completedChallengeJustNow: boolean;
  },
): Promise<MemberRecord | null> {
  if (!isDatabaseConfigured()) {
    const store = readStore();
    const member = store.members[email];
    if (!member) return null;
    member.completedTasks = updates.completedTasks;
    member.notes = updates.notes;
    member.executionLog = updates.executionLog;
    member.lastSection = updates.lastSection;
    if (updates.completedChallengeJustNow) {
      appendFileActivityEvent(store, 'completed_challenge', email, 'Concluiu todas as 8 missões.');
    }
    member.updatedAt = new Date().toISOString();
    writeStoreSync(store);
    return member;
  }

  const sql = await ensureNeonSchema();
  const rows = (await sql`
    UPDATE members
    SET
      completed_tasks = ${JSON.stringify(updates.completedTasks)}::jsonb,
      notes = ${JSON.stringify(updates.notes)}::jsonb,
      execution_log = ${JSON.stringify(updates.executionLog)}::jsonb,
      last_section = ${updates.lastSection},
      updated_at = NOW()
    WHERE email = ${email}
    RETURNING *
  `) as Array<Record<string, unknown>>;

  if (rows.length === 0) return null;
  if (updates.completedChallengeJustNow) {
    await insertNeonActivity(sql, 'completed_challenge', email, 'Concluiu todas as 8 missões.');
  }
  return normalizeMemberRecord(rows[0], email);
}

export async function recordActivityEvent(
  type: ActivityEventType,
  email: string,
  detail: string,
): Promise<void> {
  if (!isDatabaseConfigured()) {
    const store = readStore();
    appendFileActivityEvent(store, type, email, detail);
    writeStoreSync(store);
    return;
  }

  const sql = await ensureNeonSchema();
  await insertNeonActivity(sql, type, email, detail);
}
