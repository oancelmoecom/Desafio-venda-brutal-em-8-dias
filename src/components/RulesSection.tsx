import React from 'react';
import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { CurriculumPayload } from '../data/curriculumTypes';
import type { SectionId } from '../domain/progression';

interface RulesSectionProps {
  curriculum: CurriculumPayload;
  onNavigate: (section: SectionId) => void;
}

export const RulesSection: React.FC<RulesSectionProps> = ({ curriculum, onNavigate }) => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <header className="space-y-2 text-center max-w-2xl mx-auto">
        <p className="text-xs font-medium text-[#60A5FA]">02 · Ponto de Partida</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white text-balance">
          Regras do Desafio
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          Você não precisa dominar tudo para começar. Precisa de um produto, uma oferta e pessoas
          que possam se beneficiar dela.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-white">O que você vai construir</h2>
          <p className="text-sm text-slate-300 leading-relaxed">{curriculum.intro.whatYouBuild}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-white">As Três Regras</h2>
          <ul className="space-y-2">
            {curriculum.intro.rules.map((rule) => (
              <li key={rule} className="flex items-start gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-[#3B82F6] shrink-0 mt-0.5" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#60A5FA]" />
            <span>Expectativa Real</span>
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">{curriculum.intro.realExpectation}</p>
        </div>

        <div className="rounded-2xl border border-[#1E6BFF]/35 bg-[#0D1628] p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-white">Ritmo e Desbloqueio</h2>
          <p className="text-sm text-slate-200 leading-relaxed">{curriculum.intro.initialCheckpoint}</p>
          <p className="text-xs text-blue-200/80 leading-relaxed">
            O avanço entre os dias depende exclusivamente da conclusão das tarefas obrigatórias —
            sem bloqueios por tempo.
          </p>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => onNavigate('dia-1')}
          className="btn-electric rounded-xl px-6 py-3.5 text-sm font-semibold text-white inline-flex items-center gap-2"
        >
          <span>Avançar para o Dia 01 — Operação Zero</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
