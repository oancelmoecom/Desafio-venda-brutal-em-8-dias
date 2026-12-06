import React from 'react';
import { ArrowRight, KeyRound, MessageCircle, RotateCcw } from 'lucide-react';
import { Hourglass3D, NumberEight3D } from './Visuals3D';

interface AccessLandingPageProps {
  onEnterAuth: () => void;
  hasActiveSession?: boolean;
  onResumeMemberArea?: () => void;
}

const WHATSAPP_RELEASE_URL =
  'https://wa.me/5584991680731?text=Fala%20irm%C3%A3o%2C%20comprei%20o%20Venda%20Brutal%20em%208%20Dias%20e%20gostaria%20de%20liberar%20meu%20acesso!';

export const AccessLandingPage: React.FC<AccessLandingPageProps> = ({
  onEnterAuth,
  hasActiveSession = false,
  onResumeMemberArea,
}) => {
  return (
    <div className="min-h-screen bg-[#05070B] text-white relative overflow-hidden flex flex-col justify-between">
      <div className="tech-grid-bg pointer-events-none fixed inset-0 opacity-75" />
      <div
        className="pointer-events-none fixed -top-40 left-1/2 -translate-x-1/2 w-[560px] h-[560px] rounded-full blur-[150px]"
        style={{ background: 'rgba(30, 107, 255, 0.18)' }}
      />

      <main className="relative z-10 mx-auto w-full max-w-3xl px-4 sm:px-6 py-8 sm:py-12 my-auto flex flex-col items-center text-center space-y-8">
        {/* Brand, Title, Headline & Description */}
        <div className="space-y-4 flex flex-col items-center">
          <p className="font-display text-xs sm:text-sm font-semibold tracking-[0.22em] text-[#60A5FA] uppercase">
            𝐸𝑁𝑅𝐼𝐶𝐾 ™
          </p>
          <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.06] tracking-tight text-white text-balance">
            VENDA BRUTAL EM 8 DIAS
          </h1>
          <p className="font-display text-base sm:text-xl font-bold tracking-wide text-[#60A5FA] uppercase">
            SUA MISSÃO ESTÁ PRESTES A COMEÇAR.
          </p>
          <p className="max-w-xl text-sm sm:text-lg text-slate-300 leading-relaxed">
            {hasActiveSession
              ? 'Seu acesso já está liberado e validado nesta sessão. Volte para sua área de membros quando quiser.'
              : 'Já adquiriu o desafio? Solicite a liberação do seu acesso exclusivo diretamente com o produtor.'}
          </p>
        </div>

        {/* Centered CTAs */}
        <div className="w-full max-w-md mx-auto flex flex-col items-center gap-3">
          {hasActiveSession && onResumeMemberArea ? (
            <>
              <button
                type="button"
                onClick={onResumeMemberArea}
                className="btn-electric w-full rounded-xl px-6 py-4 text-sm sm:text-base font-bold text-white inline-flex items-center justify-center gap-2.5 text-center"
              >
                <RotateCcw className="w-5 h-5 shrink-0" />
                <span>VOLTAR PARA MINHA ÁREA DE MEMBROS</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <a
                href={WHATSAPP_RELEASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-xl border border-white/15 bg-[#0A0F1A] hover:border-[#3B82F6]/60 hover:bg-[#0D1424] px-6 py-3.5 text-sm font-semibold text-slate-200 hover:text-white inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#60A5FA] shrink-0" />
                <span>Falar com o produtor no WhatsApp</span>
              </a>
            </>
          ) : (
            <>
              <a
                href={WHATSAPP_RELEASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-electric w-full rounded-xl px-6 py-4 text-sm sm:text-base font-bold text-white inline-flex items-center justify-center gap-2.5 text-center"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span>LIBERAR MEU ACESSO AGORA</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>

              <button
                type="button"
                onClick={onEnterAuth}
                className="w-full rounded-xl border border-white/15 bg-[#0A0F1A] hover:border-[#3B82F6]/60 hover:bg-[#0D1424] px-6 py-3.5 text-sm font-semibold text-slate-200 hover:text-white inline-flex items-center justify-center gap-2 transition-colors"
              >
                <KeyRound className="w-4 h-4 text-[#60A5FA] shrink-0" />
                <span>JÁ TENHO ACESSO — ENTRAR</span>
              </button>
            </>
          )}
        </div>

        {/* Centered 3D Futuristic Hourglass + Personalized 3D 8 Showcase */}
        <div className="w-full max-w-lg mx-auto rounded-2xl border border-white/12 bg-[#0A0F1A]/90 px-4 py-6 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
          <div className="grid grid-cols-2 gap-4 sm:gap-6 items-end justify-items-center">
            <div className="flex flex-col items-center justify-end min-h-[155px] sm:min-h-[205px]">
              <div className="scale-[0.82] sm:scale-100 origin-bottom">
                <Hourglass3D compact />
              </div>
              <span className="mt-3 text-xs text-slate-400 text-center">Ritmo de execução</span>
            </div>

            <div className="flex flex-col items-center justify-end min-h-[155px] sm:min-h-[205px]">
              <div className="scale-[0.88] sm:scale-100 origin-bottom">
                <NumberEight3D size="md" />
              </div>
              <span className="mt-3 text-xs text-slate-400 text-center">8 missões práticas</span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 text-center">
            <p className="text-xs text-slate-400">
              Área exclusiva para membros autorizados · Acesso protegido por e-mail
            </p>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/10 px-6 py-4 text-center text-xs text-slate-500">
        VENDA BRUTAL EM 8 DIAS · 𝐸𝑁𝑅𝐼𝐶𝐾 ™ · Área Privada de Membros
      </footer>
    </div>
  );
};
