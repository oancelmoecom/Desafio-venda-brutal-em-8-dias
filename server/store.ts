import fs from 'node:fs';
import path from 'node:path';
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

export interface StoreSchema {
  adminEmail: string | null;
  adminPasswordHash: string | null;
  adminTokenVersion: number;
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

function ensureStoreFile(): StoreSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreSchema = {
      adminEmail: null,
      adminPasswordHash: null,
      adminTokenVersion: 1,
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
        const createdAt = typeof val.createdAt === 'string' ? val.createdAt : new Date().toISOString();
        normalizedMembers[key] = {
          email: typeof val.email === 'string' ? val.email : key,
          name: typeof val.name === 'string' ? val.name : key.split('@')[0],
          active: typeof val.active === 'boolean' ? val.active : false,
          passwordHash: typeof val.passwordHash === 'string' ? val.passwordHash : null,
          tokenVersion: typeof val.tokenVersion === 'number' ? val.tokenVersion : 1,
          grantedAt: typeof val.grantedAt === 'string' ? val.grantedAt : createdAt,
          createdAt,
          updatedAt: typeof val.updatedAt === 'string' ? val.updatedAt : createdAt,
          lastLoginAt: typeof val.lastLoginAt === 'string' ? val.lastLoginAt : null,
          lastLogoutAt: typeof val.lastLogoutAt === 'string' ? val.lastLogoutAt : null,
          completedTasks: Array.isArray(val.completedTasks) ? val.completedTasks : [],
          notes: val.notes && typeof val.notes === 'object' && !Array.isArray(val.notes) ? val.notes : {},
          executionLog:
            Array.isArray(val.executionLog) && val.executionLog.length === 8
              ? val.executionLog
              : createInitialExecutionLog(),
          lastSection:
            typeof val.lastSection === 'string' && isSectionId(val.lastSection)
              ? val.lastSection
              : 'inicio',
        };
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

    return {
      adminEmail: typeof parsed.adminEmail === 'string' ? parsed.adminEmail : null,
      adminPasswordHash: typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : null,
      adminTokenVersion: typeof parsed.adminTokenVersion === 'number' ? parsed.adminTokenVersion : 1,
      members: normalizedMembers,
      activityLog,
    };
  } catch {
    const fallback: StoreSchema = {
      adminEmail: null,
      adminPasswordHash: null,
      adminTokenVersion: 1,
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

export function appendActivityEvent(
  store: StoreSchema,
  type: ActivityEventType,
  email: string,
  detail: string,
): void {
  const event: ActivityEvent = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    email,
    detail,
    timestamp: new Date().toISOString(),
  };
  store.activityLog = [event, ...store.activityLog].slice(0, MAX_ACTIVITY_EVENTS);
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
