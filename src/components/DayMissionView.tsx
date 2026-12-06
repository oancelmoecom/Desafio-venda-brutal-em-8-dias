import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Lock, Save } from 'lucide-react';
import type { DayCurriculum } from '../data/curriculumTypes';
import type { SectionId } from '../domain/progression';
import { isDayCompleted, isDayUnlocked } from '../domain/progression';

interface DayMissionViewProps {
  dayData: DayCurriculum;
  completedTasks: string[];
  savedNote: string;
  saving: boolean;
  onToggleTask: (taskId: string) => void;
  onSaveNote: (dayNumber: number, note: string) => void;
  onNavigate: (section: SectionId) => void;
}

export const DayMissionView: React.FC<DayMissionViewProps> = ({
  dayData,
  completedTasks,
  savedNote,
  saving,
  onToggleTask,
  onSaveNote,
  onNavigate,
}) => {
  const unlocked = isDayUnlocked(dayData.day, completedTasks);
  const completed = isDayCompleted(dayData.day, completedTasks) && unlocked;
  const [noteDraft, setNoteDraft] = useState(savedNote);
  const [noteSavedToast, setNoteSavedToast] = useState(false);

  useEffect(() => {
    setNoteDraft(savedNote);
  }, [dayData.day, savedNote]);

  if (!unlocked) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl border border-white/10 bg-[#0A0F1A] p-8 sm:p-10 space-y-5 flex flex-col items-center text-center">
        <div className="w-12 h-12 rounded-xl border border-white/15 bg-[#05070B] flex items-center justify-center">
          <Lock className="w-6 h-6 text-[#60A5FA]" />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-xs text-slate-400">DIA 0{dayData.day} · BLOQUEADO</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            {dayData.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Para desbloquear esta missão, conclua todas as tarefas obrigatórias do{' '}
            <strong className="text-white">Dia 0{dayData.day - 1}</strong>. O avanço depende apenas
            da sua execução prática.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate(`dia-${dayData.day - 1}` as SectionId)}
          className="btn-electric rounded-xl px-5 py-3 text-sm font-semibold text-white inline-flex items-center gap-2"
        >
          <span>Ir para o Dia 0{dayData.day - 1}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const nextTarget: SectionId =
    dayData.day < 8 ? (`dia-${dayData.day + 1}` as SectionId) : 'proximo-passo';

  const handleSaveNoteClick = () => {
    onSaveNote(dayData.day, noteDraft);
    setNoteSavedToast(true);
    window.setTimeout(() => setNoteSavedToast(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <header className="space-y-3 text-center flex flex-col items-center">
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-400">
          <span className="font-mono font-semibold text-[#60A5FA]">MISSÃO 0{dayData.day}</span>
          <span aria-hidden="true">·</span>
          <span>{dayData.subtitle}</span>
          <span aria-hidden="true">·</span>
          <span className={completed ? 'text-[#60A5FA] font-medium' : 'text-slate-300'}>
            {completed ? 'Missão concluída' : 'Em andamento'}
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white text-balance">
          Dia 0{dayData.day} — {dayData.title}
        </h1>
        <p className="text-base text-slate-300 leading-relaxed max-w-3xl">{dayData.summary}</p>
      </header>

      {/* Strategy & Practice Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Strategy */}
        <section className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-white border-b border-white/10 pb-3">
            {dayData.strategyHeader}
          </h2>
          <div className="space-y-4">
            {dayData.strategyBlocks.map((block) => (
              <article key={block.title} className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#93C5FD]">{block.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{block.body}</p>
                {block.highlight && (
                  <p className="mt-2 rounded-xl border border-[#1E6BFF]/30 bg-[#05070B] px-3.5 py-2.5 text-xs text-blue-100 leading-relaxed">
                    {block.highlight}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* Practice */}
        <section className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-white border-b border-white/10 pb-3">
            {dayData.practiceHeader}
          </h2>
          <div className="space-y-4">
            {dayData.practiceBlocks.map((block) => (
              <article key={block.title} className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#93C5FD]">{block.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{block.body}</p>
                {block.highlight && (
                  <p className="mt-2 rounded-xl border border-[#1E6BFF]/30 bg-[#05070B] px-3.5 py-2.5 text-xs text-blue-100 leading-relaxed">
                    {block.highlight}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Checkpoint Notes */}
      <section className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-white">Checkpoint / Entregável</h2>
          <p className="text-sm text-slate-300 leading-relaxed">{dayData.checkpointPrompt}</p>
        </div>

        <div className="space-y-2">
          <label htmlFor={`note-day-${dayData.day}`} className="block text-xs font-medium text-slate-400">
            {dayData.noteFieldLabel}
          </label>
          <textarea
            id={`note-day-${dayData.day}`}
            rows={3}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            onBlur={() => {
              if (noteDraft !== savedNote) {
                onSaveNote(dayData.day, noteDraft);
              }
            }}
            placeholder={dayData.notePlaceholder}
            className="w-full rounded-xl bg-[#05070B] border border-white/15 p-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#1E6BFF]"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              {saving ? 'Salvando no seu perfil...' : noteSavedToast ? 'Anotação salva.' : 'Salvo individualmente na sua conta'}
            </span>
            <button
              type="button"
              onClick={handleSaveNoteClick}
              className="rounded-lg border border-white/15 bg-[#05070B] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-[#1E6BFF] hover:text-white transition-colors inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5 text-[#60A5FA]" />
              <span>Salvar anotação</span>
            </button>
          </div>
        </div>
      </section>

      {/* Mandatory Checklist */}
      <section className="rounded-2xl border border-[#1E6BFF]/35 bg-[#0D1628] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Checklist Obrigatório do Dia 0{dayData.day}
            </h2>
            <p className="text-xs text-slate-300">
              Conclua todas as tarefas abaixo para liberar{' '}
              {dayData.day < 8 ? `o Dia 0${dayData.day + 1}` : 'a tela de Próximo Passo'}.
            </p>
          </div>
          {completed && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#93C5FD]">
              <CheckCircle2 className="w-4 h-4" />
              Todas concluídas
            </span>
          )}
        </div>

        <div className="space-y-3">
          {dayData.tasks.map((task) => {
            const checked = completedTasks.includes(task.id);
            return (
              <label
                key={task.id}
                className={`flex items-start gap-3.5 rounded-xl border p-4 cursor-pointer transition-colors ${
                  checked
                    ? 'border-[#1E6BFF]/60 bg-[#0A1324]'
                    : 'border-white/10 bg-[#05070B] hover:border-white/25'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleTask(task.id)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                    checked
                      ? 'bg-[#1E6BFF] border-[#3B82F6] text-white'
                      : 'bg-transparent border-white/30 text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span className="space-y-1">
                  <span className={`block text-sm font-medium ${checked ? 'text-white' : 'text-slate-200'}`}>
                    {task.label}
                  </span>
                  <span className="block text-xs text-slate-400">{task.hint}</span>
                </span>
              </label>
            );
          })}
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-slate-300">
            {completed
              ? dayData.day < 8
                ? `Dia 0${dayData.day + 1} desbloqueado!`
                : 'Todas as 8 missões concluídas! Sua call individual foi liberada.'
              : 'Marque as 3 tarefas obrigatórias acima para avançar.'}
          </p>
          <button
            type="button"
            disabled={!completed}
            onClick={() => onNavigate(nextTarget)}
            className={`rounded-xl px-5 py-3 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-all ${
              completed
                ? 'btn-electric text-white'
                : 'bg-white/5 text-slate-500 border border-white/10 cursor-not-allowed'
            }`}
          >
            <span>
              {dayData.day < 8
                ? `Avançar para o Dia 0${dayData.day + 1}`
                : 'Ir para Próximo Passo'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
