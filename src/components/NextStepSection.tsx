import React from 'react';
import { ArrowRight, CheckCircle2, Lock, MessageCircle } from 'lucide-react';
import type { CurriculumPayload } from '../data/curriculumTypes';
import type { SectionId } from '../domain/progression';
import { calculateProgressSummary } from '../domain/progression';
import { NumberEight3D } from './Visuals3D';

interface NextStepSectionProps {
  nextStep: CurriculumPayload['nextStep'];
  completedTasks: string[];
  onNavigate: (section: SectionId) => void;
}

export const NextStepSection: React.FC<NextStepSectionProps> = ({
  nextStep,
  completedTasks,
  onNavigate,
}) => {
  const summary = calculateProgressSummary(completedTasks);

  if (!summary.challengeCompleted) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl border border-white/10 bg-[#0A0F1A] p-8 sm:p-10 space-y-5 flex flex-col items-center text-center">
        <div className="w-12 h-12 rounded-xl border border-white/15 bg-[#05070B] flex items-center justify-center">
          <Lock className="w-6 h-6 text-[#60A5FA]" />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-xs text-slate-400">
            16 · PRÓXIMO PASSO ({summary.completedDaysCount}/8 MISSÕES CONCLUÍDAS)
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            Conclua as 8 missões para liberar
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Após concluir todas as tarefas obrigatórias dos 8 dias, você terá direito a uma call
            individual com <strong className="text-white">𝐸𝑁𝑅𝐼𝐶𝐾 ™</strong> e desbloqueará esta
            tela de conclusão.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate(`dia-${summary.currentDay}` as SectionId)}
          className="btn-electric rounded-xl px-5 py-3 text-sm font-semibold text-white inline-flex items-center gap-2"
        >
          <span>Continuar Dia 0{summary.currentDay}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <section className="rounded-2xl border border-[#1E6BFF]/50 bg-[#0A0F1A] p-8 sm:p-12 relative overflow-hidden">
        <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-70" />
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full blur-[120px]"
          style={{ background: 'rgba(30, 107, 255, 0.28)' }}
        />

        <div className="relative z-10 flex flex-col items-center text-center space-y-6">
          <NumberEight3D size="lg" />

          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#93C5FD]">
            <CheckCircle2 className="w-4 h-4 text-[#3B82F6]" />
            <span>08 / 08 MISSÕES CONCLUÍDAS · 𝐸𝑁𝑅𝐼𝐶𝐾 ™</span>
          </div>

          <div className="space-y-3 max-w-2xl">
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white leading-tight text-balance">
              {nextStep.headline}
            </h1>
            <p className="text-base sm:text-lg font-medium text-[#93C5FD]">
              {nextStep.subheadline}
            </p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {nextStep.description}
            </p>
          </div>

          <div className="pt-2 flex flex-col items-center gap-3">
            <a
              href={nextStep.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-electric rounded-xl px-8 py-4 text-base font-bold text-white inline-flex items-center gap-3 whitespace-nowrap"
            >
              <MessageCircle className="w-5 h-5" />
              <span>{nextStep.buttonLabel}</span>
              <ArrowRight className="w-5 h-5" />
            </a>

            <p className="text-xs text-slate-400">
              Se o botão não abrir, procure o contato no WhatsApp:{' '}
              <span className="font-mono text-slate-200">{nextStep.fallbackPhone}</span>
            </p>
          </div>

          <p className="pt-4 border-t border-white/10 w-full text-xs font-medium tracking-wider text-slate-400 uppercase">
            CHEGA DE TEORIA. É HORA DE VENDER. · 𝐸𝑁𝑅𝐼𝐶𝐾 ™
          </p>
        </div>
      </section>
    </div>
  );
};
