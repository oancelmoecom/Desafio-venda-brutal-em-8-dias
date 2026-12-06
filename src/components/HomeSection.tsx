import React from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Lock } from 'lucide-react';
import type { CurriculumPayload } from '../data/curriculumTypes';
import type { SectionId } from '../domain/progression';
import { calculateProgressSummary, isDayCompleted, isDayUnlocked } from '../domain/progression';
import { EbookMockup3D, Hourglass3D, NumberEight3D } from './Visuals3D';

interface HomeSectionProps {
  curriculum: CurriculumPayload;
  completedTasks: string[];
  onNavigate: (section: SectionId) => void;
}

export const HomeSection: React.FC<HomeSectionProps> = ({
  curriculum,
  completedTasks,
  onNavigate,
}) => {
  const summary = calculateProgressSummary(completedTasks);
  const nextSection: SectionId = summary.challengeCompleted
    ? 'proximo-passo'
    : (`dia-${summary.currentDay}` as SectionId);

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      {/* Centered Hero Presentation */}
      <section className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 sm:p-10 relative overflow-hidden">
        <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-60" />
        <div
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-24 w-80 h-80 rounded-full blur-[120px]"
          style={{ background: 'rgba(30, 107, 255, 0.22)' }}
        />

        <div className="relative z-10 flex flex-col items-center text-center space-y-6">
          <div className="flex items-center justify-center gap-6 py-1">
            <Hourglass3D compact />
            <NumberEight3D size="lg" />
          </div>

          <div className="space-y-4 max-w-2xl mx-auto">
            <p className="text-xs font-medium text-[#60A5FA]">
              {curriculum.brand} · Protocolo de Execução
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.1] text-balance">
              {curriculum.intro.headline}
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              {curriculum.intro.subheadline}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => onNavigate(nextSection)}
              className="btn-electric rounded-xl px-6 py-3.5 text-sm font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap"
            >
              <span>
                {summary.challengeCompleted
                  ? 'Ver Tela de Próximo Passo'
                  : summary.completedTasksCount === 0
                    ? 'Iniciar Dia 01 — Operação Zero'
                    : `Continuar Dia 0${summary.currentDay}`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('biblioteca')}
              className="rounded-xl border border-white/15 bg-[#05070B] px-5 py-3.5 text-sm font-medium text-slate-200 hover:border-[#3B82F6]/60 hover:text-white transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-[#60A5FA]" />
              <span>Abrir E-book Completo</span>
            </button>
          </div>
        </div>
      </section>

      {/* Progress Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-5 text-center">
          <p className="text-xs text-slate-400">Missões concluídas</p>
          <p className="mt-1 font-mono text-2xl font-bold text-white">
            {summary.completedDaysCount} / 8
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-5 text-center">
          <p className="text-xs text-slate-400">Tarefas obrigatórias</p>
          <p className="mt-1 font-mono text-2xl font-bold text-white">
            {summary.completedTasksCount} / {summary.totalTasksCount}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-5 text-center">
          <p className="text-xs text-slate-400">Progresso geral</p>
          <div className="mt-2 flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#1E6BFF] transition-all duration-300"
                style={{ width: `${summary.percent}%` }}
              />
            </div>
            <span className="font-mono text-sm font-semibold text-[#60A5FA]">{summary.percent}%</span>
          </div>
        </div>
      </section>

      {/* 8-Day Execution Map */}
      <section className="space-y-5">
        <div className="space-y-1 text-center max-w-xl mx-auto">
          <h2 className="font-display text-2xl font-bold text-white">Seu plano de 8 dias</h2>
          <p className="text-sm text-slate-400">
            Cada dia é desbloqueado após concluir todas as tarefas obrigatórias do dia anterior.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {curriculum.days.map((dayItem) => {
            const unlocked = isDayUnlocked(dayItem.day, completedTasks);
            const completed = isDayCompleted(dayItem.day, completedTasks) && unlocked;
            return (
              <button
                key={dayItem.day}
                type="button"
                onClick={() => onNavigate(`dia-${dayItem.day}` as SectionId)}
                className={`rounded-2xl border p-4 text-left transition-colors ${
                  completed
                    ? 'border-[#1E6BFF]/50 bg-[#0D1628]'
                    : unlocked
                      ? 'border-white/15 bg-[#0A0F1A] hover:border-[#3B82F6]/60'
                      : 'border-white/8 bg-[#070A12] opacity-75 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#60A5FA]">
                    DIA 0{dayItem.day}
                  </span>
                  {completed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#60A5FA]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Concluído
                    </span>
                  ) : unlocked ? (
                    <span className="text-xs font-medium text-white">Disponível</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Lock className="w-3.5 h-3.5" />
                      Bloqueado
                    </span>
                  )}
                </div>
                <h3 className="mt-2 font-display text-base font-bold text-white">
                  {dayItem.title}
                </h3>
                <p className="mt-1 text-xs text-slate-400">{dayItem.subtitle}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Centered Manual Oficial Preview */}
      <section className="max-w-md mx-auto rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 flex flex-col items-center text-center space-y-4">
        <EbookMockup3D onOpenLibrary={() => onNavigate('biblioteca')} />
        <div className="space-y-1.5">
          <h3 className="font-display text-lg font-bold text-white">Manual Oficial em PDF</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Disponível desde o primeiro acesso na biblioteca para consulta e download.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('biblioteca')}
          className="w-full rounded-xl border border-[#1E6BFF]/45 bg-[#1E6BFF]/12 px-4 py-2.5 text-sm font-semibold text-[#93C5FD] hover:bg-[#1E6BFF]/22 hover:text-white transition-colors"
        >
          Ir para a Biblioteca
        </button>
      </section>
    </div>
  );
};
