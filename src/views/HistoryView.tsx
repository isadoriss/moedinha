import React from 'react';
import { useApp } from '../context/AppContext';
import { Play, Sparkles, TrendingUp, Calendar, ArrowRight } from 'lucide-react';
import { CategoryId } from '../types/quiz';

export const HistoryView: React.FC = () => {
  const { history, startQuiz } = useApp();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-in fade-in duration-300">
      {/* Title & Subtitle */}
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#2D2721] tracking-tight">
          Seu histórico
        </h1>
        <p className="mt-1 text-sm sm:text-base text-[#6E5A44] font-medium">
          Todos os quizzes que você já fez, do mais recente ao mais antigo.
        </p>
      </div>

      {/* History Items List */}
      <div className="space-y-3.5">
        {history.length === 0 ? (
          <div className="bg-white border border-[#EAE3D2] rounded-3xl p-8 text-center space-y-3">
            <p className="text-[#8C7A68] text-sm">Nenhum quiz realizado ainda.</p>
            <button
              onClick={() => startQuiz('poupanca')}
              className="py-2.5 px-5 bg-[#235836] text-white font-bold text-sm rounded-xl hover:bg-[#1A4529] transition-colors"
            >
              Fazer primeiro quiz
            </button>
          </div>
        ) : (
          history.map((item) => {
            const percentage = Math.round((item.score / item.totalQuestions) * 100);

            return (
              <div
                key={item.id}
                onClick={() => startQuiz(item.categoryId)}
                className="group bg-white border border-[#EAE3D2] hover:border-[#D5C7B0] hover:shadow-xs rounded-2xl p-4 sm:p-5 transition-all cursor-pointer space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-base sm:text-lg text-[#2D2721] group-hover:text-[#8C581F] transition-colors">
                      {item.categoryTitle}
                    </h3>
                    <p className="text-xs text-[#8C7A68] mt-0.5">
                      {item.relativeDateText}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xl sm:text-2xl font-extrabold text-[#2D2721] tabular-nums">
                      {item.score}/{item.totalQuestions}
                    </span>
                    <span className="hidden sm:inline-block text-xs font-semibold text-[#8C581F] opacity-0 group-hover:opacity-100 transition-opacity pl-2">
                      Jogar novamente →
                    </span>
                  </div>
                </div>

                {/* Visual Progress Bar (Page 6 Screenshot style) */}
                <div className="w-full bg-[#EAE3D2] h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-[#235836] h-full rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
