import React from 'react';
import { useApp } from '../context/AppContext';
import { MascotMoedito } from '../components/MascotMoedito';
import { MascotMalotinho } from '../components/MascotMalotinho';
import { ShieldCheck, PlayCircle, Flame, Coins } from 'lucide-react';

export const AboutView: React.FC = () => {
  const { navigateTo } = useApp();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#2D2721] tracking-tight">
          Sobre o Moedinha
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Column: Educational Proposal & Key Features */}
        <div className="md:col-span-7 space-y-5">
          <p className="text-base text-[#4A3C2D] leading-relaxed">
            O Moedinha é um aplicativo de quizzes de educação financeira voltado para crianças e
            adolescentes. Em cada rodada, o <strong>Moedito</strong> faz uma pergunta e você
            escolhe a resposta. Depois, o <strong>Malotinho</strong> entra em cena para explicar com
            bom senso por que ela está certa ou errada.
          </p>

          <ul className="space-y-3.5 text-sm sm:text-base text-[#4A3C2D]">
            <li className="flex items-start gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#B33D26] mt-2 shrink-0" />
              <span>
                <strong>Quizzes curtos de 5 perguntas:</strong> temas práticos do cotidiano como
                mesada, metas, consumo consciente e planejamento de compras.
              </span>
            </li>

            <li className="flex items-start gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#B33D26] mt-2 shrink-0" />
              <span>
                <strong>Feedback imediato e lúdico:</strong> resposta certa destacada em verde,
                resposta errada em vermelho, e sempre acompanhada de uma explicação pedagógica clara.
              </span>
            </li>

            <li className="flex items-start gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-[#B33D26] mt-2 shrink-0" />
              <span>
                <strong>Gamificação motivadora:</strong> acumule $MOEDINHAS, mantenha sua sequência
                de dias (streak) e acompanhe seu histórico completo de evolução.
              </span>
            </li>
          </ul>

          {/* Safety Disclaimer Box (Page 7 Screenshot) */}
          <div className="bg-[#EBF5EE] border border-[#BEDEC6] rounded-2xl p-4 sm:p-5 flex items-start gap-3 text-xs sm:text-sm text-[#144222] shadow-xs">
            <ShieldCheck size={22} className="text-[#235836] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Aviso de segurança:</strong> O Moedinha não movimenta dinheiro de verdade e
              não pede dados de cartão de crédito, conta bancária ou Pix. É um ambiente 100%
              educativo, seguro e adequado para toda a família.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={() => navigateTo('home')}
              className="py-3 px-6 bg-[#235836] hover:bg-[#1A4529] active:scale-95 text-white font-bold text-sm rounded-2xl shadow-xs transition-all inline-flex items-center gap-2 cursor-pointer"
            >
              <PlayCircle size={18} />
              Começar a jogar agora
            </button>
          </div>
        </div>

        {/* Right Column: Mascots Presentation */}
        <div className="md:col-span-5 bg-white border border-[#EAE3D2] rounded-3xl p-6 sm:p-7 shadow-xs space-y-6 text-center">
          <h2 className="text-lg font-bold text-[#2D2721]">Nossos mascotes</h2>

          <div className="grid grid-cols-2 gap-4 items-end">
            {/* Malotinho */}
            <div className="space-y-2">
              <div className="h-32 sm:h-36 flex items-center justify-center">
                <MascotMalotinho size="md" />
              </div>
              <div>
                <p className="font-extrabold text-xs uppercase tracking-wider text-[#144222]">
                  MALOTINHO
                </p>
                <p className="text-[11px] text-[#6E5A44] mt-0.5 leading-tight">
                  A nota esperta de óculos escuros que dá as explicações
                </p>
              </div>
            </div>

            {/* Moedito */}
            <div className="space-y-2">
              <div className="h-32 sm:h-36 flex items-center justify-center">
                <MascotMoedito size="md" />
              </div>
              <div>
                <p className="font-extrabold text-xs uppercase tracking-wider text-[#8C581F]">
                  MOEDITO
                </p>
                <p className="text-[11px] text-[#6E5A44] mt-0.5 leading-tight">
                  A moedinha simpática que faz as perguntas nos quizzes
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#F0E9DC] flex items-center justify-around text-xs text-[#8C7A68]">
            <span className="flex items-center gap-1 font-semibold">
              <Flame size={14} className="text-[#EA580C]" /> Sequência diária
            </span>
            <span className="flex items-center gap-1 font-semibold">
              <Coins size={14} className="text-[#D97706]" /> $MOEDINHAS
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
