import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hashPassword,
  normalizeEmail,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './auth';
import {
  createDefaultMemberRecord,
  isDatabaseConfigured,
  normalizeMemberRecord,
} from './store';

test('hashPassword and verifyPassword validate matching credentials only', () => {
  const hash = hashPassword('BrutalPass#2026');
  assert.equal(verifyPassword('BrutalPass#2026', hash), true);
  assert.equal(verifyPassword('WrongPass', hash), false);
});

test('session tokens sign and verify consistently across serverless instances using db secret override', () => {
  const dbSecret = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
  const token = signSessionToken(
    { sub: 'enrick@example.com', role: 'producer', tokenVersion: 2 },
    dbSecret,
  );
  const decoded = verifySessionToken(token, dbSecret);
  assert.ok(decoded);
  assert.equal(decoded?.sub, 'enrick@example.com');
  assert.equal(decoded?.role, 'producer');
  assert.equal(decoded?.tokenVersion, 2);

  // Different secret must fail verification
  assert.equal(verifySessionToken(token, 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'), null);
});

test('normalizeMemberRecord parses Neon PostgreSQL snake_case columns and Date timestamps', () => {
  const createdAt = new Date('2026-12-06T10:00:00.000Z');
  const grantedAt = new Date('2026-12-06T10:05:00.000Z');
  const record = normalizeMemberRecord({
    email: 'ALUNO@EXEMPLO.COM',
    name: 'Carlos',
    active: true,
    password_hash: 'salt:hash',
    token_version: 3,
    granted_at: grantedAt,
    created_at: createdAt,
    updated_at: grantedAt,
    last_login_at: null,
    last_logout_at: null,
    completed_tasks: JSON.stringify(['d1-1', 'd1-2']),
    notes: JSON.stringify({ 'day-1': 'Feito!' }),
    execution_log: JSON.stringify(createDefaultMemberRecord('aluno@exemplo.com', 'Carlos').executionLog),
    last_section: 'dia-2',
  });

  assert.equal(record.email, normalizeEmail('ALUNO@EXEMPLO.COM'));
  assert.equal(record.active, true);
  assert.equal(record.passwordHash, 'salt:hash');
  assert.equal(record.tokenVersion, 3);
  assert.equal(record.grantedAt, grantedAt.toISOString());
  assert.deepEqual(record.completedTasks, ['d1-1', 'd1-2']);
  assert.equal(record.notes['day-1'], 'Feito!');
  assert.equal(record.lastSection, 'dia-2');
});

test('isDatabaseConfigured reflects DATABASE_URL presence without throwing', () => {
  const prev = process.env.DATABASE_URL;
  try {
    delete process.env.DATABASE_URL;
    assert.equal(isDatabaseConfigured(), false);
    process.env.DATABASE_URL = 'postgresql://user:pass@ep-demo.us-east-2.aws.neon.tech/neondb?sslmode=require';
    assert.equal(isDatabaseConfigured(), true);
  } finally {
    if (prev === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = prev;
    }
  }
});
