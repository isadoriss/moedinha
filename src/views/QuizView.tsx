import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { QUIZ_CATEGORIES } from '../data/quizzes';
import { MascotMoedito } from '../components/MascotMoedito';
import { MascotMalotinho } from '../components/MascotMalotinho';
import { sound } from '../utils/audio';
import { QuestionAnswerRecord, QuizResultRecord } from '../types/quiz';
import { CheckCircle2, XCircle, ArrowRight, X, Coins, Heart, Lightbulb, ShoppingBag } from 'lucide-react';

export const QuizView: React.FC = () => {
  const { activeCategoryId, finishQuiz, navigateTo, user, loseHeart, useHint, hintCount } = useApp();

  const category = QUIZ_CATEGORIES.find((c) => c.id === activeCategoryId) || QUIZ_CATEGORIES[0];
  const questions = category.questions;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerConfirmed, setIsAnswerConfirmed] = useState(false);
  const [answersRecord, setAnswersRecord] = useState<QuestionAnswerRecord[]>([]);
  const [startTime] = useState<number>(Date.now());
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [earnedCoinAnim, setEarnedCoinAnim] = useState(false);
  // Alternativas escondidas pela dica na pergunta atual (só uma por pergunta).
  const [hiddenOptions, setHiddenOptions] = useState<number[]>([]);
  const [hintFeedback, setHintFeedback] = useState<{ text: string; needsShop?: boolean } | null>(
    null
  );
  const [isUsingHint, setIsUsingHint] = useState(false);

  const currentQ = questions[currentIndex];
  const totalQuestions = questions.length;
  const letters = ['A', 'B', 'C', 'D'];

  const handleSelectOption = (idx: number) => {
    if (isAnswerConfirmed) return;
    sound.playClick();
    setSelectedOption(idx);
  };

  // Usa uma dica comprada na lojinha: gasta 1 unidade e esconde
  // uma alternativa errada da pergunta atual.
  const handleUseHint = async () => {
    if (isAnswerConfirmed || isUsingHint || hiddenOptions.length > 0) return;

    if (hintCount <= 0) {
      setHintFeedback({
        text: 'Você não tem dicas na mochila. Compre na lojinha para usar no próximo quiz.',
        needsShop: true,
      });
      return;
    }

    setIsUsingHint(true);
    const result = await useHint();
    setIsUsingHint(false);

    if (!result.success) {
      setHintFeedback({ text: result.message });
      return;
    }

    const wrongOptions = currentQ.options
      .map((_, index) => index)
      .filter((index) => index !== currentQ.correctIndex);
    const chosen = wrongOptions[Math.floor(Math.random() * wrongOptions.length)];

    setHiddenOptions([chosen]);
    if (selectedOption === chosen) setSelectedOption(null);
    setHintFeedback({ text: 'Dica usada! Uma alternativa errada saiu da jogada.' });
  };

  const handleConfirm = () => {
    if (selectedOption === null || isAnswerConfirmed) return;

    const isCorrect = selectedOption === currentQ.correctIndex;
    setIsAnswerConfirmed(true);

    if (isCorrect) {
      sound.playCorrect();
      setEarnedCoinAnim(true);
      setTimeout(() => setEarnedCoinAnim(false), 1200);
    } else {
      sound.playIncorrect();
      loseHeart();
    }

    const record: QuestionAnswerRecord = {
      questionId: currentQ.id,
      questionText: currentQ.question,
      selectedOptionIndex: selectedOption,
      selectedOptionText: currentQ.options[selectedOption],
      correctOptionIndex: currentQ.correctIndex,
      correctOptionText: currentQ.options[currentQ.correctIndex],
      isCorrect,
      explanation: currentQ.explanation,
    };

    setAnswersRecord((prev) => [...prev, record]);
  };

  const handleNext = () => {
    sound.playClick();
    if (currentIndex + 1 < totalQuestions) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswerConfirmed(false);
      // Cada dica vale para uma pergunta só: limpa o que foi usado na anterior.
      setHiddenOptions([]);
      setHintFeedback(null);
    } else {
      const correctAnswersCount = answersRecord.filter((a) => a.isCorrect).length;
      const elapsedSeconds = Math.max(15, Math.round((Date.now() - startTime) / 1000));
      const moedinhasEarned = correctAnswersCount * 10 + 20;
      const xpEarned = correctAnswersCount * 15 + 25;

      const finalResult: QuizResultRecord = {
        id: `quiz-run-${Date.now()}`,
        categoryId: category.id,
        categoryTitle: category.title,
        date: new Date().toISOString(),
        relativeDateText: 'Hoje',
        score: correctAnswersCount,
        totalQuestions,
        timeElapsedSeconds: elapsedSeconds,
        answers: answersRecord,
        moedinhasEarned,
        xpEarned,
      };

      finishQuiz(finalResult);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-3 sm:px-4 py-2 sm:py-3 flex flex-1 min-h-0 flex-col justify-between gap-2">
      {/* Quiz Top Status: Category, Step Progress & Heart lives */}
      <div className="space-y-1.5 shrink-0">
        <div className="flex items-center justify-between text-xs font-bold text-[#8C7A68]">
          <span className="text-[#3B2E1E] truncate max-w-[55%] sm:max-w-xs">{category.title}</span>
          <div className="flex items-center gap-3">
            {/* Hearts indicator */}
            <div className="flex items-center gap-0.5 text-rose-600 font-extrabold text-xs">
              <Heart size={14} className="fill-rose-500 text-rose-500" />
              <span>{user.hearts}</span>
            </div>
            <span>
              {currentIndex + 1}/{totalQuestions}
            </span>
          </div>
        </div>

        {/* Barra de progresso: um segmento por pergunta */}
        <div
          className="grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${totalQuestions}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: totalQuestions }).map((_, idx) => {
            const isCompleted = idx < currentIndex || (idx === currentIndex && isAnswerConfirmed);
            const isCurrent = idx === currentIndex && !isAnswerConfirmed;

            return (
              <div
                key={idx}
                className={`h-2 rounded-full transition-all duration-300 ${
                  isCompleted
                    ? 'bg-[#C58B2B]'
                    : isCurrent
                    ? 'bg-[#F3C36A]'
                    : 'bg-[#EAE3D2]'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Main Question + Options Body (contained) */}
      <div className="bg-white border border-[#EAE3D2] rounded-3xl p-3.5 sm:p-5 shadow-xs flex flex-col flex-1 min-h-0 overflow-hidden">
        {/* Question Header + atalho para usar a dica comprada na lojinha */}
        <div className="flex items-center gap-3 shrink-0 pb-2 border-b border-[#F5EFE4]">
          <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 flex items-center justify-center">
            <MascotMoedito size="sm" animate={!isAnswerConfirmed} className="w-full h-full" />
          </div>
          <h2 className="flex-1 min-w-0 text-sm sm:text-base md:text-lg font-bold text-[#2D2721] leading-snug">
            {currentQ.question}
          </h2>
          <button
            onClick={() => void handleUseHint()}
            disabled={isUsingHint || isAnswerConfirmed || hiddenOptions.length > 0}
            title={
              hintCount > 0
                ? 'Usar 1 dica para eliminar uma alternativa errada'
                : 'Compre dicas na lojinha'
            }
            className={`shrink-0 py-1.5 px-2.5 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1 transition-colors ${
              hiddenOptions.length > 0 || isAnswerConfirmed
                ? 'bg-[#F2ECE0] border-[#E3DAC6] text-[#B0A696] cursor-not-allowed'
                : hintCount > 0
                ? 'bg-[#FFF9EE] border-[#E8D4A2] text-[#8C581F] hover:bg-[#FAF3D8] cursor-pointer'
                : 'bg-[#F7F3EA] border-dashed border-[#D9CFB8] text-[#8C7A68] hover:bg-[#F2ECE0] cursor-pointer'
            }`}
          >
            <Lightbulb size={13} />
            <span>
              {hiddenOptions.length > 0
                ? 'Dica usada'
                : isUsingHint
                ? 'Usando…'
                : `Dica (${hintCount})`}
            </span>
          </button>
        </div>

        {/* Options List */}
        <div className="space-y-2 py-2 flex-1 min-h-0 overflow-y-auto">
          {currentQ.options.map((optionText, optIdx) => {
            const isSelected = selectedOption === optIdx;
            const isCorrect = optIdx === currentQ.correctIndex;
            const isHidden = hiddenOptions.includes(optIdx) && !isAnswerConfirmed;
            const letter = letters[optIdx];

            let buttonStyles =
              'w-full text-left py-2 px-3 rounded-xl border transition-all duration-150 flex items-center gap-2.5 text-xs sm:text-sm ';

            if (isHidden) {
              // Alternativa descartada pela dica: continua visível, mas fora do jogo.
              buttonStyles +=
                'bg-[#F7F3EA] border-dashed border-[#D9CFB8] text-[#B0A696] line-through cursor-not-allowed opacity-70';
            } else if (!isAnswerConfirmed) {
              if (isSelected) {
                buttonStyles +=
                  'bg-[#FFF9EE] border-[#C58B2B] shadow-xs text-[#2D2721] font-medium';
              } else {
                buttonStyles +=
                  'bg-white border-[#EAE3D2] hover:border-[#D5C7B0] hover:bg-[#FAF7F0] text-[#3D3328]';
              }
            } else {
              if (isCorrect) {
                buttonStyles +=
                  'bg-[#E8F3EB] border-[#235836] text-[#144222] font-semibold ring-1 ring-[#235836]';
              } else if (isSelected && !isCorrect) {
                buttonStyles +=
                  'bg-[#FDF2F2] border-[#DC2626] text-[#991B1B] font-medium ring-1 ring-[#DC2626]';
              } else {
                buttonStyles += 'bg-white/60 border-[#EAE3D2] text-[#8C7A68] opacity-60';
              }
            }

            return (
              <button
                key={optIdx}
                disabled={isAnswerConfirmed || isHidden}
                onClick={() => handleSelectOption(optIdx)}
                className={buttonStyles}
              >
                <span
                  className={`w-5 h-5 sm:w-6 sm:h-6 shrink-0 rounded-md flex items-center justify-center font-bold text-[11px] sm:text-xs ${
                    isAnswerConfirmed && isCorrect
                      ? 'bg-[#235836] text-white'
                      : isAnswerConfirmed && isSelected && !isCorrect
                      ? 'bg-[#DC2626] text-white'
                      : isSelected
                      ? 'bg-[#C58B2B] text-white'
                      : 'bg-[#F2ECE0] text-[#6E5A44]'
                  }`}
                >
                  {letter}
                </span>

                <span className="flex-1 leading-snug break-words">{optionText}</span>

                {isHidden && (
                  <span className="text-[10px] font-bold shrink-0 inline-flex items-center gap-0.5">
                    <Lightbulb size={12} /> eliminada
                  </span>
                )}
                {isAnswerConfirmed && isCorrect && (
                  <CheckCircle2 size={16} className="text-[#235836] shrink-0" />
                )}
                {isAnswerConfirmed && isSelected && !isCorrect && (
                  <XCircle size={16} className="text-[#DC2626] shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Aviso da dica: confirma o uso ou convida a comprar na lojinha */}
        {hintFeedback && !isAnswerConfirmed && (
          <div className="p-2 rounded-xl border border-[#F3E0A8] bg-[#FFF9EE] text-[11px] sm:text-xs text-[#8C581F] flex flex-wrap items-center gap-2 shrink-0">
            <Lightbulb size={13} className="shrink-0" />
            <span className="flex-1 min-w-0 leading-snug">{hintFeedback.text}</span>
            {hintFeedback.needsShop && (
              <button
                onClick={() => navigateTo('missoes')}
                className="font-bold bg-[#8C581F] hover:bg-[#704212] text-white px-2.5 py-1 rounded-full inline-flex items-center gap-1 cursor-pointer"
              >
                <ShoppingBag size={12} /> Ir à lojinha
              </button>
            )}
          </div>
        )}

        {/* Compact Feedback Banner from Malotinho */}
        {isAnswerConfirmed && (
          <div
            className={`p-2 sm:p-2.5 rounded-xl border flex items-start gap-2 sm:gap-2.5 shrink-0 transition-all text-xs ${
              selectedOption === currentQ.correctIndex
                ? 'bg-[#E8F3EB] border-[#BEDEC6] text-[#144222]'
                : 'bg-[#FEF6EE] border-[#F6D2B3] text-[#7C2D12]'
            }`}
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 bg-white/90 rounded-lg p-0.5 border border-[#CDE5D3] flex items-center justify-center">
              <MascotMalotinho size="sm" animate={false} className="w-full h-full" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-bold">
                  {selectedOption === currentQ.correctIndex ? 'Mandou bem!' : 'Quase lá!'}
                </span>
                {selectedOption === currentQ.correctIndex && (
                  <span className="text-[10px] font-bold text-[#235836] bg-white/70 px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5 whitespace-nowrap">
                    <Coins size={10} className="text-[#D97706]" /> +10 $MOEDINHAS
                  </span>
                )}
              </div>
              {/* Texto completo do feedback, com rolagem própria quando for longo */}
              <p className="text-[11px] sm:text-xs opacity-90 leading-snug break-words max-h-16 sm:max-h-20 overflow-y-auto pr-1 mt-0.5">
                {currentQ.explanation}
              </p>
            </div>
          </div>
        )}

        {/* Floating Coin Notification */}
        {earnedCoinAnim && (
          <div className="fixed top-20 right-6 z-50 flex items-center gap-1.5 bg-[#FAF3D8] border border-[#E6CE78] px-3 py-1 rounded-full shadow-md animate-bounce text-xs font-bold text-[#8C581F]">
            <Coins className="text-[#D97706] fill-[#FBBF24]" size={14} />
            <span>+10 $MOEDINHAS!</span>
          </div>
        )}
      </div>

      {/* Bottom Pinned Controls */}
      <div className="flex items-center justify-between gap-2 pt-1 shrink-0">
        <button
          onClick={() => setShowExitConfirm(true)}
          className="text-xs font-semibold text-[#8C7A68] hover:text-[#2D2721] transition-colors py-1.5 px-3 rounded-lg hover:bg-[#EFE7D5]"
        >
          Sair do quiz
        </button>

        {!isAnswerConfirmed ? (
          <button
            onClick={handleConfirm}
            disabled={selectedOption === null}
            className={`py-2 px-5 rounded-xl font-bold text-xs sm:text-sm shadow-xs transition-all ${
              selectedOption !== null
                ? 'bg-[#B33D26] hover:bg-[#99311E] active:scale-95 text-white cursor-pointer'
                : 'bg-[#E5DEC9] text-[#9E9381] cursor-not-allowed'
            }`}
          >
            Confirmar
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="py-2 px-5 rounded-xl font-bold text-xs sm:text-sm bg-[#B33D26] hover:bg-[#99311E] active:scale-95 text-white shadow-xs transition-all flex items-center gap-1 cursor-pointer"
          >
            <span>{currentIndex + 1 < totalQuestions ? 'Próxima pergunta' : 'Ver resultado'}</span>
            <ArrowRight size={14} />
          </button>
        )}
      </div>

      {/* Exit Confirmation Dialog */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 flex overflow-y-auto bg-black/40 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="m-auto bg-white border border-[#EAE3D2] rounded-3xl p-5 max-w-xs w-full shadow-xl space-y-3 text-center">
            <div className="w-10 h-10 rounded-full bg-[#FFF3EE] text-[#B33D26] flex items-center justify-center mx-auto">
              <X size={20} />
            </div>
            <h3 className="text-base font-bold text-[#2D2721]">
              Deseja sair do quiz?
            </h3>
            <p className="text-xs text-[#6E5A44]">
              Seu progresso nesta rodada não será salvo no histórico.
            </p>
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 py-2 px-3 bg-[#F2ECE0] hover:bg-[#E8E0D0] text-[#4A3C2D] font-bold text-xs rounded-xl"
              >
                Continuar
              </button>
              <button
                onClick={() => {
                  setShowExitConfirm(false);
                  navigateTo('home');
                }}
                className="flex-1 py-2 px-3 bg-[#B33D26] hover:bg-[#99311E] text-white font-bold text-xs rounded-xl"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
