import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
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
} from './auth.ts';
import { CURRICULUM_DATA } from './curriculumData.ts';
import {
  type AdminConfigRecord,
  type MemberRecord,
  activateMemberPassword,
  claimAdminCredentials,
  deleteMemberRecord,
  getAdminConfig,
  getMemberByEmail,
  grantOrReactivateMember,
  isDatabaseConfigured,
  listMembersAndActivity,
  recordActivityEvent,
  recordMemberLogin,
  recordMemberLogout,
  setMemberActiveStatus,
  updateMemberProgressRecord,
} from './store.ts';
import {
  DAY_REQUIRED_TASKS,
  calculateProgressSummary,
  createInitialExecutionLog,
  isSectionId,
  isSectionUnlocked,
} from '../src/domain/progression.ts';

dotenv.config();

const VALID_TASK_IDS = new Set(Object.values(DAY_REQUIRED_TASKS).flat());

function resolvePdfPath(): string {
  const candidates = [
    path.resolve(process.cwd(), 'server', 'assets', 'Venda_Brutal_8D_e03979c4.pdf'),
    path.resolve(process.cwd(), 'public', 'assets', 'aistudio', 'Venda_Brutal_8D_e03979c4.pdf'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return candidates[0];
}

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

function isProducerConfigured(adminConfig: AdminConfigRecord): {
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
    configured: Boolean(adminConfig.adminPasswordHash),
    usesEnv: false,
    requiresEmail: Boolean(adminConfig.adminEmail),
  };
}

async function verifyProducerRequest(req: express.Request): Promise<{
  authenticated: boolean;
  adminConfig: AdminConfigRecord;
}> {
  const adminConfig = await getAdminConfig();
  const token = getProducerToken(req);
  if (!token) {
    return { authenticated: false, adminConfig };
  }
  const payload = verifySessionToken(token, adminConfig.sessionSecret);
  if (!payload || payload.role !== 'producer') {
    return { authenticated: false, adminConfig };
  }
  return {
    authenticated: payload.tokenVersion === adminConfig.adminTokenVersion,
    adminConfig,
  };
}

async function verifyActiveMemberRequest(req: express.Request) {
  const token = getMemberToken(req);
  if (!token) {
    return { status: 401 as const, error: 'Sessão não autenticada.' };
  }

  const adminConfig = await getAdminConfig();
  const payload = verifySessionToken(token, adminConfig.sessionSecret);
  if (!payload || payload.role !== 'member') {
    return { status: 401 as const, error: 'Sessão inválida ou expirada. Faça login novamente.' };
  }

  const member = await getMemberByEmail(payload.sub);
  if (!member || !member.active || payload.tokenVersion !== member.tokenVersion) {
    return {
      status: 403 as const,
      error:
        'Acesso revogado ou não autorizado. Solicite a liberação diretamente com o produtor pelo WhatsApp.',
    };
  }

  return { status: 200 as const, adminConfig, member, token };
}

function formatMemberSummary(m: MemberRecord) {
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

function isSameOriginMutationAllowed(req: express.Request): boolean {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase())) {
    return true;
  }
  if (getBearerToken(req)) {
    return true;
  }
  const originHeader = req.headers.origin;
  if (!originHeader || typeof originHeader !== 'string') {
    return true;
  }
  const forwardedHost = req.headers['x-forwarded-host'];
  const hostHeader = (Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost) || req.headers.host;
  if (!hostHeader || typeof hostHeader !== 'string') {
    return true;
  }
  try {
    const parsedOrigin = new URL(originHeader);
    return parsedOrigin.host.toLowerCase() === hostHeader.split(',')[0].trim().toLowerCase();
  } catch {
    return false;
  }
}

function asyncHandler(
  fn: (req: express.Request, res: express.Response, next: express.NextFunction) => Promise<void>,
): express.RequestHandler {
  return (req, res, next) => {
    void fn(req, res, next).catch(next);
  };
}

export function createApp(): express.Express {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '256kb' }));

  app.use('/api', (req, res, next) => {
    if (!isSameOriginMutationAllowed(req)) {
      res.status(403).json({ error: 'Origem da requisição não permitida.' });
      return;
    }
    next();
  });

  // Block direct unauthenticated access to any legacy static asset path
  app.use('/assets/aistudio', (_req, res) => {
    res.status(403).json({
      error: 'Acesso direto bloqueado. Faça login com uma conta autorizada para acessar o material.',
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      storage: isDatabaseConfigured() ? 'neon' : 'local',
    });
  });

  // Buyer login + first-access password setup
  app.post(
    '/api/auth/login',
    asyncHandler(async (req, res) => {
      const rawEmail = typeof req.body?.email === 'string' ? req.body.email : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

      if (!isValidEmail(rawEmail)) {
        res.status(400).json({ error: 'Informe um e-mail válido.' });
        return;
      }

      const email = normalizeEmail(rawEmail);
      const [adminConfig, member] = await Promise.all([getAdminConfig(), getMemberByEmail(email)]);
      const secure = isSecureRequest(req);

      if (!member || !member.active) {
        await recordActivityEvent(
          'denied_login',
          email,
          member ? 'Tentativa de acesso com cadastro bloqueado.' : 'Tentativa de acesso com e-mail não liberado.',
        );
        res.setHeader('Set-Cookie', buildClearCookieHeader(MEMBER_COOKIE_NAME, secure));
        res.status(403).json({
          error: member
            ? 'Seu acesso está bloqueado no momento. Converse com o produtor pelo WhatsApp.'
            : 'Este e-mail ainda não foi liberado pelo produtor. Solicite a liberação pelo WhatsApp antes de entrar.',
        });
        return;
      }

      let activeMember = member;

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

        const activated = await activateMemberPassword(member.email, hashPassword(newPassword));
        if (!activated) {
          res.status(409).json({ error: 'Senha já configurada. Entre usando sua senha cadastrada.' });
          return;
        }
        activeMember = activated;
      } else {
        if (!password || !verifyPassword(password, member.passwordHash)) {
          res.status(401).json({ error: 'E-mail ou senha incorretos.' });
          return;
        }

        await recordMemberLogin(member.email);
      }

      const token = signSessionToken(
        {
          sub: activeMember.email,
          role: 'member',
          tokenVersion: activeMember.tokenVersion,
        },
        adminConfig.sessionSecret,
      );

      res.setHeader('Set-Cookie', buildSessionCookieHeader(MEMBER_COOKIE_NAME, token, secure));
      res.json({
        token,
        member: {
          email: activeMember.email,
          name: activeMember.name,
          completedTasks: activeMember.completedTasks,
          notes: activeMember.notes,
          executionLog: activeMember.executionLog,
          lastSection: isSectionUnlocked(activeMember.lastSection, activeMember.completedTasks)
            ? activeMember.lastSection
            : 'inicio',
        },
        curriculum: CURRICULUM_DATA,
      });
    }),
  );

  // Buyer logout (clears HttpOnly cookie and records exit timestamp & event in ADM log)
  app.post(
    '/api/auth/logout',
    asyncHandler(async (req, res) => {
      const secure = isSecureRequest(req);
      const token = getMemberToken(req);
      if (token) {
        const adminConfig = await getAdminConfig();
        const payload = verifySessionToken(token, adminConfig.sessionSecret);
        if (payload && payload.role === 'member') {
          await recordMemberLogout(payload.sub);
        }
      }
      res.setHeader('Set-Cookie', buildClearCookieHeader(MEMBER_COOKIE_NAME, secure));
      res.json({ ok: true });
    }),
  );

  // Quiet session hydration check for frontend bootstrap (never leaks content when unauthenticated)
  app.get(
    '/api/auth/session',
    asyncHandler(async (req, res) => {
      const authResult = await verifyActiveMemberRequest(req);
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
    }),
  );

  // ADM auth status (never reveals email or password)
  app.get(
    '/api/auth/producer-status',
    asyncHandler(async (req, res) => {
      const { authenticated, adminConfig } = await verifyProducerRequest(req);
      res.json({
        ...isProducerConfigured(adminConfig),
        authenticated,
      });
    }),
  );

  // One-time ADM credential claim when ADMIN_PASSCODE env is not configured
  app.post(
    '/api/auth/producer-claim',
    asyncHandler(async (req, res) => {
      const adminConfig = await getAdminConfig();
      const status = isProducerConfigured(adminConfig);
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

      const normalizedEmail = normalizeEmail(rawEmail);
      const claimResult = await claimAdminCredentials(normalizedEmail, hashPassword(password));
      if (!claimResult.ok) {
        res.status(409).json({ error: 'As credenciais de ADM já foram configuradas.' });
        return;
      }

      const token = signSessionToken(
        {
          sub: claimResult.config.adminEmail || normalizedEmail,
          role: 'producer',
          tokenVersion: claimResult.config.adminTokenVersion,
        },
        claimResult.config.sessionSecret,
      );

      const secure = isSecureRequest(req);
      res.setHeader('Set-Cookie', buildSessionCookieHeader(ADMIN_COOKIE_NAME, token, secure));
      res.json({ token, role: 'producer', email: claimResult.config.adminEmail || normalizedEmail });
    }),
  );

  // ADM login (verifies email + password)
  app.post(
    '/api/auth/producer-login',
    asyncHandler(async (req, res) => {
      const adminConfig = await getAdminConfig();
      const status = isProducerConfigured(adminConfig);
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
      } else if (adminConfig.adminEmail) {
        emailValid =
          isValidEmail(rawEmail) &&
          constantTimeStringMatch(normalizeEmail(rawEmail), adminConfig.adminEmail);
      }

      let passValid = false;
      if (envPass && envPass.length > 0) {
        passValid = constantTimeStringMatch(password, envPass);
      } else if (adminConfig.adminPasswordHash) {
        passValid = verifyPassword(password, adminConfig.adminPasswordHash);
      }

      if (!emailValid || !passValid) {
        res.status(401).json({ error: 'E-mail ou senha de ADM inválidos.' });
        return;
      }

      const token = signSessionToken(
        {
          sub: adminConfig.adminEmail || 'producer',
          role: 'producer',
          tokenVersion: adminConfig.adminTokenVersion,
        },
        adminConfig.sessionSecret,
      );

      const secure = isSecureRequest(req);
      res.setHeader('Set-Cookie', buildSessionCookieHeader(ADMIN_COOKIE_NAME, token, secure));
      res.json({
        token,
        role: 'producer',
        email: adminConfig.adminEmail || normalizeEmail(rawEmail || ''),
      });
    }),
  );

  // ADM logout
  app.post('/api/auth/producer-logout', (req, res) => {
    const secure = isSecureRequest(req);
    res.setHeader('Set-Cookie', buildClearCookieHeader(ADMIN_COOKIE_NAME, secure));
    res.json({ ok: true });
  });

  // ADM: list authorized/blocked buyer emails + recent activity log
  app.get(
    '/api/producer/members',
    asyncHandler(async (req, res) => {
      const { authenticated } = await verifyProducerRequest(req);
      if (!authenticated) {
        res.status(401).json({ error: 'Sessão de ADM não autorizada.' });
        return;
      }

      const { members, activityLog } = await listMembersAndActivity();
      res.json({
        members: members.map((m) => formatMemberSummary(m)),
        activityLog,
      });
    }),
  );

  // ADM: manual grant / add buyer email
  app.post(
    '/api/producer/members',
    asyncHandler(async (req, res) => {
      const { authenticated } = await verifyProducerRequest(req);
      if (!authenticated) {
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
      const { member, activityLog } = await grantOrReactivateMember(email, rawName);

      res.status(201).json({
        member: formatMemberSummary(member),
        activityLog,
      });
    }),
  );

  // ADM: toggle active/blocked status
  app.patch(
    '/api/producer/members/:email',
    asyncHandler(async (req, res) => {
      const { authenticated } = await verifyProducerRequest(req);
      if (!authenticated) {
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

      const result = await setMemberActiveStatus(email, active);
      if (!result) {
        res.status(404).json({ error: 'Comprador não encontrado.' });
        return;
      }

      res.json({
        member: formatMemberSummary(result.member),
        activityLog: result.activityLog,
      });
    }),
  );

  // ADM: delete buyer access record completely
  app.delete(
    '/api/producer/members/:email',
    asyncHandler(async (req, res) => {
      const { authenticated } = await verifyProducerRequest(req);
      if (!authenticated) {
        res.status(401).json({ error: 'Sessão de ADM não autorizada.' });
        return;
      }

      const email = normalizeEmail(decodeURIComponent(req.params.email || ''));
      if (!isValidEmail(email)) {
        res.status(400).json({ error: 'E-mail inválido.' });
        return;
      }

      const result = await deleteMemberRecord(email);
      if (!result) {
        res.status(404).json({ error: 'Comprador não encontrado.' });
        return;
      }

      res.json(result);
    }),
  );

  // Protected member session check + curriculum hydration (works with HttpOnly cookie or Bearer)
  app.get(
    '/api/member/me',
    asyncHandler(async (req, res) => {
      const authResult = await verifyActiveMemberRequest(req);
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
    }),
  );

  // Save individual student progress (completed tasks, notes, execution log)
  app.put(
    '/api/member/progress',
    asyncHandler(async (req, res) => {
      const authResult = await verifyActiveMemberRequest(req);
      if (authResult.status !== 200) {
        res.status(authResult.status).json({ error: authResult.error });
        return;
      }
      const { member } = authResult;
      const wasCompleted = calculateProgressSummary(member.completedTasks).challengeCompleted;

      let nextCompletedTasks = member.completedTasks;
      if (Array.isArray(req.body?.completedTasks)) {
        const sanitizedTasks: string[] = [];
        for (const item of req.body.completedTasks) {
          if (typeof item === 'string' && VALID_TASK_IDS.has(item) && !sanitizedTasks.includes(item)) {
            sanitizedTasks.push(item);
          }
        }
        nextCompletedTasks = sanitizedTasks;
      }

      let nextNotes = member.notes;
      if (req.body?.notes && typeof req.body.notes === 'object' && !Array.isArray(req.body.notes)) {
        const sanitizedNotes: Record<string, string> = {};
        for (let d = 1; d <= 8; d++) {
          const key = `day-${d}`;
          const val = req.body.notes[key];
          if (typeof val === 'string') {
            sanitizedNotes[key] = val.slice(0, 2000);
          } else if (typeof member.notes[key] === 'string') {
            sanitizedNotes[key] = member.notes[key];
          }
        }
        nextNotes = sanitizedNotes;
      }

      let nextExecutionLog = member.executionLog;
      if (Array.isArray(req.body?.executionLog) && req.body.executionLog.length === 8) {
        const defaults = createInitialExecutionLog();
        nextExecutionLog = defaults.map((base, index) => {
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

      const nowCompleted = calculateProgressSummary(nextCompletedTasks).challengeCompleted;
      let nextLastSection = member.lastSection;
      if (
        typeof req.body?.lastSection === 'string' &&
        isSectionId(req.body.lastSection) &&
        isSectionUnlocked(req.body.lastSection, nextCompletedTasks)
      ) {
        nextLastSection = req.body.lastSection;
      } else if (!isSectionUnlocked(nextLastSection, nextCompletedTasks)) {
        nextLastSection = 'inicio';
      }

      const updated = await updateMemberProgressRecord(member.email, {
        completedTasks: nextCompletedTasks,
        notes: nextNotes,
        executionLog: nextExecutionLog,
        lastSection: nextLastSection,
        completedChallengeJustNow: !wasCompleted && nowCompleted,
      });

      const finalMember = updated || {
        ...member,
        completedTasks: nextCompletedTasks,
        notes: nextNotes,
        executionLog: nextExecutionLog,
        lastSection: nextLastSection,
      };

      res.json({
        completedTasks: finalMember.completedTasks,
        notes: finalMember.notes,
        executionLog: finalMember.executionLog,
        lastSection: finalMember.lastSection,
      });
    }),
  );

  // Protected PDF stream (authenticated active member or producer only)
  app.get(
    '/api/ebook',
    asyncHandler(async (req, res) => {
      const [memberAuth, producerAuth] = await Promise.all([
        verifyActiveMemberRequest(req),
        verifyProducerRequest(req),
      ]);

      if (memberAuth.status !== 200 && !producerAuth.authenticated) {
        res.status(memberAuth.status === 403 ? 403 : 401).json({
          error: 'Faça login com uma conta autorizada para acessar o e-book.',
        });
        return;
      }

      const pdfPath = resolvePdfPath();
      if (!fs.existsSync(pdfPath)) {
        res.status(404).json({ error: 'Arquivo do e-book não encontrado no servidor.' });
        return;
      }

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="Venda_Brutal_8_Dias_Enrick.pdf"');
      res.setHeader('Cache-Control', 'no-store');
      fs.createReadStream(pdfPath).pipe(res);
    }),
  );

  // Ensure unknown /api/* routes always return JSON 404 (never fall through to index.html)
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'Rota da API não encontrada.' });
  });

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[server error]', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Erro interno no servidor.' });
    }
  });

  return app;
}
