import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  FileText,
  Flame,
  Gift,
  Home,
  Lock,
  MessageSquareCode,
  Rocket,
  ScrollText,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type { SectionId } from '../domain/progression';
import { isDayCompleted, isSectionUnlocked } from '../domain/progression';

export interface NavItem {
  id: SectionId;
  label: string;
  group: 'geral' | 'missoes' | 'arsenal';
  dayNumber?: number;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'inicio', label: '01. Início do Desafio', group: 'geral' },
  { id: 'regras', label: '02. Regras do Desafio', group: 'geral' },
  { id: 'dia-1', label: '03. Dia 01 — Operação Zero', group: 'missoes', dayNumber: 1 },
  { id: 'dia-2', label: '04. Dia 02 — Mineração Brutal', group: 'missoes', dayNumber: 2 },
  { id: 'dia-3', label: '05. Dia 03 — Engenharia da Oferta', group: 'missoes', dayNumber: 3 },
  { id: 'dia-4', label: '06. Dia 04 — Estrutura de Guerra', group: 'missoes', dayNumber: 4 },
  { id: 'dia-5', label: '07. Dia 05 — Máquina de Conteúdo', group: 'missoes', dayNumber: 5 },
  { id: 'dia-6', label: '08. Dia 06 — Ataque Orgânico', group: 'missoes', dayNumber: 6 },
  { id: 'dia-7', label: '09. Dia 07 — Operação Conversão', group: 'missoes', dayNumber: 7 },
  { id: 'dia-8', label: '10. Dia 08 — Protocolo de Evolução', group: 'missoes', dayNumber: 8 },
  { id: 'prompts', label: '11. Prompts de IA', group: 'arsenal' },
  { id: 'scripts', label: '12. Scripts de Vendas', group: 'arsenal' },
  { id: 'trafego', label: '13. Estratégias de Tráfego', group: 'arsenal' },
  { id: 'bonus', label: '14. Bônus', group: 'arsenal' },
  { id: 'biblioteca', label: '15. Biblioteca do E-book', group: 'arsenal' },
  { id: 'proximo-passo', label: '16. Próximo Passo', group: 'arsenal' },
];

function getNavIcon(item: NavItem) {
  switch (item.id) {
    case 'inicio':
      return Home;
    case 'regras':
      return ScrollText;
    case 'prompts':
      return Sparkles;
    case 'scripts':
      return MessageSquareCode;
    case 'trafego':
      return TrendingUp;
    case 'bonus':
      return Gift;
    case 'biblioteca':
      return BookOpen;
    case 'proximo-passo':
      return Rocket;
    default:
      return item.dayNumber === 1 ? Flame : Compass;
  }
}

interface SidebarNavProps {
  activeSection: SectionId;
  completedTasks: string[];
  onSelect: (id: SectionId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeSection,
  completedTasks,
  onSelect,
  mobileOpen,
  onCloseMobile,
}) => {
  const renderList = () => (
    <nav aria-label="Navegação do desafio" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {[
        { key: 'geral', title: 'Base' },
        { key: 'missoes', title: 'Missões (8 Dias)' },
        { key: 'arsenal', title: 'Arsenal e Conclusão' },
      ].map((group) => (
        <div key={group.key} className="space-y-1">
          <p className="px-3 text-xs font-medium text-slate-400">{group.title}</p>
          {NAV_ITEMS.filter((i) => i.group === group.key).map((item) => {
            const unlocked = isSectionUnlocked(item.id, completedTasks);
            const completed = item.dayNumber
              ? isDayCompleted(item.dayNumber, completedTasks) && unlocked
              : false;
            const active = activeSection === item.id;
            const Icon = getNavIcon(item);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                  active
                    ? 'bg-[#1E6BFF]/18 text-white border border-[#1E6BFF]/45 font-semibold'
                    : unlocked
                      ? 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                      : 'text-slate-500 hover:bg-white/[0.02] border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#60A5FA]' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {completed ? (
                  <CheckCircle2
                    className="w-4 h-4 shrink-0 text-[#3B82F6]"
                    aria-label="Concluído"
                  />
                ) : !unlocked ? (
                  <Lock className="w-3.5 h-3.5 shrink-0 text-slate-600" aria-label="Bloqueado" />
                ) : item.id === 'biblioteca' ? (
                  <FileText className="w-3.5 h-3.5 shrink-0 text-[#60A5FA]" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-80 lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 bg-[#080C15] border-r border-white/10 z-30">
        <div className="h-14 px-5 flex items-center border-b border-white/10">
          <span className="font-display text-base font-bold tracking-wide text-white whitespace-nowrap">
            𝐸𝑁𝑅𝐼𝐶𝐾 ™
          </span>
        </div>
        {renderList()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />
          <aside className="relative z-10 w-80 max-w-[85vw] h-full bg-[#080C15] border-r border-white/10 flex flex-col">
            <div className="h-14 px-5 flex items-center justify-between border-b border-white/10">
              <span className="font-display text-base font-bold tracking-wide text-white">
                𝐸𝑁𝑅𝐼𝐶𝐾 ™
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="text-xs font-medium text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg border border-white/10"
              >
                Fechar
              </button>
            </div>
            {renderList()}
          </aside>
        </div>
      )}
    </>
  );
};
