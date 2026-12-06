import React, { useEffect, useState } from 'react';
import {
  Activity,
  Calendar,
  LogIn,
  LogOut,
  Mail,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import {
  claimProducerPassword,
  deleteProducerMember,
  getProducerStatus,
  grantProducerMember,
  listProducerMembers,
  loginProducer,
  logoutProducer,
  setProducerMemberStatus,
  type ActivityEventType,
  type AdminActivityEvent,
  type MemberSummaryRow,
} from '../services/api';

function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function getEventBadge(type: ActivityEventType): { label: string; tone: string } {
  switch (type) {
    case 'login':
      return { label: 'Entrou', tone: 'text-blue-300' };
    case 'logout':
      return { label: 'Saiu', tone: 'text-slate-300' };
    case 'activation':
      return { label: '1º Acesso', tone: 'text-sky-300' };
    case 'completed_challenge':
      return { label: 'Concluiu 8 Dias', tone: 'text-emerald-300' };
    case 'access_granted':
      return { label: 'Liberado', tone: 'text-blue-300' };
    case 'access_reactivated':
      return { label: 'Reativado', tone: 'text-blue-300' };
    case 'access_revoked':
      return { label: 'Bloqueado', tone: 'text-amber-300' };
    case 'access_deleted':
      return { label: 'Excluído', tone: 'text-red-300' };
    case 'denied_login':
      return { label: 'Negado', tone: 'text-red-400' };
  }
}

export const AdminPage: React.FC = () => {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [members, setMembers] = useState<MemberSummaryRow[]>([]);
  const [activityLog, setActivityLog] = useState<AdminActivityEvent[]>([]);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [searchEmail, setSearchEmail] = useState('');
  const [pendingDeleteEmail, setPendingDeleteEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getProducerStatus()
      .then(async (res) => {
        if (!active) return;
        setConfigured(res.configured);
        if (res.configured && res.authenticated) {
          const data = await listProducerMembers();
          if (!active) return;
          setMembers(data.members);
          setActivityLog(data.activityLog);
          setAuthenticated(true);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Erro ao conectar.');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const refreshData = async (token?: string | null) => {
    const data = await listProducerMembers(token);
    setMembers(data.members);
    setActivityLog(data.activityLog);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    setLoading(true);

    try {
      if (configured === false) {
        if (!adminEmail.trim()) {
          throw new Error('Informe seu e-mail de ADM.');
        }
        if (password.length < 6) {
          throw new Error('Defina uma senha com pelo menos 6 caracteres.');
        }
        if (password !== confirmPassword) {
          throw new Error('As senhas não coincidem.');
        }
        const res = await claimProducerPassword(adminEmail.trim(), password);
        setAdminToken(res.token);
        setConfigured(true);
        setAuthenticated(true);
        await refreshData(res.token);
      } else {
        const res = await loginProducer(adminEmail.trim(), password);
        setAdminToken(res.token);
        setAuthenticated(true);
        await refreshData(res.token);
      }
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha na autenticação.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authenticated) return;
    setError(null);
    setFeedback(null);
    setLoading(true);

    try {
      const res = await grantProducerMember(adminToken, newEmail.trim(), newName.trim());
      setMembers((prev) => [res.member, ...prev.filter((m) => m.email !== res.member.email)]);
      setActivityLog(res.activityLog);
      setNewEmail('');
      setNewName('');
      setFeedback(`Acesso liberado para ${res.member.email}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao liberar comprador.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMember = async (email: string, nextActive: boolean) => {
    if (!authenticated) return;
    setError(null);
    setFeedback(null);
    setPendingDeleteEmail(null);

    try {
      const res = await setProducerMemberStatus(adminToken, email, nextActive);
      setMembers((prev) => prev.map((m) => (m.email === res.member.email ? res.member : m)));
      setActivityLog(res.activityLog);
      setFeedback(
        nextActive
          ? `Acesso reativado para ${res.member.email}.`
          : `Acesso bloqueado para ${res.member.email}.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar acesso.');
    }
  };

  const handleDeleteMember = async (email: string) => {
    if (!authenticated) return;
    setError(null);
    setFeedback(null);

    try {
      const res = await deleteProducerMember(adminToken, email);
      setMembers((prev) => prev.filter((m) => m.email !== res.deletedEmail));
      setActivityLog(res.activityLog);
      setPendingDeleteEmail(null);
      setFeedback(`Comprador ${res.deletedEmail} excluído com sucesso.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir comprador.');
    }
  };

  const handleAdminLogout = async () => {
    await logoutProducer();
    setAuthenticated(false);
    setAdminToken(null);
    setMembers([]);
    setActivityLog([]);
    setPendingDeleteEmail(null);
    setFeedback(null);
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#05070B] text-white relative flex flex-col justify-center px-4 py-10">
        <div className="tech-grid-bg pointer-events-none fixed inset-0 opacity-75" />
        <div className="relative z-10 mx-auto w-full max-w-md rounded-2xl border border-white/12 bg-[#0A0F1A] p-7 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.8)] space-y-6">
          <div className="space-y-2">
            <a
              href="/"
              className="inline-block text-xs font-medium text-[#60A5FA] hover:text-white transition-colors"
            >
              ← Voltar ao site
            </a>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#60A5FA]">
              <ShieldCheck className="w-4 h-4" />
              <span>ÁREA RESTRITA ADM · 𝐸𝑁𝑅𝐼𝐶𝐾 ™</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-white">
              {configured === false ? 'Configurar Acesso ADM' : 'Painel ADM'}
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              {configured === false
                ? 'Primeiro acesso em /enrick: defina o e-mail e a senha exclusivos do administrador.'
                : 'Informe seu e-mail e senha de administrador para gerenciar alunos e visualizar acessos.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/35 bg-red-950/30 px-4 py-3 text-sm text-red-200"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label htmlFor="adm-email" className="block text-sm font-medium text-slate-200 mb-1.5">
                E-mail do ADM
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="adm-email"
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="seuemail@exemplo.com"
                  className="w-full rounded-xl bg-[#05070B] border border-white/15 pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="adm-pass" className="block text-sm font-medium text-slate-200 mb-1.5">
                Senha do ADM
              </label>
              <input
                id="adm-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full rounded-xl bg-[#05070B] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#1E6BFF]"
              />
            </div>

            {configured === false && (
              <div>
                <label htmlFor="adm-pass-confirm" className="block text-sm font-medium text-slate-200 mb-1.5">
                  Confirmar senha do ADM
                </label>
                <input
                  id="adm-pass-confirm"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repita a senha"
                  className="w-full rounded-xl bg-[#05070B] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading || configured === null}
              className="btn-electric w-full rounded-xl px-5 py-3.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {loading
                ? 'Validando...'
                : configured === false
                  ? 'Salvar Credenciais ADM e Entrar'
                  : 'Entrar no Painel ADM'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const activeCount = members.filter((m) => m.active).length;
  const completedCount = members.filter((m) => m.completedDaysCount === 8).length;
  const normalizedQuery = searchEmail.trim().toLowerCase();
  const filteredMembers = normalizedQuery
    ? members.filter(
        (m) =>
          m.email.toLowerCase().includes(normalizedQuery) ||
          m.name.toLowerCase().includes(normalizedQuery),
      )
    : members;

  return (
    <div className="min-h-screen bg-[#05070B] text-white">
      <header className="sticky top-0 z-20 h-14 bg-[#05070B]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[#3B82F6]" />
          <span className="font-display text-sm sm:text-base font-bold text-white">
            ADM · 𝐸𝑁𝑅𝐼𝐶𝐾 ™
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="/"
            className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:border-white/30 transition-colors whitespace-nowrap"
          >
            ← Voltar ao site
          </a>
          <button
            type="button"
            onClick={() => void refreshData(adminToken)}
            className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:border-white/30 transition-colors"
          >
            Atualizar
          </button>
          <button
            type="button"
            onClick={() => void handleAdminLogout()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:border-white/30 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 sm:px-8 py-8 space-y-8">
        {error && (
          <div role="alert" className="rounded-xl border border-red-500/35 bg-red-950/30 px-4 py-3 text-sm text-red-200 text-center">
            {error}
          </div>
        )}
        {feedback && (
          <div className="rounded-xl border border-blue-500/35 bg-blue-950/30 px-4 py-3 text-sm text-blue-200 text-center">
            {feedback}
          </div>
        )}

        {/* Summary Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-5 text-center">
            <p className="text-xs text-slate-400">Compradores cadastrados</p>
            <p className="mt-1 font-mono text-2xl font-bold text-white">{members.length}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-5 text-center">
            <p className="text-xs text-slate-400">Acessos ativos</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#60A5FA]">{activeCount}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-5 text-center">
            <p className="text-xs text-slate-400">Concluíram os 8 dias</p>
            <p className="mt-1 font-mono text-2xl font-bold text-white">{completedCount}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-5 text-center">
            <p className="text-xs text-slate-400">Eventos registrados</p>
            <p className="mt-1 font-mono text-2xl font-bold text-white">{activityLog.length}</p>
          </div>
        </section>

        {/* GERENCIAR ACESSOS: Grant Buyer Access */}
        <section className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-4">
          <div className="space-y-1 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#60A5FA]">
              GERENCIAR ACESSOS
            </p>
            <h2 className="font-display text-lg font-bold text-white">
              Liberar Novo Comprador
            </h2>
          </div>
          <form onSubmit={handleAddMember} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4">
              <label htmlFor="adm-buyer-name" className="block text-xs text-slate-400 mb-1.5">
                Nome do comprador
              </label>
              <input
                id="adm-buyer-name"
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nome completo"
                className="w-full rounded-xl bg-[#05070B] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#1E6BFF]"
              />
            </div>
            <div className="sm:col-span-5">
              <label htmlFor="adm-buyer-email" className="block text-xs text-slate-400 mb-1.5">
                E-mail do comprador
              </label>
              <input
                id="adm-buyer-email"
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="comprador@email.com"
                className="w-full rounded-xl bg-[#05070B] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#1E6BFF]"
              />
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={loading}
                className="btn-electric w-full rounded-xl px-4 py-2.5 text-sm font-semibold text-white inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Liberar Acesso</span>
              </button>
            </div>
          </form>
        </section>

        {/* Students List + Activity Log */}
        <div className="space-y-6">
          {/* Buyers Table */}
          <section className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-white">
                Compradores Autorizados ({filteredMembers.length})
              </h2>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  aria-label="Pesquisar comprador pelo e-mail"
                  value={searchEmail}
                  onChange={(e) => setSearchEmail(e.target.value)}
                  placeholder="Pesquisar por e-mail..."
                  className="w-full rounded-xl bg-[#05070B] border border-white/15 pl-8 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#1E6BFF]"
                />
              </div>
            </div>

            {filteredMembers.length === 0 ? (
              <p className="rounded-xl border border-white/10 bg-[#05070B] px-4 py-8 text-center text-sm text-slate-400">
                {members.length === 0
                  ? 'Nenhum comprador liberado ainda.'
                  : 'Nenhum comprador encontrado para essa busca.'}
              </p>
            ) : (
              <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#05070B]">
                {filteredMembers.map((m) => (
                  <div key={m.email} className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-semibold text-white truncate">
                        {m.name} <span className="font-normal text-slate-400">· {m.email}</span>
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                        <span className={m.active ? 'text-[#60A5FA]' : 'text-red-300'}>
                          {m.active ? 'Ativo' : 'Bloqueado'}
                        </span>
                        <span>·</span>
                        <span>{m.activated ? 'Já autenticou' : 'Aguardando 1º acesso'}</span>
                        <span>·</span>
                        <span className="font-mono">
                          {m.completedDaysCount}/8 dias ({m.completedTasksCount}/24)
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <Calendar className="w-3 h-3" />
                          Liberado em: {formatDateTime(m.grantedAt || m.createdAt)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <LogIn className="w-3 h-3" />
                          Entrada: {formatDateTime(m.lastLoginAt)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <LogOut className="w-3 h-3" />
                          Saída: {formatDateTime(m.lastLogoutAt)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleMember(m.email, !m.active)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                          m.active
                            ? 'border border-amber-500/35 bg-amber-950/30 text-amber-200 hover:bg-amber-900/40'
                            : 'border border-blue-500/40 bg-blue-950/30 text-blue-200 hover:bg-blue-900/40'
                        }`}
                      >
                        {m.active ? (
                          <>
                            <UserX className="w-3.5 h-3.5" />
                            <span>Bloquear</span>
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Reativar</span>
                          </>
                        )}
                      </button>

                      {pendingDeleteEmail === m.email ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleDeleteMember(m.email)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-500/50 bg-red-600/80 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-600 transition-colors whitespace-nowrap"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteEmail(null)}
                            className="rounded-lg border border-white/15 px-2 py-1.5 text-xs text-slate-300 hover:text-white transition-colors"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPendingDeleteEmail(m.email)}
                          aria-label={`Excluir ${m.email}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/35 bg-red-950/25 px-2.5 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-900/40 transition-colors whitespace-nowrap"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Excluir</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Activity Log */}
          <section className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#60A5FA]" />
              <h2 className="font-display text-lg font-bold text-white">Entradas, Saídas e Marcos</h2>
            </div>

            {activityLog.length === 0 ? (
              <p className="rounded-xl border border-white/10 bg-[#05070B] px-4 py-8 text-center text-sm text-slate-400">
                Nenhuma atividade registrada ainda.
              </p>
            ) : (
              <div className="max-h-[520px] overflow-y-auto divide-y divide-white/10 rounded-xl border border-white/10 bg-[#05070B]">
                {activityLog.map((ev) => {
                  const badge = getEventBadge(ev.type);
                  return (
                    <div key={ev.id} className="px-4 py-3 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={`font-semibold ${badge.tone}`}>{badge.label}</span>
                        <span className="font-mono text-slate-500">{formatDateTime(ev.timestamp)}</span>
                      </div>
                      <p className="text-xs font-medium text-white truncate">{ev.email}</p>
                      <p className="text-xs text-slate-400">{ev.detail}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
