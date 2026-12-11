import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { THEORY_LESSONS } from '../data/theoryLessons';
import { QUIZ_CATEGORIES } from '../data/quizzes';
import { MascotMalotinho } from '../components/MascotMalotinho';
import { MascotMoedito } from '../components/MascotMoedito';
import { BookOpen, Clock, ArrowRight, Sparkles, CheckCircle2, ChevronRight } from 'lucide-react';
import { CategoryId } from '../types/quiz';

export const TheoryView: React.FC = () => {
  const { activeLessonId, openLesson, startQuiz } = useApp();

  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    activeLessonId || THEORY_LESSONS[0].id
  );

  const activeLesson =
    THEORY_LESSONS.find((l) => l.id === selectedLessonId) || THEORY_LESSONS[0];

  const activeCategory = QUIZ_CATEGORIES.find((c) => c.id === activeLesson.categoryId);
  const maxReward = (activeCategory?.questions.length ?? 5) * 10 + 20;

  const handleSelectLesson = (id: string) => {
    setSelectedLessonId(id);
    openLesson(id);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-bold text-[#8C581F] uppercase tracking-wider">
          <BookOpen size={16} />
          <span>Aprender · pílulas de conhecimento</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#2D2721] tracking-tight mt-1">
          Conteúdos teóricos
        </h1>
        <p className="text-sm text-[#6E5A44] font-medium mt-1">
          Conceitos essenciais de finanças explicados de forma leve, sem termos chatos de economista.
        </p>
      </div>

      {/* Lesson Selector Chips / Horizontal scroll */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {THEORY_LESSONS.map((lesson) => {
          const isSelected = lesson.id === activeLesson.id;
          return (
            <button
              key={lesson.id}
              onClick={() => handleSelectLesson(lesson.id)}
              className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
                isSelected
                  ? 'bg-[#235836] text-white shadow-xs'
                  : 'bg-white border border-[#EAE3D2] text-[#6E5A44] hover:bg-[#FAF6ED] hover:text-[#2D2721]'
              }`}
            >
              <span>{lesson.tag}</span>
              <span className={`text-[11px] opacity-80 ${isSelected ? 'text-emerald-100' : 'text-[#8C7A68]'}`}>
                {lesson.readTime}
              </span>
            </button>
          );
        })}
      </div>

      {/* Lesson Content Card */}
      <div className="bg-white border border-[#EAE3D2] rounded-3xl p-5 sm:p-8 shadow-xs space-y-6">
        {/* Lesson Title & Read Time */}
        <div className="border-b border-[#F5EFE4] pb-5">
          <div className="flex items-center gap-2 text-xs text-[#8C7A68] font-bold">
            <span className="text-[#8C581F]">{activeLesson.tag}</span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Clock size={13} /> {activeLesson.readTime} de leitura
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2D2721] mt-1.5 leading-snug">
            {activeLesson.title}
          </h2>
          <p className="text-sm sm:text-base text-[#6E5A44] mt-1 font-medium">
            {activeLesson.subtitle}
          </p>

          <p className="text-sm sm:text-base text-[#3D3328] mt-4 leading-relaxed bg-[#FAF6ED] p-4 rounded-2xl border border-[#EDE5D3]">
            {activeLesson.intro}
          </p>
        </div>

        {/* Lesson Sections */}
        <div className="space-y-6">
          {activeLesson.sections.map((section, idx) => (
            <div key={idx} className="space-y-2">
              <h3 className="text-lg font-bold text-[#2D2721]">
                {section.title}
              </h3>
              <p className="text-sm sm:text-base text-[#4A3C2D] leading-relaxed">
                {section.content}
              </p>
              {section.practicalExample && (
                <div className="bg-[#FFFDF9] border border-[#E8D4A2] rounded-2xl p-4 text-xs sm:text-sm text-[#5D4618] whitespace-pre-line leading-relaxed">
                  <span className="font-bold text-[#8C581F] block mb-1">
                    Exemplo no mundo real:
                  </span>
                  {section.practicalExample}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Malotinho Golden Tip Callout */}
        <div className="bg-[#E8F3EB] border border-[#BEDEC6] rounded-2xl p-4 sm:p-5 flex items-start gap-3.5">
          <div className="w-12 h-12 shrink-0 bg-white/90 rounded-xl p-0.5 border border-[#CDE5D3] flex items-center justify-center shadow-2xs">
            <MascotMalotinho size="sm" animate={false} className="w-full h-full" />
          </div>
          <div>
            <span className="text-xs font-bold text-[#235836] uppercase tracking-wider block">
              Dica de ouro do Malotinho
            </span>
            <p className="text-xs sm:text-sm text-[#144222] font-medium mt-1 leading-relaxed">
              {activeLesson.malotinhoTip}
            </p>
          </div>
        </div>

        {/* Moedito Quiz Challenge Action */}
        <div className="pt-4 border-t border-[#F5EFE4] flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#FFF9EE] p-5 rounded-2xl border border-[#F2E0BE]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 shrink-0">
              <MascotMoedito size="sm" animate={false} className="w-full h-full" />
            </div>
            <div>
              <p className="font-bold text-sm text-[#2D2721]">
                {activeLesson.moeditoChallenge}
              </p>
              <p className="text-xs text-[#8C7A68]">
                Ganhe até {maxReward} $MOEDINHAS e suba no ranking!
              </p>
            </div>
          </div>

          <button
            onClick={() => startQuiz(activeLesson.categoryId)}
            className="w-full sm:w-auto py-2.5 px-5 bg-[#B33D26] hover:bg-[#99311E] active:scale-95 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <span>Fazer quiz do tema</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
