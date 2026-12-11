import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { ShopItem } from '../types/quiz';
import { MascotMoedito } from '../components/MascotMoedito';
import {
  Trophy,
  Target,
  Medal,
  ShoppingBag,
  Heart,
  Flame,
  Coins,
  CheckCircle2,
  Sparkles,
  ArrowUpRight,
  Shield,
  Zap,
  Lightbulb,
} from 'lucide-react';

const LEVEL_TITLES = [
  'Explorador de Moedinhas',
  'Aprendiz Consciente',
  'Poupador Mirim',
  'Guardião do Cofre',
  'Mestre das Moedinhas',
];

const TIER_LABELS: Record<string, string> = {
  bronze: 'Bronze',
  prata: 'Prata',
  ouro: 'Ouro',
  diamante: 'Diamante',
};

// Preço fixo para encher todos os corações de uma vez.
const HEARTS_REFILL_COST = 35;

// Escolhe um emoji simples para representar cada produto da lojinha.
const itemEmoji = (icon: string): string => {
  if (icon === 'heart') return '❤️';
  if (icon === 'lightbulb') return '💡';
  return '🎁';
};

export const GamificationView: React.FC = () => {
  const {
    user,
    quests,
    achievements,
    shopItems,
    shopTransactions,
    leaderboard,
    claimQuest,
    claimAchievement,
    buyShopItem,
    refillHearts,
    navigateTo,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'missoes' | 'ranking' | 'conquistas' | 'loja'>('missoes');
  const [purchaseMessage, setPurchaseMessage] = useState<{ text: string; success: boolean } | null>(
    null
  );
  const [isBusy, setIsBusy] = useState(false);
  // Produto escolhido que está esperando a confirmação da compra.
  const [pendingItem, setPendingItem] = useState<ShopItem | null>(null);

  const userRank = leaderboard.find((player) => player.isUser)?.rank ?? null;
  const levelTitle = LEVEL_TITLES[Math.max(0, Math.min(LEVEL_TITLES.length - 1, user.level - 1))];
  const xpToNextLevel = Math.max(0, user.level * 150 - user.xp);
  // Quantidade de dicas que o usuário tem guardadas para usar no quiz.
  const hintCount = shopItems.find((item) => item.type === 'hint')?.ownedCount ?? 0;

  const notify = (text: string, success: boolean) => {
    setPurchaseMessage({ text, success });
    setTimeout(() => setPurchaseMessage(null), 3500);
  };

  // Confirma a compra do produto escolhido e avisa o usuário do resultado.
  const confirmPurchase = async () => {
    if (!pendingItem || isBusy) return;

    const item = pendingItem;
    setIsBusy(true);
    const res = await buyShopItem(item.id);
    setIsBusy(false);
    setPendingItem(null);
    notify(res.message, res.success);
  };

  // Pede ao servidor para encher todos os corações.
  const handleRefill = async () => {
    if (isBusy) return;
    setIsBusy(true);
    const res = await refillHearts();
    setIsBusy(false);
    notify(res.message, res.success);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-in fade-in duration-300">
      {/* Header and Level / XP Banner */}
      <div className="bg-white border border-[#EAE3D2] rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="w-16 h-16 shrink-0 rounded-2xl bg-[#FFF9EE] border-2 border-[#D97706] flex items-center justify-center p-1 shadow-xs">
            <MascotMoedito size="sm" animate={false} className="w-full h-full" />
          </div>
          <div>
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#FAF3D8] text-[#8C581F] border border-[#E8D4A2]">
                Nível {user.level} · {levelTitle}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#2D2721] mt-0.5">
              Liga & Conquistas
            </h1>
            <p className="text-xs text-[#8C7A68]">
              {user.xp} XP acumulados · faltam {xpToNextLevel} XP para o nível {user.level + 1}
            </p>
          </div>
        </div>

        {/* Quick Gamification Vitals */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FFF3EE] border border-[#FCD2C0] rounded-xl text-xs font-bold text-[#C2410C]">
            <Heart size={16} className="text-rose-500 fill-rose-500" />
            <span>
              {user.hearts}/{user.maxHearts} vidas
            </span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FFF9E6] border border-[#E8D4A2] rounded-xl text-xs font-bold text-[#8C581F]">
            <Coins size={16} className="text-[#D97706] fill-[#FBBF24]" />
            <span>{user.moedinhas}</span>
          </div>
        </div>
      </div>

      {/* Segmented Control Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 items-center p-1 bg-[#EAE3D2]/60 rounded-2xl gap-1">
        <button
          onClick={() => setActiveTab('missoes')}
          className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'missoes'
              ? 'bg-white text-[#2D2721] shadow-xs'
              : 'text-[#6E5A44] hover:text-[#2D2721]'
          }`}
        >
          <Target size={16} className={activeTab === 'missoes' ? 'text-[#B33D26]' : ''} />
          <span>Missões</span>
        </button>

        <button
          onClick={() => setActiveTab('ranking')}
          className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'ranking'
              ? 'bg-white text-[#2D2721] shadow-xs'
              : 'text-[#6E5A44] hover:text-[#2D2721]'
          }`}
        >
          <Trophy size={16} className={activeTab === 'ranking' ? 'text-[#D97706]' : ''} />
          <span>Liga Ouro</span>
        </button>

        <button
          onClick={() => setActiveTab('conquistas')}
          className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'conquistas'
              ? 'bg-white text-[#2D2721] shadow-xs'
              : 'text-[#6E5A44] hover:text-[#2D2721]'
          }`}
        >
          <Medal size={16} className={activeTab === 'conquistas' ? 'text-[#235836]' : ''} />
          <span>Conquistas</span>
        </button>

        <button
          onClick={() => setActiveTab('loja')}
          className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'loja'
              ? 'bg-white text-[#2D2721] shadow-xs'
              : 'text-[#6E5A44] hover:text-[#2D2721]'
          }`}
        >
          <ShoppingBag size={16} className={activeTab === 'loja' ? 'text-[#8C581F]' : ''} />
          <span>Lojinha</span>
        </button>
      </div>

      {/* Notification Toast */}
      {purchaseMessage && (
        <div
          className={`p-3 rounded-2xl text-xs font-bold text-center border animate-in fade-in ${
            purchaseMessage.success
              ? 'bg-[#E8F3EB] border-[#BEDEC6] text-[#144222]'
              : 'bg-[#FDF2F2] border-[#F5C2C2] text-[#991B1B]'
          }`}
        >
          {purchaseMessage.text}
        </div>
      )}

      {/* Tab 1: Missões Diárias */}
      {activeTab === 'missoes' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold text-[#8C7A68]">
            <span>Missões de hoje</span>
            <span>Conclua e resgate recompensas</span>
          </div>

          <div className="space-y-3">
            {quests.map((quest) => {
              const isCompleted = quest.progress >= quest.total;
              return (
                <div
                  key={quest.id}
                  className="bg-white border border-[#EAE3D2] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <h3 className="font-bold text-sm sm:text-base text-[#2D2721]">
                      {quest.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-[#8C581F] bg-[#FAF3D8] px-2 py-0.5 rounded-full inline-flex items-center gap-1 whitespace-nowrap">
                        <Coins size={11} className="text-[#D97706]" /> +
                        {quest.rewardMoedinhas} $MOEDINHAS
                      </span>
                      <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full inline-flex items-center gap-1 whitespace-nowrap">
                        <Zap size={11} /> +{quest.rewardXp} XP
                      </span>
                    </div>

                    <p className="text-xs text-[#6E5A44]">{quest.description}</p>

                    {/* Quest Progress bar */}
                    <div className="flex items-center gap-2 pt-1 max-w-xs">
                      <div className="flex-1 bg-[#EAE3D2] h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-[#B33D26] h-full rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(100, (quest.progress / quest.total) * 100)}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-[#8C7A68] tabular-nums">
                        {quest.progress}/{quest.total}
                      </span>
                    </div>
                  </div>

                  <div>
                    {quest.claimed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#235836] bg-[#E8F3EB] px-3 py-1.5 rounded-xl">
                        <CheckCircle2 size={14} /> Resgatado
                      </span>
                    ) : isCompleted ? (
                      <button
                        onClick={() => claimQuest(quest.id)}
                        className="py-2 px-4 bg-[#235836] hover:bg-[#1A4529] active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles size={14} />
                        Resgatar
                      </button>
                    ) : (
                      <span className="text-xs text-[#8C7A68] font-medium">Em andamento</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Ranking Semanal */}
      {activeTab === 'ranking' && (
        <div className="bg-white border border-[#EAE3D2] rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F5EFE4] pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
                Liga Ouro · Ranking geral
              </span>
              <p className="text-xs text-[#8C7A68]">
                Quem mais acumula $MOEDINHAS aparece no topo da liga.
              </p>
            </div>
            {userRank && (
              <span className="text-xs font-bold text-[#8C581F] bg-[#FAF3D8] px-2.5 py-1 rounded-full">
                Sua posição: {userRank}º
              </span>
            )}
          </div>

          <div className="space-y-2">
            {leaderboard.map((player) => (
              <div
                key={player.rank}
                className={`p-3 sm:p-3.5 rounded-2xl flex items-center justify-between transition-all ${
                  player.isUser
                    ? 'bg-[#FFF9EE] border-2 border-[#D97706] shadow-2xs font-bold'
                    : 'hover:bg-[#FAF6ED] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-6 text-center font-black text-sm tabular-nums ${
                      player.rank === 1
                        ? 'text-[#EAB308]'
                        : player.rank === 2
                        ? 'text-slate-400'
                        : player.rank === 3
                        ? 'text-amber-700'
                        : 'text-[#8C7A68]'
                    }`}
                  >
                    {player.rank}
                  </span>

                  <div
                    className={`w-8 h-8 rounded-full ${player.avatarBg} text-white flex items-center justify-center font-bold text-xs shadow-xs`}
                  >
                    {player.name.charAt(0)}
                  </div>

                  <div>
                    <p className="text-sm font-bold text-[#2D2721]">{player.name}</p>
                    <p className="text-[11px] text-[#8C7A68] flex items-center gap-1">
                      <Flame size={12} className="text-[#EA580C]" /> {player.streak}{' '}
                      {player.streak === 1 ? 'dia seguido' : 'dias seguidos'}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-sm font-extrabold text-[#8C581F] tabular-nums">
                    {player.isUser ? user.moedinhas : player.moedinhas}
                  </p>
                  <p className="text-[10px] text-[#8C7A68] uppercase font-bold">$MOEDINHAS</p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-[#E8F3EB] rounded-2xl border border-[#CDE5D3] text-xs text-[#144222] flex items-center gap-2">
            <Trophy size={16} className="text-[#235836] shrink-0" />
            <span>
              {userRank ? (
                <>
                  Você está na <strong>{userRank}ª posição</strong> da liga. Complete mais um quiz
                  para ganhar $MOEDINHAS e subir no ranking!
                </>
              ) : (
                'Complete um quiz para entrar no ranking da liga.'
              )}
            </span>
          </div>
        </div>
      )}

      {/* Tab 3: Conquistas */}
      {activeTab === 'conquistas' && (
        <div className="space-y-3">
          {achievements.map((ach) => {
            const isCompleted = ach.progress >= ach.maxProgress;
            return (
              <div
                key={ach.id}
                className="bg-white border border-[#EAE3D2] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex items-start gap-3.5 flex-1">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                      ach.unlocked ? 'bg-[#FAF3D8] text-[#8C581F]' : 'bg-[#EAE3D2]/50 text-slate-400'
                    }`}
                  >
                    <Medal size={22} />
                  </div>

                  <div className="space-y-1 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="font-bold text-sm sm:text-base text-[#2D2721]">{ach.title}</h3>
                      <span className="text-[10px] font-extrabold tracking-wide px-2 py-0.5 rounded-full bg-[#FAF6ED] text-[#8C7A68] border border-[#EAE3D2] whitespace-nowrap">
                        {TIER_LABELS[ach.tier] ?? ach.tier}
                      </span>
                    </div>

                    <p className="text-xs text-[#6E5A44]">{ach.description}</p>

                    <div className="flex items-center gap-2 pt-1 max-w-xs">
                      <div className="flex-1 bg-[#EAE3D2] h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-[#235836] h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.min(100, (ach.progress / ach.maxProgress) * 100)}%`,
                          }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-[#8C7A68] tabular-nums whitespace-nowrap">
                        {Math.min(ach.progress, ach.maxProgress)}/{ach.maxProgress}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  {ach.claimed ? (
                    <span className="text-xs font-bold text-[#235836] bg-[#E8F3EB] px-3 py-1.5 rounded-xl inline-flex items-center gap-1">
                      <CheckCircle2 size={14} /> Concluída
                    </span>
                  ) : ach.unlocked ? (
                    <button
                      onClick={() => claimAchievement(ach.id)}
                      className="py-2 px-4 bg-[#B33D26] hover:bg-[#99311E] active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Coins size={14} />
                      Resgatar +{ach.rewardMoedinhas}
                    </button>
                  ) : (
                    <span className="text-xs text-[#8C7A68]">Bloqueada</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Aba da lojinha: produtos, confirmação de compra e histórico */}
      {activeTab === 'loja' && (
        <div className="space-y-4">
          <div className="bg-[#FFF9EE] border border-[#E8D4A2] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Coins size={24} className="text-[#D97706] fill-[#FBBF24]" />
              <div>
                <p className="text-xs text-[#8C7A68] uppercase font-bold">Saldo disponível</p>
                <p className="text-xl sm:text-2xl font-black text-[#8C581F] tabular-nums">
                  {user.moedinhas} $MOEDINHAS
                </p>
              </div>
            </div>
            <button
              onClick={() => void handleRefill()}
              disabled={isBusy || user.hearts >= user.maxHearts}
              className="text-xs font-bold py-2 px-3 bg-white border border-[#E8D4A2] rounded-xl hover:bg-[#FAF6ED] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Recarregar vidas ({HEARTS_REFILL_COST} $MOEDINHAS)
            </button>
          </div>

          {/* Consumível de dicas: mostra quanto tem guardado e atalho para usar */}
          <div className="bg-white border border-[#EAE3D2] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-xl">💡</span>
              <div className="min-w-0">
                <p className="text-xs text-[#8C7A68] uppercase font-bold">Dicas disponíveis</p>
                <p className="text-sm font-extrabold text-[#2D2721] tabular-nums">
                  {hintCount} na mochila
                </p>
                <p className="text-[11px] text-[#6E5A44]">
                  Cada dica elimina uma alternativa errada de uma pergunta do quiz.
                </p>
              </div>
            </div>
            <button
              onClick={() => navigateTo('home')}
              disabled={hintCount === 0}
              className="text-xs font-bold py-2 px-3 bg-[#FAF3D8] border border-[#E8D4A2] text-[#8C581F] rounded-xl hover:bg-[#F3E8C0] transition-colors inline-flex items-center gap-1 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Lightbulb size={13} /> Usar em um quiz
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {shopItems.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#EAE3D2] rounded-2xl p-5 flex flex-col justify-between shadow-xs space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xl">{itemEmoji(item.icon)}</span>
                    <span className="text-xs font-extrabold text-[#8C581F] bg-[#FAF3D8] px-2.5 py-1 rounded-full inline-flex items-center gap-1">
                      <Coins size={12} className="text-[#D97706]" /> {item.cost} $MOEDINHAS
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-[#2D2721] mt-2">{item.name}</h3>
                  <p className="text-xs text-[#6E5A44] mt-1">{item.description}</p>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-[#235836] bg-[#E8F3EB] border border-[#BEDEC6] px-2 py-0.5 rounded-full">
                      Benefício: {item.benefit}
                    </span>
                    {typeof item.ownedCount === 'number' && item.ownedCount > 0 && (
                      <span className="text-[11px] font-bold text-[#8C581F] bg-[#FAF3D8] border border-[#E8D4A2] px-2 py-0.5 rounded-full">
                        Você tem {item.ownedCount}
                      </span>
                    )}
                    {item.type === 'hint' && (
                      <span className="text-[11px] font-bold text-[#1E40AF] bg-[#F0F7FF] border border-[#BFDBFE] px-2 py-0.5 rounded-full">
                        Consumível no quiz
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setPendingItem(item)}
                  disabled={user.moedinhas < item.cost || isBusy}
                  className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
                    user.moedinhas >= item.cost
                      ? 'bg-[#235836] hover:bg-[#1A4529] active:scale-95 text-white cursor-pointer shadow-xs'
                      : 'bg-[#EAE3D2] text-[#8C7A68] cursor-not-allowed'
                  }`}
                >
                  <span>
                    {user.moedinhas >= item.cost
                      ? `Comprar por ${item.cost} $MOEDINHAS`
                      : `Faltam ${item.cost - user.moedinhas} $MOEDINHAS`}
                  </span>
                </button>
              </div>
            ))}
          </div>

          {/* Histórico das compras feitas, com custo e saldo de cada uma */}
          <div className="bg-white border border-[#EAE3D2] rounded-3xl p-5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F5EFE4] pb-2">
              <h3 className="font-bold text-sm text-[#2D2721] flex items-center gap-1.5">
                <ArrowUpRight size={16} className="text-[#8C581F]" /> Registro de compras
              </h3>
              <span className="text-[11px] font-bold text-[#8C7A68]">
                {shopTransactions.length}{' '}
                {shopTransactions.length === 1 ? 'compra' : 'compras'}
              </span>
            </div>

            {shopTransactions.length === 0 ? (
              <p className="text-xs text-[#8C7A68] text-center py-3">
                Nenhuma compra registrada ainda. Cada compra aparece aqui com custo e saldo
                atualizado.
              </p>
            ) : (
              <div className="space-y-2">
                {shopTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="p-3 rounded-2xl border border-[#EAE3D2] bg-[#FFFDF9] flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#2D2721] truncate">
                        {transaction.itemName}
                      </p>
                      <p className="text-[11px] text-[#8C7A68]">
                        {transaction.benefit} ·{' '}
                        {new Date(transaction.createdAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-extrabold text-[#B33D26] tabular-nums">
                        - {transaction.cost} $MOEDINHAS
                      </p>
                      <p className="text-[10px] text-[#8C7A68] font-bold uppercase">
                        Saldo: {transaction.balanceAfter}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Janela de confirmação: mostra produto, benefício, custo e saldo restante */}
      {pendingItem && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto bg-black/40 backdrop-blur-xs p-3 sm:p-4 animate-in fade-in">
          <div className="m-auto bg-white border border-[#EAE3D2] rounded-3xl p-5 sm:p-6 max-w-sm w-full shadow-xl space-y-4 text-center">
            <div className="text-3xl">{itemEmoji(pendingItem.icon)}</div>
            <div>
              <h3 className="font-extrabold text-base text-[#2D2721]">Confirmar compra</h3>
              <p className="text-xs text-[#8C7A68] mt-0.5">
                Revise os detalhes antes de gastar suas $MOEDINHAS.
              </p>
            </div>

            <div className="rounded-2xl border border-[#EAE3D2] bg-[#FFFDF9] divide-y divide-[#F5EFE4] text-xs">
              <div className="flex items-center justify-between p-2.5">
                <span className="text-[#8C7A68] font-bold">Produto</span>
                <span className="font-bold text-[#2D2721]">{pendingItem.name}</span>
              </div>
              <div className="flex items-center justify-between p-2.5">
                <span className="text-[#8C7A68] font-bold">Benefício</span>
                <span className="font-bold text-[#235836]">{pendingItem.benefit}</span>
              </div>
              <div className="flex items-center justify-between p-2.5">
                <span className="text-[#8C7A68] font-bold">Custo</span>
                <span className="font-bold text-[#B33D26] tabular-nums">
                  {pendingItem.cost} $MOEDINHAS
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5">
                <span className="text-[#8C7A68] font-bold">Saldo após a compra</span>
                <span className="font-bold text-[#8C581F] tabular-nums">
                  {user.moedinhas - pendingItem.cost} $MOEDINHAS
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPendingItem(null)}
                disabled={isBusy}
                className="flex-1 py-2 px-3 bg-[#F2ECE0] text-[#6E5A44] font-bold text-xs rounded-xl cursor-pointer disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void confirmPurchase()}
                disabled={isBusy}
                className="flex-1 py-2 px-3 bg-[#235836] hover:bg-[#1A4529] text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isBusy ? 'Processando…' : 'Confirmar compra'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
