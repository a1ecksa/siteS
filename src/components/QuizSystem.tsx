import React, { useState } from "react";
import { Award, BookOpen, CheckCircle, ChevronRight, CornerDownLeft, HelpCircle, RefreshCw, XCircle, ChevronLeft } from "lucide-react";
import { Lecture, Question } from "../data";
import { StudentProgress } from "../types";

interface QuizSystemProps {
  lecture: Lecture;
  progress: StudentProgress;
  onQuizSubmit: (lectureId: number, score: number) => void;
  onBack: () => void;
}

export default function QuizSystem({ lecture, progress, onQuizSubmit, onBack }: QuizSystemProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<{ [qIndex: number]: number }>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [answeredCount, setAnsweredCount] = useState(0);

  const questions: Question[] = lecture.questions;
  const currentQuestion = questions[currentQuestionIndex];

  const handleOptionSelect = (optionIndex: number) => {
    if (isSubmitted) return;
    
    const wasAlreadySelected = selectedOptions[currentQuestionIndex] !== undefined;

    setSelectedOptions({
      ...selectedOptions,
      [currentQuestionIndex]: optionIndex,
    });

    if (!wasAlreadySelected) {
      setAnsweredCount(answeredCount + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitQuiz = () => {
    if (isSubmitted) return;

    // Calculate score
    let correctCount = 0;
    questions.forEach((q, index) => {
      if (selectedOptions[index] === q.correctIndex) {
        correctCount++;
      }
    });

    setIsSubmitted(true);
    onQuizSubmit(lecture.id, correctCount);
  };

  const handleRestartQuiz = () => {
    setSelectedOptions({});
    setCurrentQuestionIndex(0);
    setIsSubmitted(false);
    setAnsweredCount(0);
  };

  // Calculate stats for completed quiz
  let scoreOfSubmit = 0;
  if (isSubmitted) {
    questions.forEach((q, index) => {
      if (selectedOptions[index] === q.correctIndex) {
        scoreOfSubmit++;
      }
    });
  }

  const passThreshold = 20; // 20 correct answers represents passing
  const isPassed = scoreOfSubmit >= passThreshold;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden max-w-4xl mx-auto">
      {/* 1C Style Header block */}
      <div className="bg-gradient-to-r from-[#E30613] to-[#c20510] p-5 text-white flex justify-between items-center flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <Award className="w-10 h-10 text-yellow-300 animate-bounce" />
          <div>
            <h2 className="text-xl font-black font-sans leading-none">Тестирование: {lecture.title}</h2>
            <p className="text-xs text-yellow-100 font-mono mt-1.5 uppercase tracking-wider">
              Билет содержит строго 30 профессиональных вопросов 1С
            </p>
          </div>
        </div>
        <button
          onClick={onBack}
          className="bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border border-white/20"
        >
          Вернуться назад
        </button>
      </div>

      {/* Progress status ring indicators */}
      <div className="bg-yellow-50 px-5 py-3 border-b border-yellow-100 flex justify-between items-center flex-wrap gap-4 select-none">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-amber-500" />
          <span className="text-xs font-mono font-black text-gray-700">Очередь вопросов:</span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {questions.map((_, i) => {
              const isCurrent = i === currentQuestionIndex;
              const isOptionPicked = selectedOptions[i] !== undefined;
              let bgClass = "bg-gray-200 text-gray-500 border-transparent";
              
              if (isSubmitted) {
                const q = questions[i];
                const picked = selectedOptions[i];
                if (picked === q.correctIndex) {
                  bgClass = "bg-emerald-500 text-white border-transparent";
                } else {
                  bgClass = "bg-rose-500 text-white border-transparent";
                }
              } else if (isCurrent) {
                bgClass = "bg-[#FFCC00] text-gray-900 border-[#E30613] font-black";
              } else if (isOptionPicked) {
                bgClass = "bg-amber-100 text-[#645A1A] border-amber-300ED";
              }

              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentQuestionIndex(i)}
                  className={`w-6 h-6 text-[10px] rounded-md font-mono flex items-center justify-center border transition-all cursor-pointer ${bgClass}`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>

        <div className="text-right font-mono text-xs font-black text-gray-600">
          Заполнено: <span className="text-[#E30613]">{answeredCount}</span> из 30
        </div>
      </div>

      {!isSubmitted ? (
        /* ACTIVE TEST PANEL */
        <div className="p-6 md:p-8 space-y-6">
          <div className="space-y-2">
            <span className="bg-[#E30613]/10 text-[#E30613] font-mono text-xs font-extrabold px-2 py-0.5 rounded border border-[#E30613]/20">
              Вопрос {currentQuestionIndex + 1} из 30
            </span>
            <h3 className="text-lg md:text-xl font-bold text-gray-900 leading-snug">
              {currentQuestion.question}
            </h3>
          </div>

          {/* Option list */}
          <div className="grid grid-cols-1 gap-2.5">
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedOptions[currentQuestionIndex] === index;
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleOptionSelect(index)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-3 ${
                    isSelected
                      ? "bg-yellow-50 border-[#FFCC00] shadow-sm text-gray-900"
                      : "bg-white hover:bg-gray-50 border-gray-150 text-gray-700"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center font-mono text-xs ${
                    isSelected
                      ? "bg-[#FFCC00] border-gray-900 text-gray-900 font-bold"
                      : "border-gray-300 text-gray-400"
                  }`}>
                    {String.fromCharCode(65 + index)}
                  </div>
                  <span className="text-xs font-bold md:text-sm">{option}</span>
                </button>
              );
            })}
          </div>

          {/* Test Nav and Submit */}
          <div className="flex justify-between items-center gap-4 pt-4 border-t border-gray-100 flex-wrap">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentQuestionIndex === 0}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                  currentQuestionIndex === 0
                    ? "bg-gray-150 text-gray-300 border-gray-200 cursor-not-allowed"
                    : "bg-white hover:bg-gray-50 border-gray-300 text-gray-700"
                }`}
              >
                <ChevronLeft className="w-4 h-4" /> Назад
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={currentQuestionIndex === questions.length - 1}
                className={`px-5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                  currentQuestionIndex === questions.length - 1
                    ? "bg-gray-150 text-gray-300 border-gray-200 cursor-not-allowed"
                    : "bg-white hover:bg-gray-50 border-gray-300 text-gray-700"
                }`}
              >
                Вперед <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {answeredCount === 30 && (
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="bg-[#E30613] hover:bg-[#c20510] text-white px-6 py-2.5 rounded-xl font-black text-sm shadow transition-all transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                Завершить тестирование и проверить
              </button>
            )}
          </div>
        </div>
      ) : (
        /* TEST COMPLETED / RESULT MODE */
        <div className="p-6 md:p-8 space-y-6">
          <div className={`p-6 rounded-2xl text-center border-2 ${
            isPassed 
              ? "bg-emerald-50 border-emerald-300 text-emerald-900" 
              : "bg-rose-50 border-rose-300 text-rose-900"
          }`}>
            <h3 className="text-2xl font-black leading-none mb-2">
              {isPassed ? "Поздравляем! Экзамен сдан!" : "Тестирование провалено"}
            </h3>
            <p className="text-sm font-mono font-bold mb-4">
              Ваш результат: <span className="text-xl font-black">{scoreOfSubmit}</span> из 30 правильных ответов
            </p>
            <p className="text-xs text-gray-600 max-w-xl mx-auto leading-relaxed">
              {isPassed 
                ? "Вы набрали достаточный балл (порог 20 правильных ответов) для успешного прохождения лекции со статусом Эксперта. В вашем личном кабинете разблокирован именной сертификат!"
                : "К сожалению, вы не преодолели минимальный порог тестирования (20 правильных ответов). Порекомендуем вам внимательно еще раз перечитать материалы лекции и повторить попытку."}
            </p>
          </div>

          {/* Correct/Wrong answers explanation feedback explorer */}
          <div className="space-y-4">
            <h4 className="text-base font-black text-[#E30613] flex items-center gap-2">
              <BookOpen className="w-5 h-5" /> Подробная рецензия ошибок и пояснений к ответам:
            </h4>

            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              {questions.map((q, index) => {
                const pickedIndex = selectedOptions[index];
                const isCorrect = pickedIndex === q.correctIndex;
                return (
                  <div 
                    key={q.id}
                    className={`p-4 rounded-xl border border-l-4 text-xs md:text-sm ${
                      isCorrect 
                        ? "bg-emerald-50/50 border-emerald-100 border-l-emerald-500" 
                        : "bg-rose-50/50 border-rose-200 border-l-rose-500"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-4 mb-2">
                      <p className="font-extrabold text-gray-800 leading-tight">
                        {index + 1}. {q.question}
                      </p>
                      {isCorrect ? (
                        <span className="bg-emerald-100 text-emerald-800 font-mono text-[10px] font-black px-2 py-0.5 rounded flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-emerald-600" /> Верно
                        </span>
                      ) : (
                        <span className="bg-rose-100 text-rose-800 font-mono text-[10px] font-black px-2.5 py-0.5 rounded flex items-center gap-1">
                          <XCircle className="w-3 h-3 text-rose-600" /> Ошибка
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono mb-2">
                      <p className="text-gray-600 bg-white p-1.5 rounded border border-gray-100">
                        <span className="font-bold text-gray-800">Ваш выбор:</span> {pickedIndex !== undefined ? q.options[pickedIndex] : "нет ответа"}
                      </p>
                      <p className="text-emerald-700 bg-white p-1.5 rounded border border-emerald-100">
                        <span className="font-bold text-emerald-800 font-sans">Верный ответ:</span> {q.options[q.correctIndex]}
                      </p>
                    </div>

                    <p className="text-[#645A1A] bg-amber-50 rounded p-2.5 font-sans leading-relaxed text-xs border border-amber-100 shadow-sm">
                      <span className="font-bold">Пояснение:</span> {q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Completed view actions */}
          <div className="flex gap-3 justify-end pt-4 border-t border-gray-100 flex-wrap">
            <button
              onClick={handleRestartQuiz}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all border border-gray-300"
            >
              <RefreshCw className="w-4 h-4" /> Пройти тест заново
            </button>
            <button
              onClick={onBack}
              className="bg-[#E30613] hover:bg-[#c20510] text-white px-6 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
            >
              Вернуться в лекционный зал
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
