import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Flame, Coins, Volume2, VolumeX, User, LogOut, Sparkles, Heart, BookOpen, Target, Wallet } from 'lucide-react';
import { MascotMoedito } from './MascotMoedito';

export const Navbar: React.FC = () => {
  const { currentView, navigateTo, user, soundEnabled, toggleSound, logout } = useApp();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const initial = user.name ? user.name.charAt(0).toUpperCase() : 'L';

  return (
    <header className="sticky top-0 z-40 bg-[#FAF6ED]/95 backdrop-blur-md border-b border-[#EAE3D2] transition-colors">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Brand Wordmark */}
        <button
          onClick={() => navigateTo('home')}
          className="flex items-center gap-2 text-left group focus:outline-none shrink-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FDE68A] border-2 border-[#8C581F] flex items-center justify-center overflow-hidden shadow-xs group-hover:scale-105 transition-transform">
            <MascotMoedito size="sm" animate={false} className="w-full h-full" />
          </div>
          <span className="text-lg sm:text-xl font-bold tracking-tight text-[#8C581F] group-hover:text-[#704212] transition-colors">
            Moedinha
          </span>
        </button>

        {/* Center: Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-semibold text-[#6E5A44]">
          <button
            onClick={() => navigateTo('home')}
            className={`transition-colors pb-1 relative hover:text-[#2D2721] ${
              currentView === 'home' || currentView === 'quiz' || currentView === 'result'
                ? 'text-[#2D2721] font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#8C581F] after:rounded-full'
                : ''
            }`}
          >
            Home
          </button>
          <button
            onClick={() => navigateTo('orcamento')}
            className={`transition-colors pb-1 relative hover:text-[#2D2721] ${
              currentView === 'orcamento'
                ? 'text-[#2D2721] font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#8C581F] after:rounded-full'
                : ''
            }`}
          >
            Orçamento
          </button>
          <button
            onClick={() => navigateTo('aprender')}
            className={`transition-colors pb-1 relative hover:text-[#2D2721] ${
              currentView === 'aprender'
                ? 'text-[#2D2721] font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#8C581F] after:rounded-full'
                : ''
            }`}
          >
            Aprender
          </button>
          <button
            onClick={() => navigateTo('missoes')}
            className={`transition-colors pb-1 relative hover:text-[#2D2721] ${
              currentView === 'missoes'
                ? 'text-[#2D2721] font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#8C581F] after:rounded-full'
                : ''
            }`}
          >
            Missões & Liga
          </button>
          <button
            onClick={() => navigateTo('historico')}
            className={`transition-colors pb-1 relative hover:text-[#2D2721] ${
              currentView === 'historico'
                ? 'text-[#2D2721] font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#8C581F] after:rounded-full'
                : ''
            }`}
          >
            Histórico
          </button>
          <button
            onClick={() => navigateTo('sobre')}
            className={`transition-colors pb-1 relative hover:text-[#2D2721] ${
              currentView === 'sobre'
                ? 'text-[#2D2721] font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#8C581F] after:rounded-full'
                : ''
            }`}
          >
            Sobre
          </button>
        </nav>

        {/* Right: Gamification Badges & User Profile */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Audio toggle button */}
          <button
            onClick={toggleSound}
            title={soundEnabled ? 'Desativar som' : 'Ativar som'}
            className="inline-flex p-1 sm:p-1.5 text-[#8C581F] hover:bg-[#EFE7D5] rounded-full transition-colors shrink-0"
            aria-label={soundEnabled ? 'Silenciar áudio' : 'Ativar som'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} className="text-slate-400" />}
          </button>

          {/* Hearts counter (Duolingo style) */}
          <button
            onClick={() => navigateTo('missoes')}
            title={`${user.hearts} vidas restantes. Clique para recarregar na lojinha.`}
            className="flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 bg-[#FFF1F2] border border-[#FECDD3] rounded-full shadow-2xs hover:bg-rose-100 transition-colors shrink-0"
          >
            <Heart size={14} className="text-rose-500 fill-rose-500" />
            <span className="text-xs sm:text-sm font-bold text-rose-700 tabular-nums">
              {user.hearts}
            </span>
          </button>

          {/* $MOEDINHAS Counter */}
          <div
            title="Seu saldo de $MOEDINHAS virtuais"
            className="flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 bg-[#FFF9E6] border border-[#E8D4A2] rounded-full shadow-2xs shrink-0"
          >
            <Coins size={14} className="text-[#D97706] fill-[#FBBF24]" />
            <span className="text-xs sm:text-sm font-bold text-[#8C581F] tabular-nums">
              {user.moedinhas}
            </span>
          </div>

          {/* Streak Counter */}
          <div
            title={`${user.streakDays} ${user.streakDays === 1 ? 'dia seguido' : 'dias seguidos'} aprendendo!`}
            className="hidden sm:flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 bg-[#FFF3EE] border border-[#FCD2C0] rounded-full shadow-2xs shrink-0"
          >
            <Flame size={14} className="text-[#EA580C] fill-[#F97316] animate-pulse" />
            <span className="text-xs sm:text-sm font-bold text-[#C2410C] tabular-nums">
              {user.streakDays}
            </span>
          </div>

          {/* User Profile avatar dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-1.5 p-1 rounded-full hover:bg-[#EFE7D5] transition-colors focus:outline-none"
              aria-label="Abrir menu do perfil"
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#A36021] text-white flex items-center justify-center font-bold text-xs sm:text-sm shadow-xs">
                {initial}
              </div>
              <span className="hidden lg:inline text-xs sm:text-sm font-semibold text-[#423425]">
                {user.name}
              </span>
            </button>

            {showProfileMenu && (
              <div
                className="absolute right-0 mt-2 w-48 bg-white border border-[#EAE3D2] rounded-2xl shadow-lg p-2 py-2 text-sm z-50 animate-in fade-in slide-in-from-top-2"
                onClick={() => setShowProfileMenu(false)}
              >
                <div className="px-3 py-2 border-b border-[#F0EAE1]">
                  <p className="font-bold text-[#3B2E1E]">{user.name}</p>
                  <p className="text-xs text-[#8C7A68] truncate">{user.email}</p>
                  <p className="text-xs text-[#8C7A68] mt-0.5">Nível {user.level} · {user.xp} XP</p>
                </div>

                <button
                  onClick={() => navigateTo('orcamento')}
                  className="w-full text-left px-3 py-2 text-[#4A3C2D] hover:bg-[#FAF6ED] rounded-xl flex items-center gap-2 transition-colors mt-1"
                >
                  <Wallet size={15} className="text-[#8C581F]" />
                  Meu Orçamento
                </button>

                <button
                  onClick={() => navigateTo('missoes')}
                  className="w-full text-left px-3 py-2 text-[#4A3C2D] hover:bg-[#FAF6ED] rounded-xl flex items-center gap-2 transition-colors"
                >
                  <Target size={15} className="text-[#B33D26]" />
                  Missões & Liga
                </button>

                <button
                  onClick={() => navigateTo('aprender')}
                  className="w-full text-left px-3 py-2 text-[#4A3C2D] hover:bg-[#FAF6ED] rounded-xl flex items-center gap-2 transition-colors"
                >
                  <BookOpen size={15} className="text-[#235836]" />
                  Conteúdos teóricos
                </button>

                <button
                  onClick={() => navigateTo('historico')}
                  className="w-full text-left px-3 py-2 text-[#4A3C2D] hover:bg-[#FAF6ED] rounded-xl flex items-center gap-2 transition-colors"
                >
                  <Sparkles size={15} className="text-[#8C581F]" />
                  Ver meu progresso
                </button>

                <button
                  onClick={() => navigateTo('auth')}
                  className="w-full text-left px-3 py-2 text-[#4A3C2D] hover:bg-[#FAF6ED] rounded-xl flex items-center gap-2 transition-colors"
                >
                  <User size={15} className="text-[#8C581F]" />
                  Trocar de perfil
                </button>

                <button
                  onClick={logout}
                  className="w-full text-left px-3 py-2 text-rose-700 hover:bg-rose-50 rounded-xl flex items-center gap-2 transition-colors mt-1"
                >
                  <LogOut size={15} />
                  Sair da conta
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Sub-Navigation Bar */}
      <div className="md:hidden flex items-center justify-around border-t border-[#EAE3D2] bg-[#FAF6ED] py-1.5 px-1 text-[11px] font-semibold text-[#6E5A44] overflow-x-auto">
        <button
          onClick={() => navigateTo('home')}
          className={`py-1 px-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
            currentView === 'home' || currentView === 'quiz' || currentView === 'result'
              ? 'text-[#8C581F] font-bold bg-[#EFE7D5]'
              : 'hover:text-[#2D2721]'
          }`}
        >
          Home
        </button>
        <button
          onClick={() => navigateTo('orcamento')}
          className={`py-1 px-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
            currentView === 'orcamento'
              ? 'text-[#8C581F] font-bold bg-[#EFE7D5]'
              : 'hover:text-[#2D2721]'
          }`}
        >
          Orçamento
        </button>
        <button
          onClick={() => navigateTo('aprender')}
          className={`py-1 px-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
            currentView === 'aprender'
              ? 'text-[#8C581F] font-bold bg-[#EFE7D5]'
              : 'hover:text-[#2D2721]'
          }`}
        >
          Aprender
        </button>
        <button
          onClick={() => navigateTo('missoes')}
          className={`py-1 px-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
            currentView === 'missoes'
              ? 'text-[#8C581F] font-bold bg-[#EFE7D5]'
              : 'hover:text-[#2D2721]'
          }`}
        >
          Missões
        </button>
        <button
          onClick={() => navigateTo('historico')}
          className={`py-1 px-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
            currentView === 'historico'
              ? 'text-[#8C581F] font-bold bg-[#EFE7D5]'
              : 'hover:text-[#2D2721]'
          }`}
        >
          Histórico
        </button>
        <button
          onClick={() => navigateTo('sobre')}
          className={`py-1 px-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
            currentView === 'sobre'
              ? 'text-[#8C581F] font-bold bg-[#EFE7D5]'
              : 'hover:text-[#2D2721]'
          }`}
        >
          Sobre
        </button>
      </div>
    </header>
  );
};
