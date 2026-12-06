import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import {
  ADMIN_COOKIE_NAME,
  MEMBER_COOKIE_NAME,
  buildClearCookieHeader,
  buildSessionCookieHeader,
  hashPassword,
  isSecureRequest,
  isValidEmail,
  normalizeEmail,
  parseCookies,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './server/auth.ts';
import { CURRICULUM_DATA } from './server/curriculumData.ts';
import {
  appendActivityEvent,
  createDefaultMemberRecord,
  readStore,
  writeStoreSync,
} from './server/store.ts';
import {
  DAY_REQUIRED_TASKS,
  calculateProgressSummary,
  createInitialExecutionLog,
  isSectionId,
  isSectionUnlocked,
} from './src/domain/progression.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const PDF_PATH = path.resolve(process.cwd(), 'public', 'assets', 'aistudio', 'Venda_Brutal_8D_e03979c4.pdf');
const VALID_TASK_IDS = new Set(Object.values(DAY_REQUIRED_TASKS).flat());

function getBearerToken(req: express.Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

function getMemberToken(req: express.Request): string | null {
  const bearer = getBearerToken(req);
  if (bearer) return bearer;
  const cookies = parseCookies(req.headers.cookie);
  return cookies[MEMBER_COOKIE_NAME] || null;
}

function getProducerToken(req: express.Request): string | null {
  const bearer = getBearerToken(req);
  if (bearer) return bearer;
  const cookies = parseCookies(req.headers.cookie);
  return cookies[ADMIN_COOKIE_NAME] || null;
}

function constantTimeStringMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function isProducerConfigured(store: ReturnType<typeof readStore>): {
  configured: boolean;
  usesEnv: boolean;
  requiresEmail: boolean;
} {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  const envEmail = process.env.ADMIN_EMAIL?.trim();
  if (envPass && envPass.length > 0) {
    return { configured: true, usesEnv: true, requiresEmail: Boolean(envEmail && envEmail.length > 0) };
  }
  return {
    configured: Boolean(store.adminPasswordHash),
    usesEnv: false,
    requiresEmail: Boolean(store.adminEmail),
  };
}

function verifyProducerRequest(req: express.Request): boolean {
  const token = getProducerToken(req);
  if (!token) return false;
  const payload = verifySessionToken(token);
  if (!payload || payload.role !== 'producer') return false;
  const store = readStore();
  return payload.tokenVersion === store.adminTokenVersion;
}

function verifyActiveMemberRequest(req: express.Request) {
  const token = getMemberToken(req);
  if (!token) {
    return { status: 401 as const, error: 'Sessão não autenticada.' };
  }

  const payload = verifySessionToken(token);
  if (!payload || payload.role !== 'member') {
    return { status: 401 as const, error: 'Sessão inválida ou expirada. Faça login novamente.' };
  }

  const store = readStore();
  const member = store.members[payload.sub];
  if (!member || !member.active || payload.tokenVersion !== member.tokenVersion) {
    return {
      status: 403 as const,
      error:
        'Acesso revogado ou não autorizado. Solicite a liberação diretamente com o produtor pelo WhatsApp.',
    };
  }

  return { status: 200 as const, store, member, token };
}

function formatMemberSummary(m: ReturnType<typeof readStore>['members'][string]) {
  const summary = calculateProgressSummary(m.completedTasks);
  return {
    email: m.email,
    name: m.name,
    active: m.active,
    activated: Boolean(m.passwordHash || m.lastLoginAt),
    completedTasksCount: summary.completedTasksCount,
    completedDaysCount: summary.completedDaysCount,
    grantedAt: m.grantedAt || m.createdAt,
    lastLoginAt: m.lastLoginAt,
    lastLogoutAt: m.lastLogoutAt,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '256kb' }));

  // Block direct unauthenticated access to the static PDF/asset path
  app.use('/assets/aistudio', (_req, res) => {
    res.status(403).json({
      error: 'Acesso direto bloqueado. Faça login com uma conta autorizada para acessar o material.',
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Buyer login + first-access password setup
  app.post('/api/auth/login', (req, res) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!isValidEmail(rawEmail)) {
      res.status(400).json({ error: 'Informe um e-mail válido.' });
      return;
    }

    const email = normalizeEmail(rawEmail);
    const store = readStore();
    const member = store.members[email];
    const secure = isSecureRequest(req);

    if (!member || !member.active) {
      appendActivityEvent(
        store,
        'denied_login',
        email,
        member ? 'Tentativa de acesso com cadastro bloqueado.' : 'Tentativa de acesso com e-mail não liberado.',
      );
      writeStoreSync(store);
      res.setHeader('Set-Cookie', buildClearCookieHeader(MEMBER_COOKIE_NAME, secure));
      res.status(403).json({
        error: member
          ? 'Seu acesso está bloqueado no momento. Converse com o produtor pelo WhatsApp.'
          : 'Este e-mail ainda não foi liberado pelo produtor. Solicite a liberação pelo WhatsApp antes de entrar.',
      });
      return;
    }

    const now = new Date().toISOString();

    if (!member.passwordHash) {
      if (!newPassword) {
        res.status(200).json({
          requiresActivation: true,
          email: member.email,
          name: member.name,
        });
        return;
      }

      if (newPassword.length < 6 || newPassword.length > 128) {
        res.status(400).json({ error: 'Defina uma senha com pelo menos 6 caracteres.' });
        return;
      }

      member.passwordHash = hashPassword(newPassword);
      member.lastLoginAt = now;
      member.updatedAt = now;
      appendActivityEvent(store, 'activation', member.email, 'Definiu senha de primeiro acesso e entrou.');
      writeStoreSync(store);
    } else {
      if (!password || !verifyPassword(password, member.passwordHash)) {
        res.status(401).json({ error: 'E-mail ou senha incorretos.' });
        return;
      }

      member.lastLoginAt = now;
      member.updatedAt = now;
      appendActivityEvent(store, 'login', member.email, 'Entrou na área de membros.');
      writeStoreSync(store);
    }

    const token = signSessionToken({
      sub: member.email,
      role: 'member',
      tokenVersion: member.tokenVersion,
    });

    res.setHeader('Set-Cookie', buildSessionCookieHeader(MEMBER_COOKIE_NAME, token, secure));
    res.json({
      token,
      member: {
        email: member.email,
        name: member.name,
        completedTasks: member.completedTasks,
        notes: member.notes,
        executionLog: member.executionLog,
        lastSection: isSectionUnlocked(member.lastSection, member.completedTasks)
          ? member.lastSection
          : 'inicio',
      },
      curriculum: CURRICULUM_DATA,
    });
  });

  // Buyer logout (clears HttpOnly cookie and records exit timestamp & event in ADM log)
  app.post('/api/auth/logout', (req, res) => {
    const secure = isSecureRequest(req);
    const token = getMemberToken(req);
    if (token) {
      const payload = verifySessionToken(token);
      if (payload && payload.role === 'member') {
        const store = readStore();
        const member = store.members[payload.sub];
        if (member) {
          const now = new Date().toISOString();
          member.lastLogoutAt = now;
          member.updatedAt = now;
          appendActivityEvent(store, 'logout', member.email, 'Saiu da área de membros.');
          writeStoreSync(store);
        }
      }
    }
    res.setHeader('Set-Cookie', buildClearCookieHeader(MEMBER_COOKIE_NAME, secure));
    res.json({ ok: true });
  });

  // Quiet session hydration check for frontend bootstrap (never leaks content when unauthenticated)
  app.get('/api/auth/session', (req, res) => {
    const authResult = verifyActiveMemberRequest(req);
    if (authResult.status !== 200) {
      if (getMemberToken(req)) {
        res.setHeader(
          'Set-Cookie',
          buildClearCookieHeader(MEMBER_COOKIE_NAME, isSecureRequest(req)),
        );
      }
      res.json({
        authenticated: false,
        revoked: authResult.status === 403,
        error: authResult.status === 403 ? authResult.error : undefined,
      });
      return;
    }

    const { member, token } = authResult;
    res.json({
      authenticated: true,
      token,
      member: {
        email: member.email,
        name: member.name,
        completedTasks: member.completedTasks,
        notes: member.notes,
        executionLog: member.executionLog,
        lastSection: isSectionUnlocked(member.lastSection, member.completedTasks)
          ? member.lastSection
          : 'inicio',
      },
      curriculum: CURRICULUM_DATA,
    });
  });

  // ADM auth status (never reveals email or password)
  app.get('/api/auth/producer-status', (req, res) => {
    const store = readStore();
    res.json({
      ...isProducerConfigured(store),
      authenticated: verifyProducerRequest(req),
    });
  });

  // One-time ADM credential claim when ADMIN_PASSCODE env is not configured
  app.post('/api/auth/producer-claim', (req, res) => {
    const store = readStore();
    const status = isProducerConfigured(store);
    if (status.configured) {
      res.status(409).json({ error: 'As credenciais de ADM já foram configuradas.' });
      return;
    }

    const rawEmail = typeof req.body?.email === 'string' ? req.body.email : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isValidEmail(rawEmail)) {
      res.status(400).json({ error: 'Informe um e-mail de ADM válido.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Defina uma senha com pelo menos 6 caracteres.' });
      return;
    }

    store.adminEmail = normalizeEmail(rawEmail);
    store.adminPasswordHash = hashPassword(password);
    store.adminTokenVersion += 1;
    writeStoreSync(store);

    const token = signSessionToken({
      sub: store.adminEmail,
      role: 'producer',
      tokenVersion: store.adminTokenVersion,
    });

    const secure = isSecureRequest(req);
    res.setHeader('Set-Cookie', buildSessionCookieHeader(ADMIN_COOKIE_NAME, token, secure));
    res.json({ token, role: 'producer', email: store.adminEmail });
  });

  // ADM login (verifies email + password)
  app.post('/api/auth/producer-login', (req, res) => {
    const store = readStore();
    const status = isProducerConfigured(store);
    if (!status.configured) {
      res.status(400).json({ error: 'Configure o e-mail e a senha de ADM no primeiro acesso.' });
      return;
    }

    const rawEmail = typeof req.body?.email === 'string' ? req.body.email : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Informe a senha de ADM.' });
      return;
    }

    const envEmail = process.env.ADMIN_EMAIL?.trim();
    const envPass = process.env.ADMIN_PASSCODE?.trim();

    let emailValid = true;
    if (envPass && envPass.length > 0) {
      if (envEmail && envEmail.length > 0) {
        emailValid =
          isValidEmail(rawEmail) &&
          constantTimeStringMatch(normalizeEmail(rawEmail), normalizeEmail(envEmail));
      }
    } else if (store.adminEmail) {
      emailValid =
        isValidEmail(rawEmail) && constantTimeStringMatch(normalizeEmail(rawEmail), store.adminEmail);
    }

    let passValid = false;
    if (envPass && envPass.length > 0) {
      passValid = constantTimeStringMatch(password, envPass);
    } else if (store.adminPasswordHash) {
      passValid = verifyPassword(password, store.adminPasswordHash);
    }

    if (!emailValid || !passValid) {
      res.status(401).json({ error: 'E-mail ou senha de ADM inválidos.' });
      return;
    }

    const token = signSessionToken({
      sub: store.adminEmail || 'producer',
      role: 'producer',
      tokenVersion: store.adminTokenVersion,
    });

    const secure = isSecureRequest(req);
    res.setHeader('Set-Cookie', buildSessionCookieHeader(ADMIN_COOKIE_NAME, token, secure));
    res.json({ token, role: 'producer', email: store.adminEmail || normalizeEmail(rawEmail || '') });
  });

  // ADM logout
  app.post('/api/auth/producer-logout', (req, res) => {
    const secure = isSecureRequest(req);
    res.setHeader('Set-Cookie', buildClearCookieHeader(ADMIN_COOKIE_NAME, secure));
    res.json({ ok: true });
  });

  // ADM: list authorized/blocked buyer emails + recent activity log
  app.get('/api/producer/members', (req, res) => {
    if (!verifyProducerRequest(req)) {
      res.status(401).json({ error: 'Sessão de ADM não autorizada.' });
      return;
    }

    const store = readStore();
    const list = Object.values(store.members)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((m) => formatMemberSummary(m));

    res.json({
      members: list,
      activityLog: store.activityLog,
    });
  });

  // ADM: manual grant / add buyer email
  app.post('/api/producer/members', (req, res) => {
    if (!verifyProducerRequest(req)) {
      res.status(401).json({ error: 'Sessão de ADM não autorizada.' });
      return;
    }

    const rawEmail = typeof req.body?.email === 'string' ? req.body.email : '';
    const rawName = typeof req.body?.name === 'string' ? req.body.name : '';
    if (!isValidEmail(rawEmail)) {
      res.status(400).json({ error: 'Informe um e-mail válido.' });
      return;
    }

    const email = normalizeEmail(rawEmail);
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
      appendActivityEvent(store, 'access_reactivated', email, 'Acesso liberado/reativado pelo ADM.');
    } else {
      store.members[email] = createDefaultMemberRecord(email, rawName, { active: true });
      appendActivityEvent(store, 'access_granted', email, 'Novo comprador liberado manualmente pelo ADM.');
    }
    writeStoreSync(store);

    res.status(201).json({
      member: formatMemberSummary(store.members[email]),
      activityLog: store.activityLog,
    });
  });

  // ADM: toggle active/blocked status
  app.patch('/api/producer/members/:email', (req, res) => {
    if (!verifyProducerRequest(req)) {
      res.status(401).json({ error: 'Sessão de ADM não autorizada.' });
      return;
    }

    const email = normalizeEmail(decodeURIComponent(req.params.email || ''));
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'E-mail inválido.' });
      return;
    }

    const active = req.body?.active;
    if (typeof active !== 'boolean') {
      res.status(400).json({ error: 'Informe o estado active (boolean).' });
      return;
    }

    const store = readStore();
    const member = store.members[email];
    if (!member) {
      res.status(404).json({ error: 'Comprador não encontrado.' });
      return;
    }

    const nowIso = new Date().toISOString();
    member.active = active;
    if (!active) {
      member.tokenVersion += 1;
      appendActivityEvent(store, 'access_revoked', email, 'Acesso bloqueado pelo ADM.');
    } else {
      member.grantedAt = nowIso;
      appendActivityEvent(store, 'access_reactivated', email, 'Acesso reativado pelo ADM.');
    }
    member.updatedAt = nowIso;
    writeStoreSync(store);

    res.json({
      member: formatMemberSummary(member),
      activityLog: store.activityLog,
    });
  });

  // ADM: delete buyer access record completely
  app.delete('/api/producer/members/:email', (req, res) => {
    if (!verifyProducerRequest(req)) {
      res.status(401).json({ error: 'Sessão de ADM não autorizada.' });
      return;
    }

    const email = normalizeEmail(decodeURIComponent(req.params.email || ''));
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'E-mail inválido.' });
      return;
    }

    const store = readStore();
    const member = store.members[email];
    if (!member) {
      res.status(404).json({ error: 'Comprador não encontrado.' });
      return;
    }

    delete store.members[email];
    appendActivityEvent(store, 'access_deleted', email, 'Cadastro e acesso excluídos pelo ADM.');
    writeStoreSync(store);

    res.json({
      deletedEmail: email,
      activityLog: store.activityLog,
    });
  });

  // Protected member session check + curriculum hydration (works with HttpOnly cookie or Bearer)
  app.get('/api/member/me', (req, res) => {
    const authResult = verifyActiveMemberRequest(req);
    if (authResult.status !== 200) {
      if (getMemberToken(req)) {
        res.setHeader(
          'Set-Cookie',
          buildClearCookieHeader(MEMBER_COOKIE_NAME, isSecureRequest(req)),
        );
      }
      res.status(authResult.status).json({ error: authResult.error });
      return;
    }
    const { member, token } = authResult;
    res.json({
      token,
      member: {
        email: member.email,
        name: member.name,
        completedTasks: member.completedTasks,
        notes: member.notes,
        executionLog: member.executionLog,
        lastSection: isSectionUnlocked(member.lastSection, member.completedTasks)
          ? member.lastSection
          : 'inicio',
      },
      curriculum: CURRICULUM_DATA,
    });
  });

  // Save individual student progress (completed tasks, notes, execution log)
  app.put('/api/member/progress', (req, res) => {
    const authResult = verifyActiveMemberRequest(req);
    if (authResult.status !== 200) {
      res.status(authResult.status).json({ error: authResult.error });
      return;
    }
    const { store, member } = authResult;
    const wasCompleted = calculateProgressSummary(member.completedTasks).challengeCompleted;

    if (Array.isArray(req.body?.completedTasks)) {
      const sanitizedTasks: string[] = [];
      for (const item of req.body.completedTasks) {
        if (typeof item === 'string' && VALID_TASK_IDS.has(item) && !sanitizedTasks.includes(item)) {
          sanitizedTasks.push(item);
        }
      }
      member.completedTasks = sanitizedTasks;
    }

    if (req.body?.notes && typeof req.body.notes === 'object' && !Array.isArray(req.body.notes)) {
      const nextNotes: Record<string, string> = {};
      for (let d = 1; d <= 8; d++) {
        const key = `day-${d}`;
        const val = req.body.notes[key];
        if (typeof val === 'string') {
          nextNotes[key] = val.slice(0, 2000);
        } else if (typeof member.notes[key] === 'string') {
          nextNotes[key] = member.notes[key];
        }
      }
      member.notes = nextNotes;
    }

    if (Array.isArray(req.body?.executionLog) && req.body.executionLog.length === 8) {
      const defaults = createInitialExecutionLog();
      member.executionLog = defaults.map((base, index) => {
        const incoming = req.body.executionLog[index] || {};
        const num = (v: unknown) =>
          typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1_000_000 ? v : 0;
        return {
          day: base.day,
          posts: Math.floor(num(incoming.posts)),
          views: Math.floor(num(incoming.views)),
          clicks: Math.floor(num(incoming.clicks)),
          conversations: Math.floor(num(incoming.conversations)),
          sales: Math.floor(num(incoming.sales)),
          revenue: Number(num(incoming.revenue).toFixed(2)),
          fees: Number(num(incoming.fees).toFixed(2)),
          costs: Number(num(incoming.costs).toFixed(2)),
          refunds: Number(num(incoming.refunds).toFixed(2)),
        };
      });
    }

    const nowCompleted = calculateProgressSummary(member.completedTasks).challengeCompleted;
    if (!wasCompleted && nowCompleted) {
      appendActivityEvent(store, 'completed_challenge', member.email, 'Concluiu todas as 8 missões.');
    }

    if (
      typeof req.body?.lastSection === 'string' &&
      isSectionId(req.body.lastSection) &&
      isSectionUnlocked(req.body.lastSection, member.completedTasks)
    ) {
      member.lastSection = req.body.lastSection;
    }

    member.updatedAt = new Date().toISOString();
    writeStoreSync(store);

    res.json({
      completedTasks: member.completedTasks,
      notes: member.notes,
      executionLog: member.executionLog,
      lastSection: member.lastSection,
    });
  });

  // Protected PDF stream (authenticated active member or producer only)
  app.get('/api/ebook', (req, res) => {
    const memberAuth = verifyActiveMemberRequest(req);
    const producerAuth = verifyProducerRequest(req);

    if (memberAuth.status !== 200 && !producerAuth) {
      res.status(memberAuth.status === 403 ? 403 : 401).json({
        error: 'Faça login com uma conta autorizada para acessar o e-book.',
      });
      return;
    }

    if (!fs.existsSync(PDF_PATH)) {
      res.status(404).json({ error: 'Arquivo do e-book não encontrado no servidor.' });
      return;
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="Venda_Brutal_8_Dias_Enrick.pdf"');
    res.setHeader('Cache-Control', 'no-store');
    fs.createReadStream(PDF_PATH).pipe(res);
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
