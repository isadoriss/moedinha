/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { MascotMoedito } from './components/MascotMoedito';
import { AlertTriangle, X } from 'lucide-react';
import { HomeView } from './views/HomeView';
import { AuthView } from './views/AuthView';
import { QuizView } from './views/QuizView';
import { ResultView } from './views/ResultView';
import { HistoryView } from './views/HistoryView';
import { AboutView } from './views/AboutView';
import { TheoryView } from './views/TheoryView';
import { GamificationView } from './views/GamificationView';
import { BudgetView } from './views/BudgetView';
import { OnboardingView } from './views/OnboardingView';

const BootSplash: React.FC = () => (
  <div className="min-h-dvh w-full flex flex-col items-center justify-center gap-6 px-6 py-10 bg-[#FAF6ED] text-center">
    {/* Mascote em um item próprio do flex: nunca sobrepõe a barra de progresso */}
    <div className="w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
      <MascotMoedito size="lg" animate={false} className="w-full h-full" />
    </div>

    <div className="w-full max-w-[16rem] space-y-3">
      <p className="text-sm font-bold text-[#8C581F]">Carregando o Moedinha…</p>
      <div className="h-2 w-full bg-[#EAE3D2] rounded-full overflow-hidden">
        <div className="h-full w-1/2 bg-[#8C581F] rounded-full animate-pulse" />
      </div>
    </div>
  </div>
);

const SyncErrorToast: React.FC = () => {
  const { syncError, clearSyncError } = useApp();

  if (!syncError) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-w-sm">
      <div className="flex items-start gap-2.5 rounded-2xl border border-[#F5C2C2] bg-[#FDF2F2] px-4 py-3 text-xs font-semibold text-[#991B1B] shadow-lg">
        <AlertTriangle size={16} className="mt-0.5 shrink-0" />
        <p className="flex-1 leading-snug">{syncError}</p>
        <button
          onClick={clearSyncError}
          aria-label="Fechar aviso"
          className="shrink-0 rounded-full p-0.5 hover:bg-white/60 transition-colors"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
};

const MainContent: React.FC = () => {
  const { currentView, navigateTo, user, isBootstrapping } = useApp();

  if (isBootstrapping) return <BootSplash />;

  const isAuthView = currentView === 'auth';
  const isFullscreenView = isAuthView || currentView === 'quiz';

  return (
    <div className="min-h-dvh flex flex-col bg-[#FAF6ED] text-[#2D2721] selection:bg-[#FDE68A] selection:text-[#8C581F] overflow-x-hidden">
      {user.isLoggedIn && <Navbar />}

      <main
        className={
          isFullscreenView
            ? 'flex-1 min-h-0 flex flex-col'
            : 'flex-1 w-full pb-10 sm:pb-12'
        }
      >
        {currentView === 'auth' && <AuthView />}
        {currentView === 'onboarding' && <OnboardingView />}
        {currentView === 'home' && <HomeView />}
        {currentView === 'orcamento' && <BudgetView />}
        {currentView === 'aprender' && <TheoryView />}
        {currentView === 'missoes' && <GamificationView />}
        {currentView === 'quiz' && <QuizView />}
        {currentView === 'result' && <ResultView />}
        {currentView === 'historico' && <HistoryView />}
        {currentView === 'sobre' && <AboutView />}
      </main>

      {/* Footer renderizado apenas nas telas de conteúdo, para o quiz/apresentação ficarem sem rolagem */}
      {!isFullscreenView && (
        <footer className="border-t border-[#EAE3D2] bg-[#FAF6ED] py-5 px-4 text-center text-xs text-[#8C7A68] shrink-0">
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <p>© {new Date().getFullYear()} Moedinha · Educação financeira lúdica para crianças e jovens.</p>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-medium">
              <button
                onClick={() => navigateTo('orcamento')}
                className="hover:text-[#2D2721] transition-colors cursor-pointer"
              >
                Orçamento
              </button>
              <span aria-hidden>·</span>
              <button
                onClick={() => navigateTo('aprender')}
                className="hover:text-[#2D2721] transition-colors cursor-pointer"
              >
                Teoria
              </button>
              <span aria-hidden>·</span>
              <button
                onClick={() => navigateTo('missoes')}
                className="hover:text-[#2D2721] transition-colors cursor-pointer"
              >
                Missões & Liga
              </button>
              <span aria-hidden>·</span>
              <button
                onClick={() => navigateTo('sobre')}
                className="hover:text-[#2D2721] transition-colors cursor-pointer"
              >
                Sobre
              </button>
            </div>
          </div>
        </footer>
      )}

      <SyncErrorToast />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
