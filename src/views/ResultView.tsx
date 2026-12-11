import React from 'react';
import { useApp } from '../context/AppContext';
import { MascotDuo } from '../components/MascotDuo';
import { Check, X, RotateCcw, Compass, Sparkles, Coins, Trophy } from 'lucide-react';

export const ResultView: React.FC = () => {
  const { lastQuizResult, startQuiz, navigateTo } = useApp();

  if (!lastQuizResult) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16 text-center space-y-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2D2721]">
          Nenhuma rodada concluída ainda
        </h1>
        <p className="text-sm text-[#6E5A44] font-medium">
          Escolha um tema na página inicial e responda as 5 perguntas para ver seu resultado aqui.
        </p>
        <button
          onClick={() => navigateTo('home')}
          className="py-3 px-6 rounded-2xl font-bold text-sm bg-[#235836] hover:bg-[#1A4529] text-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          Escolher um quiz
        </button>
      </div>
    );
  }

  const result = lastQuizResult;
  const correctCount = result.score;
  const reviewCount = result.totalQuestions - result.score;

  // Format elapsed time
  const minutes = Math.floor(result.timeElapsedSeconds / 60);
  const seconds = result.timeElapsedSeconds % 60;
  const timeFormatted = `${minutes}min ${seconds < 10 ? '0' : ''}${seconds}s`;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <p className="text-xs font-bold tracking-wider text-[#8C7A68] uppercase">
          QUIZ CONCLUÍDO · {result.categoryTitle}
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#2D2721] mt-1">
          {correctCount >= 4
            ? 'Você foi muito bem!'
            : correctCount >= 2
            ? 'Bom trabalho! Continue assim!'
            : 'Vale a pena praticar mais!'}
        </h1>
        <p className="text-sm text-[#6E5A44] mt-1 font-medium">
          Veja abaixo o que você acertou e o que vale rever.
        </p>
      </div>

      {/* Top 3 Metric Cards */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        {/* Metric 1 */}
        <div className="bg-white border border-[#EAE3D2] rounded-2xl p-3 sm:p-4 text-center shadow-xs">
          <p className="text-2xl sm:text-4xl font-extrabold text-[#235836] tabular-nums">
            {correctCount}
          </p>
          <p className="text-[11px] sm:text-xs text-[#8C7A68] mt-1 font-medium">acertos</p>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-[#EAE3D2] rounded-2xl p-3 sm:p-4 text-center shadow-xs">
          <p className="text-2xl sm:text-4xl font-extrabold text-[#B33D26] tabular-nums">
            {reviewCount}
          </p>
          <p className="text-[11px] sm:text-xs text-[#8C7A68] mt-1 font-medium">para rever</p>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-[#EAE3D2] rounded-2xl p-3 sm:p-4 text-center shadow-xs">
          <p className="text-sm sm:text-3xl font-extrabold text-[#2D2721] tabular-nums mt-1.5">
            {timeFormatted}
          </p>
          <p className="text-[11px] sm:text-xs text-[#8C7A68] mt-1 font-medium">tempo total</p>
        </div>
      </div>

      {/* Hero Score Showcase with Mascots */}
      <div className="bg-gradient-to-b from-[#FFFDF9] to-[#FBF8EF] border border-[#EAE3D2] rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-around gap-6 shadow-xs">
        {/* Mascots Celebrating */}
        <div className="relative">
          <MascotDuo className="scale-90 sm:scale-100" />
        </div>

        {/* Score & Reward */}
        <div className="text-center sm:text-left space-y-3">
          <div className="flex items-baseline justify-center sm:justify-start gap-1">
            <span className="text-6xl sm:text-7xl font-extrabold text-[#2D2721] tabular-nums tracking-tight">
              {correctCount}
            </span>
            <span className="text-3xl sm:text-4xl font-bold text-[#8C7A68]">
              /{result.totalQuestions}
            </span>
          </div>
          <p className="text-xs font-bold tracking-wider text-[#8C7A68] uppercase">
            SUA PONTUAÇÃO
          </p>

          <div className="inline-flex items-center gap-2 bg-[#FFF8EB] border border-[#EAD59E] px-3.5 py-1.5 rounded-full text-xs font-bold text-[#8C581F] shadow-2xs">
            <Coins size={16} className="text-[#D97706] fill-[#FBBF24]" />
            +{result.moedinhasEarned} $MOEDINHAS conquistadas!
          </div>
        </div>
      </div>

      {/* Pergunta por Pergunta (Full Question Breakdown) */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-[#2D2721]">
          Pergunta por pergunta
        </h2>

        <div className="space-y-3">
          {result.answers.map((ans, idx) => (
            <div
              key={idx}
              className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                ans.isCorrect
                  ? 'bg-white border-[#EAE3D2]'
                  : 'bg-[#FFFDFB] border-[#F2D7D0]'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center mt-0.5 ${
                    ans.isCorrect
                      ? 'bg-[#235836] text-white'
                      : 'bg-[#B33D26] text-white'
                  }`}
                >
                  {ans.isCorrect ? <Check size={14} /> : <X size={14} />}
                </div>

                <div className="space-y-1.5 flex-1">
                  <h3 className="font-bold text-sm sm:text-base text-[#2D2721] leading-snug">
                    {ans.questionText}
                  </h3>

                  <div className="text-xs sm:text-sm text-[#5C4D3E]">
                    <span className="font-bold text-[#3B2E1E]">Resposta certa: </span>
                    <span>{ans.correctOptionText}. </span>
                    <span className="opacity-90">{ans.explanation}</span>
                  </div>

                  {!ans.isCorrect && (
                    <p className="text-xs text-[#B33D26] font-medium pt-0.5">
                      Sua escolha: {ans.selectedOptionText}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
        <button
          onClick={() => navigateTo('home')}
          className="w-full sm:w-auto py-3 px-6 rounded-2xl font-bold text-sm bg-white hover:bg-[#FAF6ED] text-[#423425] border border-[#EAE3D2] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
        >
          <Compass size={18} />
          Outra categoria
        </button>

        <button
          onClick={() => startQuiz(result.categoryId)}
          className="w-full sm:w-auto py-3 px-6 rounded-2xl font-bold text-sm bg-[#B33D26] hover:bg-[#99311E] active:scale-95 text-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
        >
          <RotateCcw size={18} />
          Refazer quiz
        </button>
      </div>
    </div>
  );
};
