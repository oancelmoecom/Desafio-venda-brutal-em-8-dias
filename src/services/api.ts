import type { CurriculumPayload } from '../data/curriculumTypes';
import type { ExecutionDayRow, SectionId } from '../domain/progression';

export interface MemberSessionData {
  email: string;
  name: string;
  completedTasks: string[];
  notes: Record<string, string>;
  executionLog: ExecutionDayRow[];
  lastSection?: SectionId;
}

export interface MemberSummaryRow {
  email: string;
  name: string;
  active: boolean;
  activated: boolean;
  completedTasksCount: number;
  completedDaysCount: number;
  grantedAt: string;
  lastLoginAt: string | null;
  lastLogoutAt: string | null;
  createdAt: string;
  updatedAt: string;
}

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

export interface AdminActivityEvent {
  id: string;
  type: ActivityEventType;
  email: string;
  detail: string;
  timestamp: string;
}

export interface MemberSessionResponse {
  token: string;
  member: MemberSessionData;
  curriculum: CurriculumPayload;
}

export type MemberLoginResult =
  | {
      requiresActivation: true;
      email: string;
      name: string;
    }
  | ({
      requiresActivation?: false;
    } & MemberSessionResponse);

function authHeaders(token?: string | null): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    return data.error || fallback;
  } catch {
    return fallback;
  }
}

export async function loginMember(params: {
  email: string;
  password?: string;
  newPassword?: string;
}): Promise<MemberLoginResult> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Não foi possível validar o acesso.'));
  }
  return (await res.json()) as MemberLoginResult;
}

export async function bootstrapMemberSession(): Promise<
  | ({ authenticated: true } & MemberSessionResponse)
  | { authenticated: false; revoked?: boolean; error?: string }
> {
  const res = await fetch('/api/auth/session', {
    method: 'GET',
    credentials: 'include',
  });
  if (!res.ok) {
    return { authenticated: false };
  }
  return (await res.json()) as
    | ({ authenticated: true } & MemberSessionResponse)
    | { authenticated: false; revoked?: boolean; error?: string };
}

export async function fetchCurrentMemberSession(
  token?: string | null,
): Promise<MemberSessionResponse> {
  const res = await fetch('/api/member/me', {
    method: 'GET',
    credentials: 'include',
    headers: authHeaders(token),
  });
  if (!res.ok) {
    const err = new Error(await parseErrorMessage(res, 'Sessão não autenticada.')) as Error & {
      status?: number;
    };
    err.status = res.status;
    throw err;
  }
  return (await res.json()) as MemberSessionResponse;
}

export async function logoutMember(token?: string | null): Promise<void> {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers: authHeaders(token),
    });
  } catch {
    // Ignore network errors on logout
  }
}

export async function saveMemberProgress(
  token: string | null,
  payload: {
    completedTasks?: string[];
    notes?: Record<string, string>;
    executionLog?: ExecutionDayRow[];
    lastSection?: SectionId;
  },
): Promise<{
  completedTasks: string[];
  notes: Record<string, string>;
  executionLog: ExecutionDayRow[];
  lastSection?: SectionId;
}> {
  const res = await fetch('/api/member/progress', {
    method: 'PUT',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(token),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Erro ao salvar progresso no servidor.'));
  }
  return (await res.json()) as {
    completedTasks: string[];
    notes: Record<string, string>;
    executionLog: ExecutionDayRow[];
    lastSection?: SectionId;
  };
}

export async function fetchProtectedEbookBlob(token?: string | null): Promise<Blob> {
  const res = await fetch('/api/ebook', {
    method: 'GET',
    credentials: 'include',
    headers: authHeaders(token),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Acesso negado ao e-book PDF.'));
  }
  return res.blob();
}

export async function getProducerStatus(): Promise<{
  configured: boolean;
  usesEnv: boolean;
  requiresEmail: boolean;
  authenticated: boolean;
}> {
  const res = await fetch('/api/auth/producer-status', {
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error('Erro ao consultar status de ADM.');
  }
  return (await res.json()) as {
    configured: boolean;
    usesEnv: boolean;
    requiresEmail: boolean;
    authenticated: boolean;
  };
}

export async function claimProducerPassword(
  email: string,
  password: string,
): Promise<{ token: string; email: string }> {
  const res = await fetch('/api/auth/producer-claim', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Não foi possível configurar o acesso ADM.'));
  }
  return (await res.json()) as { token: string; email: string };
}

export async function loginProducer(
  email: string,
  password: string,
): Promise<{ token: string; email: string }> {
  const res = await fetch('/api/auth/producer-login', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'E-mail ou senha de ADM inválidos.'));
  }
  return (await res.json()) as { token: string; email: string };
}

export async function logoutProducer(): Promise<void> {
  try {
    await fetch('/api/auth/producer-logout', {
      method: 'POST',
      credentials: 'include',
    });
  } catch {
    // Ignore network errors on ADM logout
  }
}

export async function listProducerMembers(token?: string | null): Promise<{
  members: MemberSummaryRow[];
  activityLog: AdminActivityEvent[];
}> {
  const res = await fetch('/api/producer/members', {
    credentials: 'include',
    headers: authHeaders(token),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Erro ao carregar alunos.'));
  }
  return (await res.json()) as {
    members: MemberSummaryRow[];
    activityLog: AdminActivityEvent[];
  };
}

export async function grantProducerMember(
  token: string | null,
  email: string,
  name: string,
): Promise<{ member: MemberSummaryRow; activityLog: AdminActivityEvent[] }> {
  const res = await fetch('/api/producer/members', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(token),
    },
    body: JSON.stringify({ email, name }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Erro ao liberar acesso.'));
  }
  return (await res.json()) as { member: MemberSummaryRow; activityLog: AdminActivityEvent[] };
}

export async function setProducerMemberStatus(
  token: string | null,
  email: string,
  active: boolean,
): Promise<{ member: MemberSummaryRow; activityLog: AdminActivityEvent[] }> {
  const res = await fetch(`/api/producer/members/${encodeURIComponent(email)}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(token),
    },
    body: JSON.stringify({ active }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Erro ao atualizar acesso.'));
  }
  return (await res.json()) as { member: MemberSummaryRow; activityLog: AdminActivityEvent[] };
}

export async function deleteProducerMember(
  token: string | null,
  email: string,
): Promise<{ deletedEmail: string; activityLog: AdminActivityEvent[] }> {
  const res = await fetch(`/api/producer/members/${encodeURIComponent(email)}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: authHeaders(token),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Erro ao excluir comprador.'));
  }
  return (await res.json()) as { deletedEmail: string; activityLog: AdminActivityEvent[] };
}
