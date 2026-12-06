import React, { useEffect, useState } from 'react';
import { ArrowRight, KeyRound, Lock, Mail, MessageCircle } from 'lucide-react';
import { EbookMockup3D, Hourglass3D, NumberEight3D } from './Visuals3D';
import { loginMember, type MemberSessionResponse } from '../services/api';

interface LoginScreenProps {
  onSuccess: (result: MemberSessionResponse) => void;
  onBack?: () => void;
  initialError?: string | null;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onSuccess,
  onBack,
  initialError = null,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [activationTarget, setActivationTarget] = useState<{ email: string; name: string } | null>(
    null,
  );
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  useEffect(() => {
    if (initialError) {
      setError(initialError);
    }
  }, [initialError]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) return;

    setLoading(true);
    try {
      const result = await loginMember({
        email: trimmedEmail,
        password: password || undefined,
      });

      if (result.requiresActivation) {
        setActivationTarget({ email: result.email, name: result.name });
        setPassword('');
        return;
      }

      onSuccess(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível validar o acesso.');
    } finally {
      setLoading(false);
    }
  };

  const handleActivationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activationTarget) return;
    setError(null);

    if (newPassword.length < 6) {
      setError('Defina uma senha pessoal com pelo menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('As senhas digitadas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      const result = await loginMember({
        email: activationTarget.email,
        newPassword,
      });
      if (!result.requiresActivation) {
        onSuccess(result);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao ativar seu primeiro acesso.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#05070B] text-white relative overflow-hidden flex flex-col justify-between">
      <div className="tech-grid-bg pointer-events-none fixed inset-0 opacity-75" />
      <div
        className="pointer-events-none fixed -top-40 left-1/2 -translate-x-1/2 w-[560px] h-[560px] rounded-full blur-[150px]"
        style={{ background: 'rgba(30, 107, 255, 0.18)' }}
      />

      <main className="relative z-10 mx-auto w-full max-w-3xl px-4 sm:px-6 py-6 sm:py-8 my-auto flex flex-col items-center space-y-6">
        {/* Centered Header */}
        <div className="text-center flex flex-col items-center space-y-2.5 max-w-2xl mx-auto">
          <p className="font-display text-xs sm:text-sm font-semibold tracking-[0.22em] text-[#60A5FA] uppercase">
            𝐸𝑁𝑅𝐼𝐶𝐾 ™
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight text-white text-balance">
            VENDA BRUTAL EM 8 DIAS
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Área privada de execução do absoluto zero à primeira venda no digital. Tráfego
            orgânico, missões desbloqueadas por ação real e acesso completo ao manual.
          </p>
        </div>

        {/* Centered Login Card */}
        <div className="w-full max-w-md mx-auto">
          <div className="rounded-2xl border border-white/12 bg-[#0A0F1A] p-6 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.75)] space-y-5">
            <div className="space-y-2 text-center flex flex-col items-center">
              {onBack && !activationTarget && (
                <button
                  type="button"
                  onClick={onBack}
                  className="text-xs font-medium text-[#60A5FA] hover:text-white transition-colors"
                >
                  ← Voltar para início
                </button>
              )}
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                {activationTarget
                  ? 'Ative seu Primeiro Acesso'
                  : 'Acesso Exclusivo para Membros'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                {activationTarget
                  ? `Olá, ${activationTarget.name}. Seu e-mail (${activationTarget.email}) foi liberado! Crie sua senha pessoal para entrar.`
                  : 'Entre usando o e-mail liberado pelo produtor. No primeiro acesso, deixe a senha em branco para criar a sua.'}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/35 bg-red-950/30 px-4 py-3 text-sm text-red-200 text-center"
              >
                {error}
              </div>
            )}

            {activationTarget ? (
              <form onSubmit={handleActivationSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="member-new-password"
                    className="block text-sm font-medium text-slate-200 mb-1.5"
                  >
                    Crie sua senha pessoal
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="member-new-password"
                      type="password"
                      required
                      minLength={6}
                      disabled={loading}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="w-full rounded-xl bg-[#05070B] border border-white/15 pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#1E6BFF] disabled:opacity-60"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="member-confirm-password"
                    className="block text-sm font-medium text-slate-200 mb-1.5"
                  >
                    Confirmar senha pessoal
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="member-confirm-password"
                      type="password"
                      required
                      minLength={6}
                      disabled={loading}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repita a senha"
                      className="w-full rounded-xl bg-[#05070B] border border-white/15 pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#1E6BFF] disabled:opacity-60"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-electric w-full rounded-xl px-5 py-3.5 text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <span>{loading ? 'Ativando...' : 'Criar Senha e Entrar'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setActivationTarget(null);
                    setNewPassword('');
                    setConfirmPassword('');
                    setError(null);
                  }}
                  className="w-full rounded-lg border border-white/15 bg-[#05070B] px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:border-white/30 transition-colors"
                >
                  Usar outro e-mail
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="member-email"
                    className="block text-sm font-medium text-slate-200 mb-1.5"
                  >
                    E-mail autorizado
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="member-email"
                      type="email"
                      required
                      disabled={loading}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seuemail@exemplo.com"
                      className="w-full rounded-xl bg-[#05070B] border border-white/15 pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#1E6BFF] disabled:opacity-60"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="member-password"
                    className="block text-sm font-medium text-slate-200 mb-1.5"
                  >
                    Senha pessoal{' '}
                    <span className="text-xs font-normal text-slate-400">
                      (opcional no 1º acesso)
                    </span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="member-password"
                      type="password"
                      disabled={loading}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Sua senha (vazio no 1º acesso)"
                      className="w-full rounded-xl bg-[#05070B] border border-white/15 pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#1E6BFF] disabled:opacity-60"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-electric w-full rounded-xl px-5 py-3.5 text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <span>{loading ? 'Validando...' : 'Entrar na Área de Membros'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            <div className="pt-3 border-t border-white/10 space-y-2.5 text-center">
              <a
                href="https://wa.me/5584991680731"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.06] hover:border-[#3B82F6]/40 px-4 py-2.5 text-xs font-medium text-slate-300 hover:text-white transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
                <span>Problemas para acessar? Converse com o produtor</span>
              </a>
              <p className="text-[11px] text-slate-500">
                Acesso individual protegido e validado no servidor
              </p>
            </div>
          </div>
        </div>

        {/* Centered 3D Visual Showcase */}
        <div className="w-full max-w-2xl mx-auto">
          <div className="grid grid-cols-3 gap-2 sm:gap-6 items-end justify-items-center rounded-2xl border border-white/10 bg-[#0A0F1A]/85 px-3 py-3 sm:p-6">
            <div className="flex flex-col items-center justify-end h-[112px] sm:h-auto sm:min-h-[210px]">
              <div className="scale-[0.58] sm:scale-100 origin-bottom">
                <Hourglass3D compact />
              </div>
              <span className="mt-1 sm:mt-3 text-[10px] sm:text-xs text-slate-400 text-center whitespace-nowrap">
                Ritmo de execução
              </span>
            </div>

            <div className="flex flex-col items-center justify-end h-[112px] sm:h-auto sm:min-h-[210px]">
              <div className="scale-[0.65] sm:scale-100 origin-bottom">
                <NumberEight3D size="md" />
              </div>
              <span className="mt-1 sm:mt-3 text-[10px] sm:text-xs text-slate-400 text-center whitespace-nowrap">
                8 missões práticas
              </span>
            </div>

            <div className="flex flex-col items-center justify-end h-[112px] sm:h-auto sm:min-h-[210px]">
              <div className="scale-[0.34] sm:scale-[0.76] origin-bottom">
                <EbookMockup3D />
              </div>
              <span className="mt-1 sm:mt-1 text-[10px] sm:text-xs text-slate-400 text-center whitespace-nowrap">
                Manual em PDF
              </span>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/10 px-6 py-4 text-center text-xs text-slate-500">
        VENDA BRUTAL EM 8 DIAS · 𝐸𝑁𝑅𝐼𝐶𝐾 ™ · Área Privada de Membros
      </footer>
    </div>
  );
};
