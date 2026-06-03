import React, { useRef, useState } from "react";
import { Award, Calendar, CheckSquare, Compass, Download, Landmark, Link, Mail, Percent, Printer, Trophy, User } from "lucide-react";
import { StudentProgress, Achievement } from "../types";
import { Lecture } from "../data";

interface ProfileProps {
  progress: StudentProgress;
  lectures: Lecture[];
  onResetProgress: () => void;
  onUpdateName: (name: string) => void;
}

export default function ProfileDashboard({ progress, lectures, onResetProgress, onUpdateName }: ProfileProps) {
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const certificateRef = useRef<HTMLDivElement>(null);

  // Calculate stats
  const totalPages = 60;
  let readPagesCount = 0;
  Object.values(progress.completedPages).forEach((pList) => {
    readPagesCount += pList.length;
  });

  const totalSims = Object.keys(progress.simulatorSubmissions).length;

  const passedLectures = lectures.filter((lecture) => {
    const attempts = progress.testScores[lecture.id] || [];
    return attempts.some((a) => a.score >= 20);
  });

  // Calculate average score of best attempts
  let totalScore = 0;
  let testsCount = 0;
  lectures.forEach((lecture) => {
    const attempts = progress.testScores[lecture.id] || [];
    if (attempts.length > 0) {
      const maxScore = Math.max(...attempts.map((a) => a.score));
      totalScore += maxScore;
      testsCount++;
    }
  });
  const avgPercent = testsCount > 0 ? Math.round((totalScore / (testsCount * 30)) * 100) : 0;

  // Render printable 1C certificate if student has passed at least one test
  const earnsProfessional = passedLectures.length >= 1;
  const earnsSpecialist = passedLectures.length === 6;

  const printCertificate = () => {
    const printContent = certificateRef.current?.innerHTML;
    const originalContent = document.body.innerHTML;
    
    if (printContent) {
      const win = window.open("", "", "width=900,height=650");
      if (win) {
        win.document.open();
        win.document.write(`
          <html>
            <head>
              <title>Печать Сертификата 1С</title>
              <script src="https://cdn.tailwindcss.com"></script>
              <style>
                @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,400&display=swap');
                @media print {
                  body { margin: 0; padding: 0; }
                }
              </style>
            </head>
            <body class="bg-white" onload="window.print(); window.close();">
              <div class="p-8 max-w-[800px] mx-auto border-8 border-yellow-400">
                ${printContent}
              </div>
            </body>
          </html>
        `);
        win.document.close();
      }
    }
  };

  // Achievements definitions
  const achievements: Achievement[] = [
    {
      id: "theorist",
      title: "Аспирант Теории",
      description: "Прочитано не менее 15 параграфов учебника 1С.",
      icon: "BookOpen",
      criteria: "15 пройденных страниц",
      isUnlocked: readPagesCount >= 15
    },
    {
      id: "test_first",
      title: "Первый Шаг",
      description: "Успешно сдан первый теоретический экзамен (более 20 баллов).",
      icon: "Award",
      isUnlocked: earnsProfessional,
      criteria: "1 успешный тест"
    },
    {
      id: "expert_sim",
      title: "Практик Кода",
      description: "Отправлен на проверку хотя бы один билет симулятора Специалиста.",
      icon: "Cpu",
      isUnlocked: totalSims >= 1,
      criteria: "1 симуляция"
    },
    {
      id: "polymath",
      title: "Универсальный Архитектор",
      description: "Все 6 разделов и тестов пройдены со статусом 'Аттестован'.",
      icon: "Trophy",
      isUnlocked: earnsSpecialist,
      criteria: "6 пройденных тестов"
    }
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* 2x2 grid stats dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Pages read */}
        <div className="bg-white border border-gray-200 p-5 rounded-2xl shadow-sm text-center space-y-1">
          <CheckSquare className="w-8 h-8 text-[#E30613] mx-auto animate-pulse" />
          <p className="text-2xl font-black text-gray-800 leading-none">{readPagesCount} / {totalPages}</p>
          <p className="text-xs font-mono font-bold text-gray-400 uppercase">Освоено страниц</p>
        </div>

        {/* Exams Passed */}
        <div className="bg-white border border-gray-200 p-5 rounded-2xl shadow-sm text-center space-y-1">
          <Trophy className="w-8 h-8 text-amber-500 mx-auto" />
          <p className="text-2xl font-black text-gray-800 leading-none">{passedLectures.length} из 6</p>
          <p className="text-xs font-mono font-bold text-gray-400 uppercase">Аттестовано тестов</p>
        </div>

        {/* Average Score */}
        <div className="bg-white border border-gray-200 p-5 rounded-2xl shadow-sm text-center space-y-1">
          <Percent className="w-8 h-8 text-emerald-500 mx-auto" />
          <p className="text-2xl font-black text-gray-800 leading-none">{avgPercent}%</p>
          <p className="text-xs font-mono font-bold text-gray-400 uppercase">Средний балл тестов</p>
        </div>

        {/* Practical Sims submitted */}
        <div className="bg-white border border-gray-200 p-5 rounded-2xl shadow-sm text-center space-y-1">
          <Award className="w-8 h-8 text-indigo-500 mx-auto" />
          <p className="text-2xl font-black text-gray-800 leading-none">{totalSims}</p>
          <p className="text-xs font-mono font-bold text-gray-400 uppercase">Решено симуляций</p>
        </div>
      </div>

      {/* Profile data split */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Achievements sidebar left box */}
        <div className="md:col-span-4 bg-white rounded-2xl border border-gray-200 p-5 space-y-4 shadow">
          <h3 className="text-sm font-mono font-black text-[#E30613] uppercase tracking-widest leading-none pb-2 border-b border-gray-150">
            Медали и Достижения
          </h3>

          <div className="space-y-3">
            {achievements.map((ach) => (
              <div 
                key={ach.id}
                className={`p-3 rounded-xl border flex items-start gap-3 transition-all ${
                  ach.isUnlocked 
                    ? "bg-yellow-50/50 border-[#FFCC00]" 
                    : "bg-gray-50 border-gray-150 opacity-60"
                }`}
              >
                <div className={`p-2 rounded-lg text-white ${
                  ach.isUnlocked ? "bg-[#E30613]" : "bg-gray-400"
                }`}>
                  <Trophy className="w-4 h-4" />
                </div>
                <div className="leading-tight">
                  <p className={`text-xs font-extrabold ${ach.isUnlocked ? "text-gray-900" : "text-gray-500"}`}>
                    {ach.title}
                  </p>
                  <p className="text-[10px] text-gray-500 font-sans mt-0.5 mt-1">
                    {ach.description}
                  </p>
                  <span className="inline-block text-[8px] font-mono font-bold uppercase mt-1 bg-white/80 border text-gray-500 px-1.5 py-0.2 rounded">
                    Цель: {ach.criteria}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-gray-150 mt-4">
            {!showConfirmReset ? (
              <button
                onClick={() => setShowConfirmReset(true)}
                className="w-full bg-rose-50 hover:bg-rose-100 text-[#E30613] py-2 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95 border border-rose-200"
              >
                Сбросить весь прогресс
              </button>
            ) : (
              <div className="bg-rose-50 p-3 rounded-xl border border-rose-200 space-y-2">
                <p className="text-[11px] text-rose-800 leading-tight font-semibold text-center">
                  Вы уверены? Это действие безвозвратно удалит весь прогресс, прочитанные лекции и результаты тестов!
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      onResetProgress();
                      setShowConfirmReset(false);
                    }}
                    className="flex-1 bg-[#E30613] hover:bg-[#c20510] text-[#FFFFFE] py-1.5 px-3 rounded-lg text-xs font-black transition-all cursor-pointer shadow text-center"
                  >
                    Да, удалить
                  </button>
                  <button
                    onClick={() => setShowConfirmReset(false)}
                    className="flex-1 bg-white hover:bg-gray-100 text-gray-700 py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer border border-gray-300 text-center"
                  >
                    Отмена
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic official Printable 1C Certificates right box */}
        <div className="md:col-span-8 bg-white rounded-2xl border border-gray-200 p-6 shadow space-y-6">
          <div className="border-b border-gray-150 pb-3 flex justify-between items-center flex-wrap gap-2">
            <div>
              <h3 className="text-lg font-black text-gray-800">
                Официальные сертификаты 1С
              </h3>
              <p className="text-xs text-gray-500">
                Сдайте тест любой лекции более чем на 20 баллов, чтобы разблокировать сертификат!
              </p>
            </div>

            {earnsProfessional && (
              <button
                onClick={printCertificate}
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white px-4 py-1.5 rounded-lg text-xs font-mono font-bold shadow flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Распечатать / PDF
              </button>
            )}
          </div>

          {earnsProfessional ? (
            /* CERTIFICATE DESIGN CONTAINER FOR EXPORT */
            <div className="space-y-6">
              <div className="bg-[#FFF9E6] p-4 rounded-xl border border-[#FFCC00] space-y-2 max-w-2xl mx-auto">
                <label className="block text-xs font-mono font-bold text-[#645A1A] uppercase">
                  ФИО получателя на сертификате:
                </label>
                <input
                  type="text"
                  value={progress.selectedName}
                  onChange={(e) => onUpdateName(e.target.value)}
                  placeholder="Иванов Иван Иванович"
                  className="w-full bg-white border border-gray-350 rounded-lg p-2 focus:outline-none focus:border-[#E30613] text-gray-800 font-bold text-sm"
                />
                <p className="text-[10px] text-gray-500 leading-none">Введите ваше ФИО, чтобы мгновенно заменить его на сертификате ниже.</p>
              </div>

              <div 
                ref={certificateRef}
                className="bg-[#FFFFFE] p-6 md:p-10 border-8 border-double border-[#FFCC00] shadow-md relative overflow-hidden select-none max-w-2xl mx-auto"
                style={{ fontFamily: "'Playfair Display', serif" }}
                id="printable-license"
              >
                {/* Vintage gold watermark ring in backgrounds */}
                <div className="absolute inset-0 border-2 border-[#E30613] m-2 pointer-events-none" />
                
                {/* Graphic layout frames */}
                <div className="text-center space-y-6 relative z-10">
                  <div className="flex justify-between items-center">
                    <span className="bg-[#E30613] text-[#FFFFFE] font-black text-2xl px-3 py-1 font-sans border border-[#FFFFFE]/20 transform skew-x-[-10deg]">1С</span>
                    <span className="text-xs text-gray-400 font-sans tracking-wide">Рег. номер: 1С-РФ-АКАД-72947-2026</span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-[#333333] font-bold text-3xl md:text-4xl tracking-tight leading-none italic uppercase">
                      Сертификат
                    </h2>
                    <p className="text-[#E30613] text-xs font-mono font-bold tracking-widest uppercase">
                      Авторизованный учебный центр 1С:Предприятие 8
                    </p>
                  </div>

                  <p className="text-gray-500 text-sm italic">
                    Настоящим официально подтверждается, что
                  </p>

                  <div className="border-b-2 border-dashed border-gray-400 pb-1 max-w-md mx-auto">
                    <p className="text-gray-900 font-extrabold text-2xl italic leading-none">
                      {progress.selectedName}
                    </p>
                  </div>

                  <p className="text-gray-500 text-xs italic leading-relaxed max-w-md mx-auto">
                    успешно прошёл полный академический интерактивный лекционный комплекс и аттестационное тестирование по квалификации
                  </p>

                  <div className="space-y-1">
                    <p className="text-gray-900 font-black text-lg md:text-xl uppercase tracking-tight leading-none">
                      1С:ПРОФЕССИОНАЛЬНЫЙ СЛУШАТЕЛЬ ПЛАТФОРМЫ
                    </p>
                    <p className="text-[#645A1A] font-mono text-xs font-bold">
                      Архитектура, Проектирование, Оперативный учет и СКД
                    </p>
                  </div>

                  <div className="flex justify-between items-end pt-6 flex-wrap gap-4 text-left max-w-md mx-auto">
                    <div>
                      <p className="text-[10px] text-gray-400 italic">Руководитель отделения:</p>
                      <p className="text-xs font-black text-gray-800 border-b border-gray-300 pb-0.5">Куликов А. И.</p>
                    </div>

                    {/* Gold Seal emblem */}
                    <div className="flex items-center justify-center">
                      <div className="w-16 h-16 rounded-full border-4 border-amber-400 bg-amber-50 shadow-inner flex flex-col justify-center items-center text-amber-600">
                        <Award className="w-8 h-8" />
                        <span className="text-[7px] font-bold uppercase tracking-wider leading-none mt-0.5">1С ЗОЛОТО</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] text-gray-400 italic">Дата выдачи:</p>
                      <p className="text-xs font-mono font-bold text-gray-850 border-b border-gray-300 pb-0.5">{new Date().toLocaleDateString("ru-RU")}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* LOCKED CARD STATE */
            <div className="text-center p-12 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50">
              <Award className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-sm font-bold text-gray-700">Сертификаты пока не разблокированы</p>
              <p className="text-xs text-gray-400 max-w-md mx-auto mt-1 leading-relaxed">
                Порог преодоления любого теоретического теста — 20 верных ответов из 30. Пройдите любой тест, и ваш сертификат автоматически сформируется!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
