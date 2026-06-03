import React, { useState, useEffect } from "react";
import { 
  Award, 
  BookOpen, 
  Bot, 
  ChevronRight, 
  Code2, 
  Compass, 
  Cpu, 
  GraduationCap, 
  HelpCircle, 
  MessageSquare, 
  Sparkles, 
  Trophy, 
  UserCheck 
} from "lucide-react";

import { lectures } from "./data";
import { StudentProgress } from "./types";

import Header from "./components/Header";
import LectureReader from "./components/LectureReader";
import QuizSystem from "./components/QuizSystem";
import ExamSimulator from "./components/ExamSimulator";
import ProfileDashboard from "./components/ProfileDashboard";
import TutorChat from "./components/TutorChat";
import BslDebugger from "./components/BslDebugger";
import ComprehensiveExam from "./components/ComprehensiveExam";
import PracticeModule from "./components/PracticeModule";
import DbQueryAnalyzer from "./components/DbQueryAnalyzer";
import CheatSheet from "./components/CheatSheet";

const LOCAL_STORAGE_KEY = "1c_academic_course_progress_v2";

export default function App() {
  const [progress, setProgress] = useState<StudentProgress>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure defaults if keys are missing from previous versions
        return {
          completedPages: parsed.completedPages || {},
          testScores: parsed.testScores || {},
          simulatorSubmissions: parsed.simulatorSubmissions || {},
          unlockedLectures: parsed.unlockedLectures || [1],
          selectedName: parsed.selectedName || "Абитуриент 1С",
          selectedEmail: parsed.selectedEmail || "candidate@1c.ru",
        };
      } catch (e) {
        // Fallback to default
      }
    }
    return {
      completedPages: {},
      testScores: {},
      simulatorSubmissions: {},
      unlockedLectures: [1],
      selectedName: "Абитуриент 1С",
      selectedEmail: "candidate@1c.ru",
    };
  });

  const [activeTab, setActiveTab] = useState<"welcome" | "lectures" | "practices" | "simulator" | "analyzer" | "profile">("welcome");
  const [selectedLectureId, setSelectedLectureId] = useState<number | null>(null);
  const [isTakingTest, setIsTakingTest] = useState(false);
  const [isTakingComprehensiveExam, setIsTakingComprehensiveExam] = useState(false);
  const [tutorChatOpen, setTutorChatOpen] = useState(false);
  const [initialTutorPrompt, setInitialTutorPrompt] = useState<string>("");
  const [debuggerOpen, setDebuggerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(progress));
  }, [progress]);

  const handleUpdateProfile = (name: string, email: string) => {
    setProgress((prev) => ({
      ...prev,
      selectedName: name,
      selectedEmail: email,
    }));
  };

  const handleResetProgress = () => {
    const resetState = {
      completedPages: {},
      testScores: {},
      simulatorSubmissions: {},
      unlockedLectures: [1],
      selectedName: "Абитуриент 1С",
      selectedEmail: "candidate@1c.ru",
    };
    setProgress(resetState);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(resetState));
    setActiveTab("welcome");
    setSelectedLectureId(null);
    setIsTakingTest(false);
  };

  const handlePageComplete = (lectureId: number, pageId: number) => {
    setProgress((prev) => {
      const completedForLecture = prev.completedPages[lectureId] || [];
      if (completedForLecture.includes(pageId)) return prev;

      return {
        ...prev,
        completedPages: {
          ...prev.completedPages,
          [lectureId]: [...completedForLecture, pageId],
        },
      };
    });
  };

  const handleQuizSubmit = (lectureId: number, score: number) => {
    setProgress((prev) => {
      const attempts = prev.testScores[lectureId] || [];
      const newAttempt = {
        score,
        maxScore: 30,
        date: new Date().toLocaleDateString("ru-RU"),
      };

      const updatedScores = {
        ...prev.testScores,
        [lectureId]: [...attempts, newAttempt],
      };

      // If they passed (>= 20/30), unlock next lecture
      const passed = score >= 20;
      let unlocked = [...prev.unlockedLectures];
      if (passed && lectureId < 6) {
        const nextId = lectureId + 1;
        if (!unlocked.includes(nextId)) {
          unlocked.push(nextId);
        }
      }

      return {
        ...prev,
        testScores: updatedScores,
        unlockedLectures: unlocked,
      };
    });
  };

  const handleSimulationSubmit = (ticketId: string, resultData: any) => {
    setProgress((prev) => ({
      ...prev,
      simulatorSubmissions: {
        ...prev.simulatorSubmissions,
        [ticketId]: resultData,
      },
    }));
  };

  const handleOpenTutorWithContext = (promptText: string) => {
    setInitialTutorPrompt(promptText);
    setTutorChatOpen(true);
  };

  const totalPages = 60;
  let readCount = 0;
  Object.values(progress.completedPages).forEach((p) => {
    if (Array.isArray(p)) {
      readCount += p.length;
    }
  });

  // Calculate average score
  let totalScoreSum = 0;
  let totalTestsCount = 0;
  Object.values(progress.testScores).forEach((attempts: any) => {
    if (Array.isArray(attempts) && attempts.length > 0) {
      const bestAttempt = Math.max(...attempts.map((a: any) => a.score));
      totalScoreSum += bestAttempt;
      totalTestsCount++;
    }
  });
  const avgQuizScore = totalTestsCount > 0 ? Math.round((totalScoreSum / (totalTestsCount * 30)) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#F3F3F3] flex flex-col font-sans text-[#333]">
      {/* 1C Branded Global Header */}
      <Header 
        progress={progress} 
        onUpdateProfile={handleUpdateProfile} 
        activeTab={activeTab}
        setActiveTab={(tab: any) => {
          setActiveTab(tab);
          setSelectedLectureId(null);
          setIsTakingTest(false);
        }}
      />

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 relative">
        {isTakingComprehensiveExam ? (
          <ComprehensiveExam
            progress={progress}
            onUpdateName={(newName) => handleUpdateProfile(newName, progress.selectedEmail)}
            onBack={() => setIsTakingComprehensiveExam(false)}
          />
        ) : (
          <>
            {activeTab === "welcome" && (
              /* CLEAN, MODERN ACADEMY DASHBOARD WITH INTUITIVE CHEVRONS */
              <div className="space-y-6 animate-fade-in">
                {/* Modern minimal greeting & summary card */}
                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row items-stretch justify-between gap-6">
                  <div className="flex-1 space-y-3 flex flex-col justify-center">
                    <div className="flex items-center gap-2">
                      <span className="bg-[#E30613]/5 text-[#E30613] text-[9px] font-mono font-black px-2 py-0.5 rounded border border-[#E30613]/10 uppercase tracking-wider">
                        Официальная подготовка к 1C
                      </span>
                    </div>
                    <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 tracking-tight leading-tight">
                      Рады видеть вас, <span className="text-[#E30613] italic font-black">{progress.selectedName || "Абитуриент"}</span>!
                    </h2>
                    <p className="text-xs text-gray-500 max-w-2xl leading-relaxed font-semibold">
                      Добро пожаловать в компактную единую среду обучения. Здесь вы можете изучить структурированную теорию, запустить реальный симулятор написания программного кода и пройти комплексную финальную аттестацию.
                    </p>
                  </div>

                  {/* Compact statistics tracker with beautiful graphic meters */}
                  <div className="w-full lg:w-80 shrink-0 bg-gray-50 border border-gray-150 rounded-2xl p-4 flex flex-col justify-center">
                    <h4 className="text-[10px] font-mono font-black text-gray-400 uppercase tracking-widest mb-3 text-center">
                      Ваш Академический Прогресс
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-[11px] font-bold text-gray-600 mb-1">
                          <span>Освоенная теория</span>
                          <span>{readCount} / 60 страниц</span>
                        </div>
                        <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-amber-400 h-2 rounded-full transition-all duration-500" 
                            style={{ width: `${(readCount / 60) * 100}%` }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] font-bold text-gray-600 mb-1">
                          <span>Решенные задачи</span>
                          <span>{Object.keys(progress.simulatorSubmissions).length} из 10</span>
                        </div>
                        <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-[#E30613] h-2 rounded-full transition-all duration-500" 
                            style={{ width: `${Math.min(100, (Object.keys(progress.simulatorSubmissions).length / 10) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Simplified Three Steps Section */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Step 1: Lecture textbook and tests */}
                  <div className="bg-white border border-gray-200 hover:border-amber-300 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono font-black text-amber-600 bg-amber-50 uppercase px-2 py-0.5 rounded tracking-wider">
                          Шаг 1: Курс теория
                        </span>
                        <BookOpen className="w-4 h-4 text-amber-500" />
                      </div>
                      <h3 className="text-base font-extrabold text-gray-900 group-hover:text-[#E30613] transition-all">
                        Учебные лекции и тесты
                      </h3>
                      <p className="text-xs text-gray-550 leading-relaxed font-semibold">
                        Изучайте разделы по СКД, управляемым сессиям и регистрам накопления, отвечая на 180 вопросов для самопроверки.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab("lectures")}
                      className="mt-5 w-full bg-gray-50 border border-gray-250 hover:bg-[#E30613] hover:text-white text-gray-700 text-xs font-bold uppercase py-2.5 rounded-xl cursor-pointer transition-all"
                    >
                      Изучать теорию
                    </button>
                  </div>

                  {/* Step 2: Specialist coding editor practice */}
                  <div className="bg-white border border-gray-200 hover:border-red-300 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono font-black text-[#E30613] bg-red-50 uppercase px-2 py-0.5 rounded tracking-wider">
                          Шаг 2: Симулятор
                        </span>
                        <Cpu className="w-4 h-4 text-[#E30613]" />
                      </div>
                      <h3 className="text-base font-extrabold text-gray-900 group-hover:text-[#E30613] transition-all">
                        Конфигурирование
                      </h3>
                      <p className="text-xs text-gray-550 leading-relaxed font-semibold">
                        Решайте билеты реального экзамена «1С:Специалист». Пишите программный код и контролируйте результаты через встроенную автоматику.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab("simulator")}
                      className="mt-5 w-full bg-gray-900 hover:bg-[#E30613] text-white text-xs font-bold uppercase py-2.5 rounded-xl cursor-pointer transition-all"
                    >
                      Решать билеты
                    </button>
                  </div>

                  {/* Step 3: Combined Certification Exam */}
                  <div className="bg-white border border-gray-200 hover:border-emerald-300 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group bg-gradient-to-br from-white to-emerald-50/10">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono font-black text-emerald-600 bg-emerald-50 uppercase px-2 py-0.5 rounded tracking-wider">
                          Шаг 3: Диплом Слушателя
                        </span>
                        <GraduationCap className="w-4 h-4 text-emerald-600" />
                      </div>
                      <h3 className="text-base font-extrabold text-gray-900 group-hover:text-emerald-700 transition-all">
                        Единая аттестация
                      </h3>
                      <p className="text-xs text-gray-550 leading-relaxed font-semibold">
                        Итоговый экзамен из 30 случайных вопросов по всей базе лекций. Наберите 20 баллов, чтобы разблокировать Золотой Диплом Слушателя.
                      </p>
                    </div>
                    <button
                      onClick={() => setIsTakingComprehensiveExam(true)}
                      className="mt-5 w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase py-2.5 rounded-xl cursor-pointer transition-all"
                    >
                      Пройти аттестацию
                    </button>
                  </div>
                </div>

                {/* Real-time BSL Debugger Widget - Sleek, expand-on-demand accordion to save space */}
                <section className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="bg-yellow-100 text-yellow-800 text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded">
                          Пошаговая отладка кодов
                        </span>
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="text-[10px] text-gray-450 font-mono font-medium">BSL И СУБД ИЗНУТРИ</span>
                      </div>
                      <h3 className="text-base font-extrabold text-gray-900">
                        🖥️ Профессиональный интерактивный BSL-Отладчик в реальном времени
                      </h3>
                      <p className="text-xs text-gray-500 leading-relaxed max-w-3xl font-semibold">
                        Визуализируйте транзакционные эксклюзивные блокировки, ОбработкаПроведения документов в оперативном учете и начисление зарплат по шагам. Отследите прохождение SQL-запросов на СУБД.
                      </p>
                    </div>
                    <button
                      onClick={() => setDebuggerOpen(!debuggerOpen)}
                      className="bg-gray-100 border border-gray-350 hover:bg-gray-200 text-gray-800 text-xs font-bold uppercase px-5 py-2.5 rounded-xl cursor-pointer transition-all active:scale-95 shrink-0"
                    >
                      {debuggerOpen ? "Свернуть отладчик" : "Открыть отладчик"}
                    </button>
                  </div>
                  {debuggerOpen && (
                    <div className="mt-5 border-t border-gray-150 pt-5 animate-fade-in">
                      <BslDebugger />
                    </div>
                  )}
                </section>
              </div>
            )}

            {activeTab === "lectures" && (
              <div className="space-y-6">
                {selectedLectureId === null ? (
                  /* LECTURES LIST DASHBOARD MODE WITH THEMED BENTO CARDS */
                  <div className="space-y-6 animate-fade-in">
                    <div>
                      <h2 className="text-2xl font-black text-[#333]">Список учебных разделов курса</h2>
                      <p className="text-xs text-gray-500">
                        Изучайте теоретические материалы разделов в удобном темпе и проходите тесты для самоконтроля.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {lectures.map((lecture) => {
                        const isUnlocked = true;
                        const pagesCompleted = progress.completedPages[lecture.id]?.length || 0;
                        const quizAttempts = progress.testScores[lecture.id] || [];
                        const bestQuizScore = quizAttempts.length > 0 
                          ? Math.max(...quizAttempts.map(a => a.score)) 
                          : null;

                        return (
                          <div 
                            key={lecture.id}
                            className={`p-5 transition-all flex flex-col justify-between min-h-[220px] relative overflow-hidden ${
                              isUnlocked 
                                ? "bg-white border-l-4 border-[#FFCC00] shadow-sm hover:shadow-md border-y border-r border-gray-200" 
                                : "bg-gray-50/70 border-l-4 border-gray-300 shadow-sm opacity-80 cursor-not-allowed select-none border-y border-r border-gray-200"
                            }`}
                          >
                            {/* Progressive overlay for locked states */}
                            {!isUnlocked && (
                              <div className="absolute inset-0 bg-gray-100/50 backdrop-blur-[1px] z-10 flex flex-col items-center justify-center">
                                <Trophy className="w-8 h-8 text-gray-400 mb-1" />
                                <p className="text-[10px] font-mono font-black text-gray-500 uppercase">
                                  Пройдите предыдущий тест
                                </p>
                              </div>
                            )}

                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-xs font-mono">
                                <span className="bg-yellow-100 text-[#333] font-bold px-1.5 py-0.5 rounded text-[10px] uppercase">
                                  Лекция 0{lecture.id}
                                </span>
                                <span className="text-gray-400 font-bold">
                                  {pagesCompleted} / 10 стр
                                </span>
                              </div>

                              <h3 className="font-extrabold text-[#333] text-base tracking-tight leading-snug">
                                {lecture.title}
                              </h3>
                              <p className="text-xs text-gray-500 lines-2 leading-relaxed">
                                {lecture.description}
                              </p>
                            </div>

                            {/* Card bottom score info row */}
                            <div className="flex items-center justify-between border-t border-gray-100 pt-3 mt-3">
                              <div className="text-left">
                                {bestQuizScore !== null ? (
                                  <p className={`text-[10px] font-mono font-bold uppercase leading-none ${
                                    bestQuizScore >= 20 ? "text-emerald-600" : "text-[#E30613]"
                                  }`}>
                                    Лучший тест: {bestQuizScore}/30
                                  </p>
                                ) : (
                                  <p className="text-[10px] font-mono font-bold text-gray-400 uppercase leading-none">
                                    Тест не пройден
                                  </p>
                                )}
                              </div>

                              {isUnlocked ? (
                                <button
                                  onClick={() => setSelectedLectureId(lecture.id)}
                                  className="bg-[#333] hover:bg-[#E30613] text-white px-4 py-1.5 rounded text-xs font-bold transition-all cursor-pointer shadow-sm"
                                >
                                  Изучать
                                </button>
                              ) : (
                                <button
                                  disabled
                                  className="border border-gray-300 px-3 py-1 text-xs font-bold rounded text-gray-400 cursor-not-allowed bg-gray-55"
                                >
                                  Заблокировано
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  /* ACTIVE LECTURE SELECTED READER / QUIZ SWITCHER */
                  <div>
                    {!isTakingTest ? (
                      <LectureReader
                        lecture={lectures.find(l => l.id === selectedLectureId)!}
                        progress={progress}
                        onPageComplete={handlePageComplete}
                        onStartQuiz={() => setIsTakingTest(true)}
                        onBack={() => setSelectedLectureId(null)}
                        onOpenTutor={handleOpenTutorWithContext}
                      />
                    ) : (
                      <QuizSystem
                        lecture={lectures.find(l => l.id === selectedLectureId)!}
                        progress={progress}
                        onQuizSubmit={handleQuizSubmit}
                        onBack={() => setIsTakingTest(false)}
                      />
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === "practices" && (
              <PracticeModule 
                progress={progress}
              />
            )}

            {activeTab === "cheatsheet" && (
              <CheatSheet />
            )}

            {activeTab === "simulator" && (
              <ExamSimulator 
                progress={progress} 
                onSimulationSubmit={handleSimulationSubmit} 
              />
            )}

            {activeTab === "analyzer" && (
              <DbQueryAnalyzer />
            )}

            {activeTab === "profile" && (
              <ProfileDashboard 
                progress={progress} 
                lectures={lectures} 
                onResetProgress={handleResetProgress}
                onUpdateName={(newName) => {
                  setProgress(prev => ({ ...prev, selectedName: newName }));
                }}
              />
            )}
          </>
        )}
      </main>

      {/* Floating Messenger Helper Tab Toggle button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setTutorChatOpen(!tutorChatOpen)}
          className="bg-white hover:bg-gray-50 border-4 border-[#E30613] text-gray-900 font-extrabold px-4 py-2.5 rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer text-xs md:text-sm"
          id="ask-tutor-float-btn"
        >
          <BookOpen className="w-5 h-5 text-[#E30613] animate-pulse" />
          Справочник БСП
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full border border-white animate-ping absolute -top-1 -right-1" />
        </button>
      </div>

      {/* Persistent slide-out chatbot helper drawer */}
      <TutorChat
        progress={progress}
        activeLectureId={selectedLectureId || undefined}
        initialPromptOverride={initialTutorPrompt || undefined}
        onClearOverride={() => setInitialTutorPrompt("")}
        isOpen={tutorChatOpen}
        onClose={() => setTutorChatOpen(false)}
      />

      {/* Standard Footer */}
      <footer className="h-4 bg-white border-t border-gray-150 shrink-0 select-none" />
    </div>
  );
}
