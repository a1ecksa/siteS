import React, { useState, useEffect } from "react";
import { Award, CheckCircle, ChevronLeft, ChevronRight, HelpCircle, AlertCircle, RefreshCw, Trophy, FileText, User, Printer, Sparkles, BookOpen } from "lucide-react";
import { Lecture, Question, lectures } from "../data";
import { StudentProgress } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface ComprehensiveExamProps {
  progress: StudentProgress;
  onUpdateName: (name: string) => void;
  onBack: () => void;
}

export default function ComprehensiveExam({ progress, onUpdateName, onBack }: ComprehensiveExamProps) {
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({}); // questionIndex -> optionIndex
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isExamCompleted, setIsExamCompleted] = useState(false);
  const [examScore, setExamScore] = useState(0);
  const [studentName, setStudentName] = useState(progress.selectedName || "Абитуриент 1С");
  const [isEditingName, setIsEditingName] = useState(false);

  // Initialize randomized balanced 30 questions from all lectures
  useEffect(() => {
    startNewExam();
  }, []);

  const startNewExam = () => {
    const combined: Question[] = [];
    lectures.forEach((lecture) => {
      // Shuffled and pick 5 unique questions from each lecture to maintain perfect balance
      const shuffled = [...lecture.questions].sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, 5);
      combined.push(...selected);
    });

    // Final shuffle of the 30 compiled questions
    const finalShuffled = combined.sort(() => 0.5 - Math.random());
    setExamQuestions(finalShuffled);
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setIsExamCompleted(false);
    setExamScore(0);
  };

  const handleSelectOption = (optionIndex: number) => {
    if (isExamCompleted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: optionIndex,
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < examQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitExam = () => {
    // Calculate final score
    let correctCount = 0;
    examQuestions.forEach((q, index) => {
      if (selectedAnswers[index] === q.correctIndex) {
        correctCount++;
      }
    });

    setExamScore(correctCount);
    setIsExamCompleted(true);
    
    // Auto-update student name from state
    onUpdateName(studentName);
  };

  const handlePrint = () => {
    window.print();
  };

  const unansweredCount = examQuestions.length - Object.keys(selectedAnswers).length;
  const isPassed = examScore >= 20;

  return (
    <div className="space-y-6">
      {/* Return control header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="text-xs font-mono font-bold text-gray-500 hover:text-[#E30613] flex items-center gap-1 cursor-pointer transition-all"
        >
          <ChevronLeft className="w-4 h-4" /> Вернуться назад
        </button>
        
        {!isExamCompleted && (
          <span className="text-xs font-mono font-bold bg-[#E30613]/10 text-[#E30613] px-3 py-1 rounded border border-[#E30613]/20 uppercase">
            ⚠️ Единая Итоговая Аттестация (30 вопросов)
          </span>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!isExamCompleted ? (
          /* ACTIVE EXAM RUNNER */
          <motion.div
            key="active-comprehensive-exam"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Grid navigations sidebar */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-200 shadow p-4 space-y-4">
              <div className="border-b border-gray-150 pb-3">
                <h3 className="font-extrabold text-[#333] text-sm md:text-base leading-tight">
                  Статус Аттестации
                </h3>
                <p className="text-[10px] text-gray-400 font-mono mt-1 leading-normal">
                  Вам предложено 30 профессиональных вопросов (по 5 из каждого раздела курса). Порог сдачи: 20 правильных ответов.
                </p>
              </div>

              {/* Status metrics bar */}
              <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono">
                <div className="bg-gray-50 p-2 rounded-xl border border-gray-200">
                  <span className="block text-gray-500 text-[9px] uppercase font-bold">Выбрано ответов</span>
                  <span className="block text-base font-black text-[#333] mt-0.5">
                    {Object.keys(selectedAnswers).length} / 30
                  </span>
                </div>
                <div className="bg-amber-50 p-2 rounded-xl border border-amber-200">
                  <span className="block text-amber-800 text-[9px] uppercase font-bold">Осталось решить</span>
                  <span className="block text-base font-black text-amber-700 mt-0.5">
                    {unansweredCount}
                  </span>
                </div>
              </div>

              {/* Question Selection Grid of 30 cells */}
              <div>
                <span className="text-[10px] uppercase font-mono font-bold text-gray-400 block mb-2">
                  Карта вопросов (F1 - F30):
                </span>
                <div className="grid grid-cols-6 gap-2">
                  {Array.from({ length: 30 }).map((_, index) => {
                    const isAnswered = selectedAnswers[index] !== undefined;
                    const isActive = index === currentQuestionIndex;
                    return (
                      <button
                        key={index}
                        onClick={() => setCurrentQuestionIndex(index)}
                        className={`py-2 rounded-lg font-mono text-xs font-black transition-all cursor-pointer border ${
                          isActive
                            ? "bg-[#FFCC00] text-gray-900 border-[#FFCC00] shadow font-black scale-105"
                            : isAnswered
                              ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                              : "bg-gray-50 border-gray-200 text-gray-400"
                        }`}
                      >
                        {index + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Button to submit */}
              <div className="pt-4 border-t border-gray-100">
                <button
                  onClick={handleSubmitExam}
                  className="w-full bg-[#E30613] hover:bg-[#C62828] text-white py-3 rounded-xl font-black text-xs uppercase tracking-wide shadow-md cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-4 h-4" /> Закончить и сдать экзамен
                </button>
                {unansweredCount > 0 && (
                  <p className="text-[9px] text-[#E30613] font-mono mt-1.5 text-center font-bold">
                    ⚠️ Внимание! У вас осталось {unansweredCount} неотвеченных вопросов!
                  </p>
                )}
              </div>
            </div>

            {/* Practical Question View card */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-200 shadow-md p-6 flex flex-col justify-between">
              {examQuestions.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <span className="text-gray-400 font-mono text-xs font-bold">
                      Вопрос {currentQuestionIndex + 1} из 30
                    </span>
                    <span className="text-gray-400 text-xs font-mono font-bold uppercase">
                      Раздел: Сводный экзамен 1С
                    </span>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-gray-900 font-extrabold text-base md:text-lg leading-snug">
                      {examQuestions[currentQuestionIndex].question}
                    </h4>

                    {/* Interactive radio options list */}
                    <div className="space-y-2.5">
                      {examQuestions[currentQuestionIndex].options.map((option, idx) => {
                        const isSelected = selectedAnswers[currentQuestionIndex] === idx;
                        return (
                          <button
                            key={idx}
                            onClick={() => handleSelectOption(idx)}
                            className={`w-full text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-3 ${
                              isSelected
                                ? "bg-[#FFCC00]/10 border-[#FFCC00] text-gray-900 font-bold"
                                : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100/50"
                            }`}
                          >
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              isSelected ? "border-[#E30613] bg-[#E30613]" : "border-gray-300"
                            }`}>
                              {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                            </div>
                            <span className="text-xs md:text-sm">{option}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation controls */}
              <div className="flex justify-between items-center border-t border-gray-100 pt-6 mt-6">
                <button
                  onClick={handlePrev}
                  disabled={currentQuestionIndex === 0}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                    currentQuestionIndex === 0
                      ? "bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed"
                      : "bg-white hover:bg-gray-50 border-gray-300 text-gray-700 active:scale-95"
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" /> Назад
                </button>

                <div className="flex items-center gap-2">
                  {currentQuestionIndex === examQuestions.length - 1 ? (
                    <button
                      onClick={handleSubmitExam}
                      className="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2 rounded-xl text-xs font-black shadow transition-all active:scale-95"
                    >
                      Сдать На Проверку
                    </button>
                  ) : (
                    <button
                      onClick={handleNext}
                      className="bg-gray-800 hover:bg-gray-900 text-white px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                    >
                      Далее <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* EXAM COMPLETED SUMMARY SCREEN & CERTIFICATE WRAPPER */
          <motion.div
            key="exam-completed-diploma"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            {/* Results score card */}
            <div className={`p-6 rounded-2xl border text-center space-y-4 shadow ${
              isPassed 
                ? "bg-emerald-50/20 border-emerald-300 text-emerald-950" 
                : "bg-red-50/20 border-red-300 text-[#E30613]"
            }`}>
              {isPassed ? (
                <div className="space-y-2">
                  <Trophy className="w-16 h-16 text-[#FFCC00] mx-auto animate-bounce" />
                  <h3 className="text-2xl font-black uppercase tracking-tight">Поздравляем! Экзамен успешно сдан</h3>
                  <p className="text-xs text-gray-500 max-w-lg mx-auto font-medium">
                    Вы набрали глубокие академические и практические знания. Сертификационная комиссия 1С:Академии подтверждает вашу высокую экспертность.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <AlertCircle className="w-16 h-16 text-[#E30613] mx-auto" />
                  <h3 className="text-2xl font-black uppercase tracking-tight">Экзамен не сдан</h3>
                  <p className="text-xs text-gray-500 max-w-lg mx-auto font-medium">
                    Вы дали {examScore} правильных ответов из 30. Для прохождения аттестации необходимо набрать минимум 20 правильных ответов (порог 66%). Разберите ошибки, перечитайте теорию и попробуйте еще раз!
                  </p>
                </div>
              )}

              <div className="inline-block bg-white px-6 py-2.5 rounded-full border border-gray-200 text-sm font-black font-mono shadow-inner text-gray-950">
                Результат: <span className={isPassed ? "text-emerald-600" : "text-[#E30613]"}>{examScore}</span> из 30 правильных ответов!
              </div>

              <div className="flex gap-3 justify-center">
                <button
                  onClick={startNewExam}
                  className="bg-gray-800 hover:bg-gray-900 text-white py-2 px-5 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <RefreshCw className="w-4.5 h-4.5" /> Сдать экзамен заново
                </button>
                
                <button
                  onClick={onBack}
                  className="bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 py-2 px-5 rounded-xl font-bold text-xs cursor-pointer transition-all"
                >
                  Вернуться в Лекторий
                </button>
              </div>
            </div>

            {/* CERTIFICATE DISPLAY BOX - ONLY GENERATED ON PASS ENTIRELY */}
            {isPassed && (
              <div className="bg-yellow-50/10 border-4 border-double border-[#FFCC00] rounded-2xl p-4 md:p-8 space-y-6 shadow-2xl relative overflow-hidden bg-white max-w-4xl mx-auto print:border-8 print:p-12 print:shadow-none" id="certificate-print-area">
                {/* Visual background decorative watermarks */}
                <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-[#E30613]/5 rounded-full filter blur-xl select-none" />
                <div className="absolute -top-16 -right-16 w-64 h-64 bg-[#FFCC00]/15 rounded-full filter blur-xl select-none" />

                <div className="border border-[#FFCC00]/40 p-4 md:p-8 rounded-xl space-y-6 text-center select-text relative">
                  
                  {/* Decorative gold logo seal top row */}
                  <div className="flex justify-between items-start">
                    <div className="bg-[#E30613] text-white font-black text-3xl px-4 py-1.5 rounded italic border-2 border-white transform skew-x-[-12deg] shadow">
                      1С
                    </div>
                    
                    <div className="w-16 h-16 rounded-full border-4 border-double border-[#FFCC00] bg-yellow-100 flex items-center justify-center font-black text-[#645A1A] text-[9px] uppercase font-mono tracking-tighter text-center leading-tight">
                      GOLD SEAL
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h1 className="text-[#333] font-black text-2xl md:text-3xl tracking-tight leading-none italic uppercase">
                      АКАДЕМИЧЕСКИЙ СЕРТИФИКАТ
                    </h1>
                    <p className="text-[#333]/60 font-mono text-center text-[10px] md:text-xs font-black tracking-widest uppercase pb-2 border-b border-gray-150 max-w-md mx-auto">
                      1С:Предприятие 8 • Академическая группа
                    </p>
                  </div>

                  {/* Recipient name fields editing dynamic */}
                  <div className="space-y-3 py-4">
                    <p className="text-xs text-gray-500 font-mono">Настоящим официальным решением подтверждается, что</p>
                    
                    {!isEditingName ? (
                      <div className="flex items-center justify-center gap-2 group">
                        <h2 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight underline decoration-yellow-400 decoration-wavy py-1">
                          {studentName}
                        </h2>
                        <button
                          onClick={() => setIsEditingName(true)}
                          className="text-xs text-gray-400 hover:text-[#E30613] underline font-bold cursor-pointer print:hidden"
                        >
                          (изменить имя)
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2 max-w-sm mx-auto print:hidden">
                        <input
                          type="text"
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          placeholder="Ваше имя на латыни или русском..."
                          className="bg-gray-50 text-gray-900 border border-gray-300 rounded-lg p-2 text-sm text-center font-bold w-full focus:outline-none"
                        />
                        <button
                          onClick={() => {
                            setIsEditingName(false);
                            onUpdateName(studentName);
                          }}
                          className="bg-[#E30613] text-white p-2 text-xs rounded-lg font-black cursor-pointer"
                        >
                          Сохранить
                        </button>
                      </div>
                    )}
                    
                    <p className="text-xs text-gray-500 max-w-2xl mx-auto leading-relaxed font-semibold">
                      успешно прошел всестороннюю Итоговую Аттестацию по полному курсу разработки во встроенном языке и администрирования баз данных «1С:Предприятие 8». Проявил глубокие академические и практические профессиональные знания, решив сводную экзаменационную базу из 30 сложнейших тестовых задач на знание СКД, регистров, транзакционных вытеснений и управляемых блокировок.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-gray-100 pt-6">
                    <div className="text-center font-mono">
                      <span className="block text-[9px] uppercase text-gray-400">Результат аттестации</span>
                      <span className="block text-sm font-black text-[#E30613] mt-1">
                        Профессиональный ({examScore} из 30 баллов)
                      </span>
                    </div>
                    
                    <div className="text-center font-mono">
                      <span className="block text-[9px] uppercase text-gray-400">Дата сертификации</span>
                      <span className="block text-sm font-black text-gray-900 mt-1">
                        {new Date().toLocaleDateString("ru-RU")}
                      </span>
                    </div>

                    <div className="text-center font-mono relative">
                      <span className="block text-[9px] uppercase text-gray-400">Ректор 1С:Академии</span>
                      <span className="block text-xs font-black italic text-gray-800 mt-1 leading-none font-serif">
                        Б.Г. Нуралиев
                      </span>
                      {/* Fake handwritten signature */}
                      <span className="absolute left-1/2 -top-2 transform -translate-x-1/2 text-cyan-600 font-serif font-black tracking-widest text-lg opacity-40 select-none print:opacity-60">
                        Nuraliev_Sect_60
                      </span>
                    </div>
                  </div>

                  {/* Print and download action instructions */}
                  <div className="pt-6 border-t border-gray-100 flex justify-center gap-3 print:hidden">
                    <button
                      onClick={handlePrint}
                      className="bg-[#E30613] hover:bg-[#C62828] text-white px-6 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow"
                    >
                      <Printer className="w-4 h-4" /> Распечатать академический диплом
                    </button>
                    
                    <span className="bg-yellow-100 text-[#645A1A] font-mono text-[10px] font-bold px-3 py-2 rounded-lg border border-yellow-300 flex items-center gap-1 select-none">
                      <Sparkles className="w-3.5 h-3.5 text-[#E30613]" /> Данные сохранены в Личном Кабинете
                    </span>
                  </div>

                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
