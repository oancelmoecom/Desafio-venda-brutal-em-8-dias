import React, { Component, useEffect, useState } from 'react';
import { ArrowLeft, LogOut, Menu } from 'lucide-react';
import type { CurriculumPayload } from './data/curriculumTypes';
import type { ExecutionDayRow, SectionId } from './domain/progression';
import {
  calculateProgressSummary,
  isSectionId,
  isSectionUnlocked,
  toggleTaskInList,
} from './domain/progression';
import {
  bootstrapMemberSession,
  fetchCurrentMemberSession,
  logoutMember,
  saveMemberProgress,
  type MemberSessionData,
} from './services/api';
import { AdminPage } from './components/AdminPage';
import { AccessLandingPage } from './components/AccessLandingPage';
import { LoginScreen } from './components/LoginScreen';
import { SidebarNav } from './components/SidebarNav';
import { HomeSection } from './components/HomeSection';
import { RulesSection } from './components/RulesSection';
import { DayMissionView } from './components/DayMissionView';
import {
  BonusSection,
  PromptsSection,
  ScriptsSection,
  TrafficSection,
} from './components/ArsenalSections';
import { LibrarySection } from './components/LibrarySection';
import { NextStepSection } from './components/NextStepSection';

type ParsedHashRoute =
  | { kind: 'landing' }
  | { kind: 'landing-explicit' }
  | { kind: 'login' }
  | { kind: 'member'; section: SectionId };

function parseHashRoute(): ParsedHashRoute {
  const raw = window.location.hash.replace(/^#/, '');
  if (raw === 'entrar') return { kind: 'login' };
  if (raw === 'inicio-acesso') return { kind: 'landing-explicit' };
  if (isSectionId(raw)) return { kind: 'member', section: raw };
  return { kind: 'landing' };
}

class AppErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Erro inesperado.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#05070B] text-white flex items-center justify-center px-4">
          <div className="max-w-md w-full rounded-2xl border border-red-500/35 bg-[#0A0F1A] p-6 space-y-4 text-center">
            <h1 className="font-display text-xl font-bold text-white">Erro de sessão</h1>
            <p className="text-sm text-slate-300">
              Ocorreu uma falha ao validar sua sessão. Recarregue a página para tentar novamente.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-electric rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function MembersApp() {
  const isAdminRoute = /^\/enrick\/?$/i.test(window.location.pathname);

  const [authReady, setAuthReady] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [member, setMember] = useState<MemberSessionData | null>(null);
  const [curriculum, setCurriculum] = useState<CurriculumPayload | null>(null);
  const [showAuthScreen, setShowAuthScreen] = useState(() => parseHashRoute().kind === 'login');
  const [viewingLandingAsMember, setViewingLandingAsMember] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId>('inicio');
  const [sectionHistory, setSectionHistory] = useState<SectionId[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    if (isAdminRoute) {
      setAuthReady(true);
      return;
    }

    let cancelled = false;
    bootstrapMemberSession()
      .then((session) => {
        if (cancelled) return;
        const hashRoute = parseHashRoute();

        if (session.authenticated) {
          setToken(session.token);
          setMember(session.member);
          setCurriculum(session.curriculum);
          setLoginError(null);
          setShowAuthScreen(false);

          const savedSection =
            session.member.lastSection &&
            isSectionUnlocked(session.member.lastSection, session.member.completedTasks)
              ? session.member.lastSection
              : 'inicio';

          const targetSection =
            hashRoute.kind === 'member' &&
            isSectionUnlocked(hashRoute.section, session.member.completedTasks)
              ? hashRoute.section
              : savedSection;

          setActiveSection(targetSection);
          setSectionHistory(targetSection !== 'inicio' ? ['inicio'] : []);

          if (hashRoute.kind === 'landing-explicit') {
            setViewingLandingAsMember(true);
          } else {
            setViewingLandingAsMember(false);
            window.history.replaceState({ view: 'member', section: targetSection }, '', `#${targetSection}`);
          }
        } else {
          if (session.revoked) {
            setLoginError(session.error || 'Acesso revogado pelo administrador.');
            setShowAuthScreen(true);
          } else {
            setShowAuthScreen(hashRoute.kind === 'login');
          }
          setToken(null);
          setMember(null);
          setCurriculum(null);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setToken(null);
        setMember(null);
        setCurriculum(null);
      })
      .finally(() => {
        if (!cancelled) {
          setAuthReady(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isAdminRoute]);

  // Sync browser Back / Forward buttons cleanly across Landing, Login, and Member sections
  useEffect(() => {
    if (isAdminRoute) return;

    const handlePopState = () => {
      const route = parseHashRoute();
      if (!member) {
        setShowAuthScreen(route.kind === 'login');
        return;
      }

      if (route.kind === 'landing' || route.kind === 'landing-explicit') {
        setViewingLandingAsMember(true);
        return;
      }

      if (route.kind === 'login') {
        setViewingLandingAsMember(false);
        window.history.replaceState({ view: 'member', section: activeSection }, '', `#${activeSection}`);
        return;
      }

      setViewingLandingAsMember(false);
      if (isSectionUnlocked(route.section, member.completedTasks)) {
        setActiveSection(route.section);
      } else {
        setActiveSection('inicio');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isAdminRoute, member, activeSection]);

  // Re-validate server-side authorization when returning to tab so blocked/deleted users are logged out immediately
  useEffect(() => {
    if (isAdminRoute || !member) return;
    let lastChecked = Date.now();

    const checkSession = async () => {
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      if (Date.now() - lastChecked < 10_000) return;
      lastChecked = Date.now();
      try {
        await fetchCurrentMemberSession(token);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Acesso revogado pelo administrador.';
        setLoginError(msg);
        setShowAuthScreen(true);
        setViewingLandingAsMember(false);
        setToken(null);
        setMember(null);
        setCurriculum(null);
      }
    };

    window.addEventListener('focus', checkSession);
    document.addEventListener('visibilitychange', checkSession);
    return () => {
      window.removeEventListener('focus', checkSession);
      document.removeEventListener('visibilitychange', checkSession);
    };
  }, [isAdminRoute, token, member]);

  if (isAdminRoute) {
    return <AdminPage />;
  }

  const handleLogout = async () => {
    await logoutMember(token);
    setToken(null);
    setMember(null);
    setCurriculum(null);
    setShowAuthScreen(false);
    setViewingLandingAsMember(false);
    setActiveSection('inicio');
    setSectionHistory([]);
    setSyncError(null);
    window.history.replaceState({ view: 'landing' }, '', '#inicio-acesso');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#05070B] text-white flex items-center justify-center px-4">
        <p className="text-sm text-slate-400">Verificando acesso autorizado...</p>
      </div>
    );
  }

  if (!member || !curriculum) {
    if (!showAuthScreen && !loginError) {
      return (
        <AccessLandingPage
          onEnterAuth={() => {
            setShowAuthScreen(true);
            window.history.pushState({ view: 'login' }, '', '#entrar');
          }}
        />
      );
    }

    return (
      <LoginScreen
        initialError={loginError}
        onBack={() => {
          setLoginError(null);
          setShowAuthScreen(false);
          window.history.pushState({ view: 'landing' }, '', '#inicio-acesso');
        }}
        onSuccess={(res) => {
          setLoginError(null);
          setShowAuthScreen(false);
          setViewingLandingAsMember(false);
          setToken(res.token);
          setMember(res.member);
          setCurriculum(res.curriculum);

          const resumeSection =
            res.member.lastSection &&
            isSectionUnlocked(res.member.lastSection, res.member.completedTasks)
              ? res.member.lastSection
              : 'inicio';

          setActiveSection(resumeSection);
          setSectionHistory(resumeSection !== 'inicio' ? ['inicio'] : []);
          window.history.replaceState({ view: 'member', section: resumeSection }, '', `#${resumeSection}`);
        }}
      />
    );
  }

  if (viewingLandingAsMember) {
    return (
      <AccessLandingPage
        hasActiveSession
        onResumeMemberArea={() => {
          setViewingLandingAsMember(false);
          window.history.pushState({ view: 'member', section: activeSection }, '', `#${activeSection}`);
        }}
        onEnterAuth={() => {
          setViewingLandingAsMember(false);
          window.history.pushState({ view: 'member', section: activeSection }, '', `#${activeSection}`);
        }}
      />
    );
  }

  const summary = calculateProgressSummary(member.completedTasks);

  const persistProgress = async (
    patch: {
      completedTasks?: string[];
      notes?: Record<string, string>;
      executionLog?: ExecutionDayRow[];
      lastSection?: SectionId;
    },
    silent = false,
  ) => {
    if (!silent) {
      setSaving(true);
      setSyncError(null);
    }
    try {
      const updated = await saveMemberProgress(token, patch);
      setMember((prev) =>
        prev
          ? {
              ...prev,
              completedTasks: updated.completedTasks,
              notes: updated.notes,
              executionLog: updated.executionLog,
              lastSection: updated.lastSection ?? prev.lastSection,
            }
          : prev,
      );
    } catch (err) {
      if (!silent) {
        const msg = err instanceof Error ? err.message : 'Erro ao salvar progresso.';
        setSyncError(msg);
        if (
          msg.toLowerCase().includes('revogado') ||
          msg.toLowerCase().includes('não autorizado') ||
          msg.toLowerCase().includes('inválida') ||
          msg.toLowerCase().includes('expirada')
        ) {
          void handleLogout();
        }
      }
    } finally {
      if (!silent) {
        setSaving(false);
      }
    }
  };

  const handleToggleTask = (taskId: string) => {
    const nextTasks = toggleTaskInList(member.completedTasks, taskId);
    setMember((prev) => (prev ? { ...prev, completedTasks: nextTasks } : prev));
    void persistProgress({ completedTasks: nextTasks });
  };

  const handleSaveNote = (dayNumber: number, noteText: string) => {
    const nextNotes = { ...member.notes, [`day-${dayNumber}`]: noteText };
    setMember((prev) => (prev ? { ...prev, notes: nextNotes } : prev));
    void persistProgress({ notes: nextNotes });
  };

  const handleSaveExecutionLog = (nextLog: ExecutionDayRow[]) => {
    setMember((prev) => (prev ? { ...prev, executionLog: nextLog } : prev));
    void persistProgress({ executionLog: nextLog });
  };

  const handleNavigate = (section: SectionId) => {
    if (section !== activeSection) {
      setSectionHistory((prev) =>
        prev[prev.length - 1] === activeSection ? prev : [...prev.slice(-19), activeSection],
      );
      window.history.pushState({ view: 'member', section }, '', `#${section}`);
    }
    setActiveSection(section);
    setViewingLandingAsMember(false);
    if (isSectionUnlocked(section, member.completedTasks)) {
      void persistProgress({ lastSection: section }, true);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoBack = () => {
    if (sectionHistory.length > 0) {
      const previous = sectionHistory[sectionHistory.length - 1];
      setSectionHistory((prev) => prev.slice(0, -1));
      setActiveSection(previous);
      window.history.pushState({ view: 'member', section: previous }, '', `#${previous}`);
      if (isSectionUnlocked(previous, member.completedTasks)) {
        void persistProgress({ lastSection: previous }, true);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (activeSection !== 'inicio') {
      setActiveSection('inicio');
      window.history.pushState({ view: 'member', section: 'inicio' }, '', '#inicio');
      void persistProgress({ lastSection: 'inicio' }, true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setViewingLandingAsMember(true);
    window.history.pushState({ view: 'landing' }, '', '#inicio-acesso');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderContent = () => {
    if (activeSection === 'inicio') {
      return (
        <HomeSection
          curriculum={curriculum}
          completedTasks={member.completedTasks}
          onNavigate={handleNavigate}
        />
      );
    }
    if (activeSection === 'regras') {
      return <RulesSection curriculum={curriculum} onNavigate={handleNavigate} />;
    }
    if (activeSection.startsWith('dia-')) {
      const dayNumber = Number(activeSection.replace('dia-', ''));
      const dayData = curriculum.days.find((d) => d.day === dayNumber);
      if (dayData) {
        return (
          <DayMissionView
            dayData={dayData}
            completedTasks={member.completedTasks}
            savedNote={member.notes[`day-${dayNumber}`] || ''}
            saving={saving}
            onToggleTask={handleToggleTask}
            onSaveNote={handleSaveNote}
            onNavigate={handleNavigate}
          />
        );
      }
    }
    if (activeSection === 'prompts') {
      return <PromptsSection items={curriculum.prompts} />;
    }
    if (activeSection === 'scripts') {
      return <ScriptsSection items={curriculum.scripts} />;
    }
    if (activeSection === 'trafego') {
      return <TrafficSection traffic={curriculum.traffic} />;
    }
    if (activeSection === 'bonus') {
      return (
        <BonusSection
          bonus={curriculum.bonus}
          executionLog={member.executionLog}
          onSaveLog={handleSaveExecutionLog}
          saving={saving}
        />
      );
    }
    if (activeSection === 'biblioteca') {
      return <LibrarySection token={token} />;
    }
    return (
      <NextStepSection
        nextStep={curriculum.nextStep}
        completedTasks={member.completedTasks}
        onNavigate={handleNavigate}
      />
    );
  };

  return (
    <div className="min-h-screen bg-[#05070B] text-white">
      <SidebarNav
        activeSection={activeSection}
        completedTasks={member.completedTasks}
        onSelect={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-80 flex flex-col min-h-screen">
        {/* Compact Top Bar with explicit Voltar control */}
        <header className="sticky top-0 z-20 h-14 bg-[#05070B]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu de navegação"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleGoBack}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:border-[#3B82F6]/60 transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar</span>
            </button>
            <span className="font-display text-sm font-bold text-white truncate">
              VENDA BRUTAL EM 8 DIAS
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-400">
              {member.email} ·{' '}
              <span className="font-mono text-[#60A5FA]">{summary.completedDaysCount}/8</span> dias
            </span>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:border-white/30 transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-8 sm:py-10">
          {syncError && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-500/35 bg-red-950/30 px-4 py-3 text-sm text-red-200 max-w-4xl mx-auto text-center"
            >
              {syncError}
            </div>
          )}
          {renderContent()}
        </main>

        <footer className="border-t border-white/10 px-4 sm:px-8 py-4 text-xs text-slate-500 flex flex-wrap items-center justify-center text-center gap-x-6 gap-y-2">
          <span>𝐸𝑁𝑅𝐼𝐶𝐾 ™ · VENDA BRUTAL EM 8 DIAS</span>
          <span>CHEGA DE TEORIA. É HORA DE VENDER.</span>
        </footer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <MembersApp />
    </AppErrorBoundary>
  );
}
