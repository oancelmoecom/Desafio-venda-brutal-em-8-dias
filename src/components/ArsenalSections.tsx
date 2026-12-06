import React, { useState } from 'react';
import { Check, Copy, Save } from 'lucide-react';
import type { CopyableItem, CurriculumPayload } from '../data/curriculumTypes';
import type { ExecutionDayRow } from '../domain/progression';
import { calculateRowRates } from '../domain/progression';

const CopyButton: React.FC<{ text: string; label?: string }> = ({ text, label = 'Copiar' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`rounded-lg px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
        copied
          ? 'bg-[#1E6BFF] text-white'
          : 'border border-[#1E6BFF]/45 bg-[#1E6BFF]/12 text-[#93C5FD] hover:bg-[#1E6BFF]/25 hover:text-white'
      }`}
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      <span>{copied ? 'Copiado' : label}</span>
    </button>
  );
};

export const PromptsSection: React.FC<{ items: CopyableItem[] }> = ({ items }) => (
  <div className="space-y-8 max-w-4xl mx-auto">
    <header className="space-y-2 text-center max-w-2xl mx-auto">
      <p className="text-xs font-medium text-[#60A5FA]">11 · Prompts Estruturados</p>
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
        Prompts de Inteligência Artificial
      </h1>
      <p className="text-base text-slate-300 leading-relaxed">
        Copie e cole estes comandos prontos alinhados ao método dos 8 dias para acelerar sua
        pesquisa, oferta, roteiros e análise de gargalos.
      </p>
    </header>

    <div className="space-y-5">
      {items.map((item) => (
        <article
          key={item.id}
          className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#60A5FA]">{item.category}</p>
              <h2 className="font-display text-lg font-bold text-white">{item.title}</h2>
              <p className="text-xs text-slate-400">{item.context}</p>
            </div>
            <CopyButton text={item.content} label="Copiar prompt" />
          </div>
          <pre className="whitespace-pre-wrap rounded-xl border border-white/10 bg-[#05070B] p-4 font-mono text-xs sm:text-sm text-slate-200 leading-relaxed">
            {item.content}
          </pre>
        </article>
      ))}
    </div>
  </div>
);

export const ScriptsSection: React.FC<{ items: CopyableItem[] }> = ({ items }) => (
  <div className="space-y-8 max-w-4xl mx-auto">
    <header className="space-y-2 text-center max-w-2xl mx-auto">
      <p className="text-xs font-medium text-[#60A5FA]">12 · Arsenal de Conversão</p>
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
        Scripts de Vendas e Objeções
      </h1>
      <p className="text-base text-slate-300 leading-relaxed">
        Salve no celular, substitua as partes entre colchetes e adapte o tom à conversa. Sem
        escassez inventada e sem promessas irreais.
      </p>
    </header>

    <div className="space-y-5">
      {items.map((item) => (
        <article
          key={item.id}
          className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#60A5FA]">{item.category}</p>
              <h2 className="font-display text-lg font-bold text-white">{item.title}</h2>
              <p className="text-xs text-slate-400">{item.context}</p>
            </div>
            <CopyButton text={item.content} label="Copiar script" />
          </div>
          <pre className="whitespace-pre-wrap rounded-xl border border-white/10 bg-[#05070B] p-4 text-sm text-slate-200 leading-relaxed font-sans">
            {item.content}
          </pre>
        </article>
      ))}
    </div>
  </div>
);

export const TrafficSection: React.FC<{ traffic: CurriculumPayload['traffic'] }> = ({
  traffic,
}) => (
  <div className="space-y-8 max-w-5xl mx-auto">
    <header className="space-y-2 text-center max-w-2xl mx-auto">
      <p className="text-xs font-medium text-[#60A5FA]">13 · Distribuição e Alcance</p>
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
        Estratégias de Tráfego
      </h1>
      <p className="text-base text-slate-300 leading-relaxed">
        Estrutura de vídeos curtos, canais orgânicos, ganchos, CTAs e diagnóstico exato de onde
        está o bloqueio do seu funil.
      </p>
    </header>

    {/* 20-30s Video Blueprint */}
    <section className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-4">
      <h2 className="font-display text-lg font-bold text-white">
        Estrutura de Vídeo de 20 a 30 Segundos
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {traffic.videoStructure.map((step) => (
          <div key={step.time} className="rounded-xl border border-white/10 bg-[#05070B] p-4 space-y-1.5">
            <span className="font-mono text-xs font-bold text-[#60A5FA]">{step.time}</span>
            <h3 className="font-display text-base font-bold text-white">{step.segment}</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{step.instruction}</p>
          </div>
        ))}
      </div>
    </section>

    {/* Channels + Faceless vs Face */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <section className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-white">Canais e Prospecção</h2>
        <div className="space-y-4">
          {traffic.channels.map((ch) => (
            <div key={ch.title} className="space-y-1">
              <h3 className="text-sm font-semibold text-[#93C5FD]">{ch.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{ch.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-5">
        <h2 className="font-display text-lg font-bold text-white">Com ou Sem Aparecer</h2>
        <div className="space-y-4">
          {traffic.facelessVsFace.map((item) => (
            <div key={item.title} className="space-y-1">
              <h3 className="text-sm font-semibold text-[#93C5FD]">{item.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 pt-4 space-y-2">
          <h3 className="text-sm font-semibold text-white">Antes de investir em tráfego pago</h3>
          <ul className="space-y-1.5 text-sm text-slate-300">
            {traffic.prePaidTraffic.map((rule) => (
              <li key={rule}>· {rule}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>

    {/* 5 Hooks & 5 CTAs */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <section className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-white">5 Ganchos / Atenção</h2>
          <CopyButton text={traffic.hooks.join('\n')} label="Copiar todos" />
        </div>
        <ul className="space-y-2 text-sm text-slate-200">
          {traffic.hooks.map((h) => (
            <li key={h} className="rounded-lg bg-[#05070B] border border-white/8 px-3.5 py-2.5">
              {h}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-white">5 CTAs / Próxima Ação</h2>
          <CopyButton text={traffic.ctas.join('\n')} label="Copiar todos" />
        </div>
        <ul className="space-y-2 text-sm text-slate-200">
          {traffic.ctas.map((c) => (
            <li key={c} className="rounded-lg bg-[#05070B] border border-white/8 px-3.5 py-2.5">
              {c}
            </li>
          ))}
        </ul>
      </section>
    </div>

    {/* Diagnostic Guide */}
    <section className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-4">
      <h2 className="font-display text-lg font-bold text-white">
        Onde está o bloqueio? (Diagnóstico do Funil)
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {traffic.diagnostics.map((d) => (
          <div key={d.symptom} className="rounded-xl border border-white/10 bg-[#05070B] p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-[#93C5FD]">{d.symptom}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{d.action}</p>
          </div>
        ))}
      </div>
    </section>
  </div>
);

interface BonusSectionProps {
  bonus: CurriculumPayload['bonus'];
  executionLog: ExecutionDayRow[];
  onSaveLog: (nextLog: ExecutionDayRow[]) => void;
  saving: boolean;
}

export const BonusSection: React.FC<BonusSectionProps> = ({
  bonus,
  executionLog,
  onSaveLog,
  saving,
}) => {
  const [rows, setRows] = useState<ExecutionDayRow[]>(executionLog);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleFieldChange = (
    dayIndex: number,
    field: keyof Omit<ExecutionDayRow, 'day'>,
    rawValue: string,
  ) => {
    const num = Math.max(0, Number(rawValue) || 0);
    setRows((prev) =>
      prev.map((row, idx) => (idx === dayIndex ? { ...row, [field]: num } : row)),
    );
  };

  const handleSave = () => {
    onSaveLog(rows);
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <header className="space-y-2 text-center max-w-2xl mx-auto">
        <p className="text-xs font-medium text-[#60A5FA]">14 · Arsenal Complementar</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">Bônus</h1>
        <p className="text-base text-slate-300 leading-relaxed">
          Ferramentas recomendadas e seu painel de execução dos 8 dias conforme o manual oficial.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {bonus.tools.map((tool) => (
          <div key={tool.title} className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-white">{tool.title}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{tool.body}</p>
          </div>
        ))}
      </div>

      {/* 3 Numbers to Track */}
      <section className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-white">3 Números para Acompanhar</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {bonus.metricsGuide.map((metric) => (
            <div key={metric.name} className="rounded-xl border border-white/10 bg-[#05070B] p-4 space-y-1">
              <h3 className="text-sm font-semibold text-[#93C5FD]">{metric.name}</h3>
              <p className="text-xs text-slate-300 font-mono leading-relaxed">{metric.formula}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Execution Panel Table (Page 22) */}
      <section className="rounded-2xl border border-white/10 bg-[#0A0F1A] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Seu Painel de Execução</h2>
            <p className="text-xs text-slate-400">Atualize ao final de cada dia e salve seus números.</p>
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="btn-electric rounded-xl px-4 py-2 text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savedFeedback ? 'Salvo' : 'Salvar painel'}</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-white/15 text-xs text-slate-400">
                <th className="py-2.5 pr-3 font-medium">Dia</th>
                <th className="py-2.5 px-2 font-medium">Posts</th>
                <th className="py-2.5 px-2 font-medium">Views</th>
                <th className="py-2.5 px-2 font-medium">Cliques</th>
                <th className="py-2.5 px-2 font-medium">Conversas</th>
                <th className="py-2.5 px-2 font-medium">Vendas</th>
                <th className="py-2.5 px-2 font-medium">Receita (R$)</th>
                <th className="py-2.5 pl-2 font-medium">CTR / Conv.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8 text-sm font-mono">
              {rows.map((row, idx) => {
                const rates = calculateRowRates(row);
                return (
                  <tr key={row.day}>
                    <td className="py-2.5 pr-3 font-semibold text-[#60A5FA]">0{row.day}</td>
                    {(['posts', 'views', 'clicks', 'conversations', 'sales', 'revenue'] as const).map(
                      (field) => (
                        <td key={field} className="py-2 px-1.5">
                          <input
                            type="number"
                            min={0}
                            step={field === 'revenue' ? '0.01' : '1'}
                            aria-label={`Dia ${row.day} ${field}`}
                            value={row[field]}
                            onChange={(e) => handleFieldChange(idx, field, e.target.value)}
                            className="w-20 rounded-lg bg-[#05070B] border border-white/12 px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#1E6BFF]"
                          />
                        </td>
                      ),
                    )}
                    <td className="py-2.5 pl-2 text-xs text-slate-300 whitespace-nowrap">
                      {rates.clickRate === null ? '—' : `${rates.clickRate}%`} ·{' '}
                      {rates.conversionRate === null ? '—' : `${rates.conversionRate}%`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
