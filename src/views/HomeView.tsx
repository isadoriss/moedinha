import React from 'react';
import { useApp } from '../context/AppContext';
import { QUIZ_CATEGORIES } from '../data/quizzes';
import { MascotMalotinho } from '../components/MascotMalotinho';
import { ArrowRight, Coins, Wallet, Sparkles, ShoppingBag, Mountain, CheckCircle2 } from 'lucide-react';
import { CategoryId } from '../types/quiz';

export const HomeView: React.FC = () => {
  const { user, leaderboard, startQuiz, navigateTo } = useApp();
  const userRank = leaderboard.find((player) => player.isUser)?.rank ?? null;

  const getCategoryIcon = (id: CategoryId) => {
    switch (id) {
      case 'educacao':
        return <Coins className="text-[#B45309]" size={22} />;
      case 'orcamento':
        return <Wallet className="text-[#B45309]" size={22} />;
      case 'poupanca':
        return <Mountain className="text-[#B45309]" size={22} />;
      case 'consumo':
        return <ShoppingBag className="text-[#B45309]" size={22} />;
      default:
        return <Sparkles className="text-[#B45309]" size={22} />;
    }
  };

  const dailyQuiz = QUIZ_CATEGORIES.find((c) => c.id === 'poupanca') || QUIZ_CATEGORIES[0];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 animate-in fade-in duration-300">
      {/* Top Greeting */}
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#2D2721] tracking-tight">
          Oi, {user.name}!
        </h1>
        <p className="mt-1 text-base text-[#6E5A44] font-medium">
          Dinheiro com bom senso. Escolha um quiz e jogue em poucos minutos.
        </p>
      </div>

      {/* Convite para concluir o cadastro inicial */}
      {!user.onboardingCompleted && (
        <div className="bg-[#FFF9EE] border border-[#E8D4A2] rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Sparkles size={20} className="text-[#D97706] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-[#8C581F]">Falta só o seu ponto de partida</p>
              <p className="text-xs text-[#6E5A44] leading-relaxed">
                Informe rendas, gastos e metas iniciais para o Moedinha montar o seu orçamento.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigateTo('onboarding')}
            className="w-full sm:w-auto py-2 px-3.5 bg-[#8C581F] hover:bg-[#704212] text-white font-bold text-xs rounded-xl shadow-xs transition-all shrink-0 cursor-pointer"
          >
            Completar cadastro
          </button>
        </div>
      )}

      {/* Stats and Daily Quiz Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {/* Card 1: Quiz do Dia */}
        <div className="md:col-span-1 bg-[#E8F3EB] border border-[#CDE5D3] rounded-3xl p-5 flex flex-col justify-between shadow-xs transition-transform hover:shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 shrink-0 bg-white/70 rounded-2xl flex items-center justify-center p-1 border border-[#BEDEC6] shadow-2xs">
              <MascotMalotinho size="sm" animate={false} className="w-full h-full" />
            </div>
            <div>
              <span className="text-[11px] font-bold tracking-wider text-[#2D6640] uppercase">
                QUIZ DO DIA
              </span>
              <h2 className="text-lg font-bold text-[#144222] leading-snug mt-0.5">
                {dailyQuiz.title}
              </h2>
              <p className="text-xs text-[#3E704F] mt-1">
                {dailyQuiz.questionCount} perguntas · cerca de {dailyQuiz.approxMinutes} min
              </p>
            </div>
          </div>

          <div className="mt-4 pt-2">
            <button
              onClick={() => startQuiz(dailyQuiz.id)}
              className="w-full bg-[#235836] hover:bg-[#1A4529] active:scale-[0.98] text-white text-sm font-bold py-2.5 px-4 rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Começar agora
            </button>
          </div>
        </div>

        {/* Card 2: Última Nota */}
        <div className="bg-white border border-[#EAE3D2] rounded-3xl p-5 flex flex-col justify-between shadow-xs">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-[#8C7A68] uppercase">
              ÚLTIMA NOTA
            </span>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-[#2D2721] tabular-nums">
                {user.lastScore ? `${user.lastScore.score}/${user.lastScore.total}` : '—'}
              </span>
            </div>
          </div>
          <p className="text-xs text-[#8C7A68] mt-2 font-medium truncate">
            {user.lastScore ? user.lastScore.categoryTitle : 'Faça seu primeiro quiz'}
          </p>
        </div>

        {/* Card 3: Dias Seguidos */}
        <div className="bg-white border border-[#EAE3D2] rounded-3xl p-5 flex flex-col justify-between shadow-xs">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-[#8C7A68] uppercase">
              DIAS SEGUIDOS
            </span>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-4xl font-extrabold text-[#B33D26] tabular-nums">
                {user.streakDays}
              </span>
              <span className="text-xl font-bold text-[#2D2721]">
                {user.streakDays === 1 ? 'dia' : 'dias'}
              </span>
            </div>
          </div>
          <p className="text-xs text-[#8C7A68] mt-2 font-medium">
            Jogue hoje para manter a sequência.
          </p>
        </div>
      </div>

      {/* Duolingo Gamification, Budget & Theory Quick Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {/* Banner 1: Meu Orçamento */}
        <div
          onClick={() => navigateTo('orcamento')}
          className="group bg-[#FFFDF9] border border-[#EAE3D2] hover:border-[#8C581F] hover:shadow-xs rounded-2xl p-4 flex flex-col justify-between cursor-pointer transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FAF3D8] text-[#8C581F] flex items-center justify-center font-bold shrink-0 group-hover:scale-105 transition-transform">
              💰
            </div>
            <div>
              <p className="font-bold text-sm text-[#2D2721] group-hover:text-[#8C581F] transition-colors">
                Meu Orçamento
              </p>
              <p className="text-xs text-[#6E5A44]">
                Ganhos, gastos e metas em gráficos
              </p>
            </div>
          </div>
          <div className="pt-2 text-right">
            <span className="text-xs font-bold text-[#8C581F] group-hover:translate-x-1 transition-transform inline-flex items-center gap-0.5">
              Cuidar do orçamento →
            </span>
          </div>
        </div>

        {/* Banner 2: Conteúdos teóricos */}
        <div
          onClick={() => navigateTo('aprender')}
          className="group bg-[#FFFDF9] border border-[#EAE3D2] hover:border-[#235836] hover:shadow-xs rounded-2xl p-4 flex flex-col justify-between cursor-pointer transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8F3EB] text-[#235836] flex items-center justify-center font-bold shrink-0 group-hover:scale-105 transition-transform">
              📖
            </div>
            <div>
              <p className="font-bold text-sm text-[#2D2721] group-hover:text-[#235836] transition-colors">
                Conteúdos teóricos
              </p>
              <p className="text-xs text-[#6E5A44]">
                Regra 50-30-20, juros compostos e consumo
              </p>
            </div>
          </div>
          <div className="pt-2 text-right">
            <span className="text-xs font-bold text-[#235836] group-hover:translate-x-1 transition-transform inline-flex items-center gap-0.5">
              Ver aulas →
            </span>
          </div>
        </div>

        {/* Banner 3: Missões & Liga */}
        <div
          onClick={() => navigateTo('missoes')}
          className="group bg-[#FFFDF9] border border-[#EAE3D2] hover:border-[#D97706] hover:shadow-xs rounded-2xl p-4 flex flex-col justify-between cursor-pointer transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF9EE] text-[#D97706] flex items-center justify-center font-bold shrink-0 group-hover:scale-105 transition-transform">
              🎯
            </div>
            <div>
              <p className="font-bold text-sm text-[#2D2721] group-hover:text-[#D97706] transition-colors">
                Missões & Liga
              </p>
              <p className="text-xs text-[#6E5A44]">
                {userRank ? `${userRank}ª na Liga Ouro · Resgate prêmios` : 'Ranking, missões e prêmios'}
              </p>
            </div>
          </div>
          <div className="pt-2 text-right">
            <span className="text-xs font-bold text-[#D97706] group-hover:translate-x-1 transition-transform inline-flex items-center gap-0.5">
              Abrir liga →
            </span>
          </div>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-[#2D2721]">
          Escolha uma categoria
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {QUIZ_CATEGORIES.map((category) => (
            <div
              key={category.id}
              onClick={() => startQuiz(category.id)}
              className="group bg-white border border-[#EAE3D2] hover:border-[#D8C7AA] hover:shadow-md rounded-3xl p-5 transition-all duration-200 cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-2xl bg-[#FFF8EB] border border-[#F0DFBE] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  {getCategoryIcon(category.id)}
                </div>

                <h3 className="text-lg font-bold text-[#2D2721] group-hover:text-[#8C581F] transition-colors">
                  {category.title}
                </h3>
                <p className="text-sm text-[#6E5A44] mt-1 line-clamp-2">
                  {category.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-[#F5EFE4] flex items-center justify-between text-xs font-semibold text-[#8C7A68]">
                <span>{category.questionCount} perguntas</span>
                <span className="text-[#8C581F] group-hover:translate-x-1 transition-transform inline-flex items-center gap-1 font-bold">
                  Jogar →
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
