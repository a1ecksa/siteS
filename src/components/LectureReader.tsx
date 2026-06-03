import React, { useState, useEffect } from "react";
import { BookOpen, CheckCircle, ChevronLeft, ChevronRight, PlayCircle, Code2, GraduationCap, Copy, Check, Info, HelpCircle, Sparkles, BookMarked, ThumbsUp } from "lucide-react";
import { Lecture, Page } from "../data";
import { StudentProgress } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { supplementaryLectures } from "../data/supplementaryMaterial";

interface LectureReaderProps {
  lecture: Lecture;
  progress: StudentProgress;
  onPageComplete: (lectureId: number, pageId: number) => void;
  onStartQuiz: () => void;
  onBack: () => void;
  onOpenTutor: (contextText: string) => void;
}

// Configuration of topics, tasks & expected answer keys for each of the 6 lectures
const PRACTICAL_TASKS: Record<number, {
  title: string;
  taskDescription: string;
  startingCode: string;
  expectedPattern: string;
  hint: string;
  solution: string;
  successMessage: string;
}> = {
  1: {
    title: "Оптимизация серверных вызовов в цикле",
    taskDescription: "В клиентской процедуре обхода товаров выполняется обращение к серверу на каждой строке. Это снижает производительность СУБД. Оптимизируйте этот фрагмент, передав сразу весь массив номенклатуры в один оптимизированный серверный метод без контекста: 'ПолучитьДанныеСерверомБезКонтекста(МассивНоменклатуры)'.",
    startingCode: "Для Каждого Стр Из ТоварныйМассив Цикл\n\t// Избегайте вызовов на каждой итерации!\n\t// ВПИСАТЬ КОД СЮДА\nКонецЦикла;",
    expectedPattern: "ПолучитьДанныеСерверомБезКонтекста",
    hint: "Используйте вызов метода: ПолучитьДанныеСерверомБезКонтекста(МассивНоменклатуры) вне или взамен поштучного цикла.",
    solution: "ПолучитьДанныеСерверомБезКонтекста(МассивНоменклатуры)",
    successMessage: "Великолепно! Вы перевели алгоритм на пакетный вызов. Количество сетевых обращений Тонкого клиента к Серверу сократилось с N до 1. Сервер 1С выражает вам благодарность!"
  },
  2: {
    title: "Использование Менеджера Записи регистра сведений",
    taskDescription: "Напишите команду для инициализации менеджера записи периодического регистра сведений 'КурсыВалют'. Сохраните менеджер в переменную 'МенеджерЗаписи'.",
    startingCode: "// Инициализация менеджера записи регистра\nМенеджерЗаписи = // ВПИСАТЬ КОД СЮДА",
    expectedPattern: "РегистрыСведений.КурсыВалют.СоздатьМенеджерЗаписи()",
    hint: "Используйте метод СоздатьМенеджерЗаписи() у коллекции РегистрыСведений.КурсыВалют.",
    solution: "РегистрыСведений.КурсыВалют.СоздатьМенеджерЗаписи();",
    successMessage: "Верно! СоздатьМенеджерЗаписи() позволяет точечно перезаписать или удалить конкретную запись периодического регистра сведений по связке даты и измерения без чтения всего набора записей."
  },
  3: {
    title: "Оптимальный отбор в виртуальной таблице",
    taskDescription: "Вам нужно запросить остатки товаров со склада 'Основной' по виртуальной таблице 'Остатки'. Впишите правильный параметр отбора склада внутрь скобок виртуальной таблицы, исключая неоптимальную фильтрацию ГДЕ.",
    startingCode: "ВЫБРАТЬ Номенклатура, КоличествоОстаток\nИЗ РегистрНакопления.ТоварыНаСкладах.Остатки( // ВПИСАТЬ КОД СЮДА",
    expectedPattern: "Склад = &Склад",
    hint: "Запишите условие Склад = &Склад внутри параметров виртуальной таблицы Остатки. Например: &ДатаОкончания, Склад = &Склад",
    solution: "&МоментВремени, Склад = &Склад) КАК Остатки",
    successMessage: "Идеально! Наложение отбора внутри параметров виртуальной таблицы настраивает СУБД делать точечный Index Seek, экономя гигабайты ОЗУ на серверах СУБД!"
  },
  4: {
    title: "Установка Управляемых Блокировок данных",
    taskDescription: "Декларируйте инициализацию блокировки данных для оперативного учета во время проведения документа. Присвойте объект переменной 'БлокировкаДанных'.",
    startingCode: "// Новая управляемая транзакционная блокировка в BSL\nБлокировкаДанных = // ВПИСАТЬ КОД СЮДА",
    expectedPattern: "Новый БлокировкаДанных",
    hint: "Создайте объект с помощью конструктора: Новый БлокировкаДанных;",
    solution: "Новый БлокировкаДанных;",
    successMessage: "Отлично! С помощью 'Новый БлокировкаДанных' и метода 'Заблокировать()' платформа 1С бронирует товары от фантомных списаний другими пользователями без блокировок SQL-таблиц."
  },
  5: {
    title: "Предотвращение грязного чтения (Черновая Запись)",
    taskDescription: "При вычислении начислений с вытеснением оклада больничным, необходимо сначала записать пустой набор начислений в СУБД, чтобы система пересчитала фактическое время. Впишите BSL команду записи набора 'Движения.Начисления'.",
    startingCode: "// Черновая запись набора начислений перед вызовом вирт. таблиц:\n// ВПИСАТЬ КОД СЮДА",
    expectedPattern: "Движения.Начисления.Записать()",
    hint: "Добавьте вызов метода: Движения.Начисления.Записать();",
    solution: "Движения.Начисления.Записать();",
    successMessage: "Потрясающе! Черновой сброс записей в СУБД позволяет встроенным триггерам 1С на лету посчитать пересечения периодов действия по планам видов расчета до выполнения аналитического запроса!"
  },
  6: {
    title: "Запуск Маршрута Бизнес-Процесса",
    taskDescription: "Вы создали объект Бизнес-процесса в переменной 'БизнесПроцесс'. Напишите команду встроенного языка 1С, которая запускает карту маршрута и генерирует задачи исполнителям.",
    startingCode: "БизнесПроцесс = БизнесПроцессы.СогласованиеДоговора.СоздатьБизнесПроцесс();\nБизнесПроцесс.Договор = СсылкаНаДоговор;\nБизнесПроцесс.Записать();\n\n// Запустите бизнес-процесс:\n// ВПИСАТЬ КОД СЮДА",
    expectedPattern: "БизнесПроцесс.Старт()",
    hint: "Вызовите метод Старт() у созданного объекта бизнес-процесса.",
    solution: "БизнесПроцесс.Старт();",
    successMessage: "Великолепный результат! Метод Старт() активирует логическую схему процесса, находит роли участников и автоматически создает записи Задач в базе данных СУБД."
  }
};

export default function LectureReader({ lecture, progress, onPageComplete, onStartQuiz, onBack, onOpenTutor }: LectureReaderProps) {
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isExtTextExpanded, setIsExtTextExpanded] = useState(false);
  
  // States of the Practice section
  const [showPractice, setShowPractice] = useState(false);
  const [userPracticeCode, setUserPracticeCode] = useState("");
  const [practiceCompleted, setPracticeCompleted] = useState(false);
  const [showPracticeHint, setShowPracticeHint] = useState(false);
  const [practiceFeedback, setPracticeFeedback] = useState("");

  const activePage: Page = lecture.pages[activePageIndex];
  const completedPageIds = progress.completedPages[lecture.id] || [];
  const isCurrentPageCompleted = completedPageIds.includes(activePage.id);

  const practiceTask = PRACTICAL_TASKS[lecture.id];

  useEffect(() => {
    // Reset practice view state when active lecture changes
    setShowPractice(false);
    setUserPracticeCode("");
    setPracticeCompleted(false);
    setShowPracticeHint(false);
    setPracticeFeedback("");
    setActivePageIndex(0);
  }, [lecture.id]);

  useEffect(() => {
    // Scroll to top of content on page/practice view change
    const el = document.getElementById("reader-content-top");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }, [activePageIndex, showPractice]);

  const handleNext = () => {
    if (activePageIndex < lecture.pages.length - 1) {
      setActivePageIndex(activePageIndex + 1);
    } else {
      // Transition to practical assignment
      setShowPractice(true);
    }
  };

  const handlePrev = () => {
    if (showPractice) {
      setShowPractice(false);
    } else if (activePageIndex > 0) {
      setActivePageIndex(activePageIndex - 1);
    }
  };

  const markCompleted = () => {
    onPageComplete(lecture.id, activePage.id);
  };

  const copyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCheckPractice = () => {
    if (!practiceTask) return;
    const cleanInput = userPracticeCode.replace(/\s+/g, "").toLowerCase();
    const cleanPattern = practiceTask.expectedPattern.replace(/\s+/g, "").toLowerCase();

    if (cleanInput.includes(cleanPattern)) {
      setPracticeCompleted(true);
      setPracticeFeedback(practiceTask.successMessage);
    } else {
      setPracticeFeedback("❌ Код не прошел валидацию компилятора. Попробуйте еще раз или воспользуйтесь подсказкой/автозаполнением.");
    }
  };

  const handleAutofill = () => {
    if (!practiceTask) return;
    setUserPracticeCode(practiceTask.solution);
    setPracticeCompleted(true);
    setPracticeFeedback(practiceTask.successMessage);
  };

  // Supplementary textbook text matching the specific lecture
  const expandedMaterial = supplementaryLectures[lecture.id];

  // Percent of current lecture completed
  const lecturePercent = Math.round((completedPageIds.length / lecture.pages.length) * 100);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Sidebar navigation list for the 10 chapters */}
      <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-200 shadow p-4 self-stretch flex flex-col justify-between">
        <div>
          <button
            onClick={onBack}
            className="mb-4 text-xs font-mono font-bold text-gray-500 hover:text-[#E30613] flex items-center gap-1 cursor-pointer transition-all"
          >
            <ChevronLeft className="w-4 h-4" /> Вернуться к списку лекций
          </button>

          <div className="border-b-2 border-yellow-400 pb-3 mb-4">
            <span className="bg-[#FFCC00]/20 text-[#645A1A] font-mono text-[10px] font-bold px-2 py-0.5 rounded uppercase border border-yellow-300">
              Лекция {lecture.id} из 6
            </span>
            <h2 className="text-gray-900 font-extrabold text-lg tracking-tight mt-1 leading-tight">
              {lecture.title}
            </h2>
            <p className="text-xs text-gray-500 mt-1 lines-2">
              {lecture.description}
            </p>
          </div>

          {/* Progress Bar for current lecture */}
          <div className="mb-4 bg-yellow-50 p-2.5 rounded-xl border border-yellow-200/50">
            <div className="flex justify-between items-center text-xs font-mono font-bold mb-1">
              <span className="text-gray-600">Освоение материала:</span>
              <span className="text-[#E30613]">{lecturePercent}%</span>
            </div>
            <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-amber-400 to-[#E30613] h-2 rounded-full transition-all duration-300"
                style={{ width: `${lecturePercent}%` }}
              />
            </div>
          </div>

          {/* List of 10 pages + Practice step */}
          <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
            {lecture.pages.map((page, index) => {
              const isRead = completedPageIds.includes(page.id);
              const isActive = index === activePageIndex && !showPractice;
              return (
                <button
                  key={page.id}
                  onClick={() => {
                    setShowPractice(false);
                    setActivePageIndex(index);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border flex items-start gap-2.5 transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#FFCC00] border-[#FFCC00] text-gray-900 font-bold shadow"
                      : "bg-gray-50 hover:bg-yellow-50/50 border-gray-150 text-gray-700"
                  }`}
                >
                  <div className="mt-0.5">
                    {isRead ? (
                      <CheckCircle className={`w-4 h-4 ${isActive ? "text-gray-900" : "text-emerald-500"}`} />
                    ) : (
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center text-[10px] font-bold font-mono ${
                        isActive ? "border-gray-900 text-gray-900" : "border-gray-300 text-gray-400"
                      }`}>
                        {index + 1}
                      </div>
                    )}
                  </div>
                  <div className="leading-tight">
                    <p className="text-xs font-bold truncate max-w-[200px] sm:max-w-none">{page.title}</p>
                    <p className={`text-[10px] ${isActive ? "text-gray-700" : "text-gray-400"} font-mono mt-0.5 truncate max-w-[200px]`}>
                      {page.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}

            {/* Practical assignment item in the chapter list */}
            {practiceTask && (
              <button
                onClick={() => setShowPractice(true)}
                className={`w-full text-left p-2.5 rounded-xl border flex items-start gap-2.5 transition-all cursor-pointer ${
                  showPractice
                    ? "bg-[#E30613] border-[#E30613] text-white font-bold shadow"
                    : practiceCompleted
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-amber-50 border-amber-200 text-amber-800 animate-pulse"
                }`}
              >
                <div className="mt-0.5">
                  {practiceCompleted ? (
                    <CheckCircle className={`w-4 h-4 ${showPractice ? "text-white" : "text-emerald-500"}`} />
                  ) : (
                    <BookMarked className={`w-4 h-4 ${showPractice ? "text-white" : "text-amber-500"}`} />
                  )}
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-bold">🧪 Практическая работа</p>
                  <p className={`text-[10px] ${showPractice ? "text-white/85" : "text-gray-400"} font-mono mt-0.5`}>
                    Выполнить BSL задание
                  </p>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Start Quiz Action */}
        <div className="mt-4 bg-gray-50 border border-gray-200 p-3 rounded-xl text-center">
          <p className="text-xs font-bold text-gray-700 mb-2">Изучили все {lecture.pages.length} разделов и практику?</p>
          <button
            onClick={onStartQuiz}
            disabled={!practiceCompleted}
            className={`w-full py-2 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 ${
              practiceCompleted
                ? "bg-[#E30613] hover:bg-[#C62828] text-white cursor-pointer"
                : "bg-gray-300 text-gray-500 border border-gray-300 cursor-not-allowed"
            }`}
          >
            <PlayCircle className="w-4.5 h-4.5" /> Сдать Тест Лекции {lecture.id}
          </button>
          {!practiceCompleted ? (
            <p className="text-[9px] text-[#E30613] font-mono mt-1.5 font-bold uppercase tracking-wider">
              Выполните практику, чтобы разблокировать тест!
            </p>
          ) : (
            <p className="text-[9px] text-emerald-600 font-mono mt-1.5 font-bold uppercase tracking-wider">
              Тест разблокирован! (30 вопросов)
            </p>
          )}
        </div>
      </div>

      {/* Main textbook view (slides / pages content) */}
      <div className="lg:col-span-8 space-y-6" id="reader-content-top">
        <AnimatePresence mode="wait">
          {!showPractice ? (
            /* LECTURE SLIDE VIEW PANEL */
            <motion.div
              key="lecture-slides"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              className="space-y-6"
            >
              <div className="bg-white rounded-2xl border border-gray-200 shadow-md p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4 mb-4">
                  <span className="text-gray-400 font-mono text-xs font-semibold">
                    Параграф {activePageIndex + 1} из {lecture.pages.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onOpenTutor(`Я сейчас читаю лекцию "${lecture.title}", параграф "${activePage.title} (${activePage.subtitle})". Объясни подробнее по этой теме.`)}
                      className="bg-[#FFCC00]/10 hover:bg-[#FFCC00]/25 text-gray-800 text-xs font-mono font-bold px-3 py-1.5 rounded-lg border border-[#FFCC00]/40 transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#E30613]" /> Посмотреть в Справочнике БСП
                    </button>
                    
                    {!isCurrentPageCompleted ? (
                      <button
                        onClick={markCompleted}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Прочитано
                      </button>
                    ) : (
                      <span className="bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 select-none">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Изучено
                      </span>
                    )}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePage.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.12 }}
                    className="space-y-4"
                  >
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight leading-tight">
                      {activePage.title}
                    </h3>
                    <p className="text-sm font-bold text-[#E30613] font-mono tracking-wide">
                      — {activePage.subtitle}
                    </p>

                    {/* Text content formatted */}
                    <div className="text-gray-700 leading-relaxed text-sm whitespace-pre-wrap font-sans">
                      {activePage.content}
                    </div>

                    {/* Injected Code block helper */}
                    {activePage.codeExample && (
                      <div className="mt-4 bg-[#1E1E1E] rounded-xl overflow-hidden border border-gray-700 shadow-inner">
                        <div className="bg-[#2D2D30] px-4 py-2 border-b border-gray-800 flex justify-between items-center">
                          <span className="text-xs text-gray-400 font-mono flex items-center gap-1">
                            <Code2 className="w-3.5 h-3.5 text-yellow-400 animate-pulse" /> Листинг встроенного языка 1С
                          </span>
                          <button
                            onClick={() => copyCode(activePage.codeExample || "")}
                            className="text-gray-400 hover:text-white transition-all scale-90"
                            title="Копировать код"
                          >
                            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                          </button>
                        </div>
                        <pre className="p-4 overflow-x-auto text-xs font-mono text-yellow-100">
                          <code>{activePage.codeExample}</code>
                        </pre>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Navigation layout controls */}
                <div className="flex justify-between items-center border-t border-gray-100 pt-6 mt-6">
                  <button
                    onClick={handlePrev}
                    disabled={activePageIndex === 0}
                    className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all flex items-center gap-1 cursor-pointer ${
                      activePageIndex === 0
                        ? "bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed"
                        : "bg-white hover:bg-gray-50 border-gray-300 text-gray-700 active:scale-95"
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" /> Назад
                  </button>

                  <span className="text-xs text-gray-400 font-mono font-bold">
                    Слайд {activePageIndex + 1} / {lecture.pages.length}
                  </span>

                  <button
                    onClick={() => {
                      if (!isCurrentPageCompleted) markCompleted();
                      handleNext();
                    }}
                    className="bg-[#E30613] hover:bg-[#C62828] text-white px-5 py-2 rounded-xl text-sm font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow"
                  >
                    Далее <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Collapsible Supplementary Textbook materials matching 3-3.5 pages of printed paper */}
              {expandedMaterial && (
                <div className="bg-white rounded-2xl border border-gray-200 shadow p-5">
                  <button
                    onClick={() => setIsExtTextExpanded(!isExtTextExpanded)}
                    className="w-full flex items-center justify-between text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="bg-[#E30613]/10 p-2 rounded-lg text-[#E30613]">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-[#333] text-sm md:text-base leading-tight">
                          📘 Углубленные академические материалы по теме
                        </h4>
                        <p className="text-[10px] uppercase font-mono tracking-widest text-[#E30613] mt-0.5 font-bold">
                          {expandedMaterial.wordCountInfo} • НАЖМИТЕ ДЛЯ ОТКРЫТИЯ
                        </p>
                      </div>
                    </div>
                    <span className="text-gray-400 hover:text-gray-600 transition-all text-xs font-mono font-bold bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200">
                      {isExtTextExpanded ? "СВЕРНУТЬ ▲" : "РАЗВЕРНУТЬ ▼"}
                    </span>
                  </button>

                  {isExtTextExpanded && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="border-t border-gray-100 mt-4 pt-4 space-y-6 select-text"
                    >
                      {expandedMaterial.sections.map((sect, sIdx) => (
                        <div key={sIdx} className="space-y-2">
                          <h5 className="font-black text-gray-900 text-sm border-l-4 border-l-[#FFCC00] pl-2">
                            {sect.title}
                          </h5>
                          <p className="text-xs text-gray-600 leading-relaxed font-semibold">
                            {sect.text}
                          </p>
                          {sect.code && (
                            <pre className="bg-gray-900 text-yellow-100 p-3 rounded-xl overflow-x-auto text-[11px] font-mono border border-gray-800">
                              <code>{sect.code}</code>
                            </pre>
                          )}
                        </div>
                      ))}
                    </motion.div>
                  )}
                </div>
              )}
            </motion.div>
          ) : (
            /* SHIFTED LIVE PRACTICAL WORKSPACE PANEL */
            <motion.div
              key="lecture-practice"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              className="space-y-6"
            >
              <div className="bg-white rounded-2xl border-4 border-dashed border-[#E30613] shadow-xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 transform translate-x-12 -translate-y-1 bg-[#E30613] text-white text-[9px] font-mono font-black px-12 py-3 rotate-45">
                  ПРАКТИКА
                </div>

                <div className="flex items-center gap-2 mb-4 border-b border-gray-100 pb-3">
                  <div className="bg-[#E30613] text-white p-2 rounded-xl">
                    <Code2 className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-gray-900 font-extrabold text-base tracking-tight leading-tight">
                      Практический Лабораторный Практикум: {practiceTask?.title}
                    </h3>
                    <p className="text-[10px] uppercase font-mono font-bold text-[#E30613] tracking-widest mt-0.5">
                      Раздел {lecture.id} • Интерактивный компилятор-валидатор 1С
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 border border-gray-200 p-4 rounded-xl text-xs text-gray-700 leading-relaxed font-semibold mb-4">
                  <span className="font-bold text-[#E30613] uppercase block mb-1">Задание:</span>
                  {practiceTask?.taskDescription}
                </div>

                {/* BSL Code Editor box representation */}
                <div className="bg-[#1E1E1E] rounded-xl overflow-hidden border border-gray-800 select-text mb-4">
                  <div className="bg-[#2D2D30] px-4 py-2 border-b border-gray-800 flex justify-between items-center text-xs font-mono text-gray-400">
                    <span>bsl_practicum_validation.bsl</span>
                    <span className="text-amber-500 font-bold">BSL 1C</span>
                  </div>

                  <div className="p-4 font-mono text-xs text-yellow-100 space-y-3">
                    <pre className="text-gray-500 whitespace-pre">
                      {practiceTask?.startingCode.split("// ВПИСАТЬ КОД СЮДА")[0]}
                    </pre>

                    <div className="flex gap-2">
                      <span className="text-yellow-400 animate-pulse select-none font-bold">➔</span>
                      <textarea
                        rows={2}
                        value={userPracticeCode}
                        onChange={(e) => {
                          if (!practiceCompleted) {
                            setUserPracticeCode(e.target.value);
                          }
                        }}
                        disabled={practiceCompleted}
                        placeholder="Введите недостающий фрагмент кода 1С сюда..."
                        className="w-full bg-[#151515] text-amber-200 p-2 text-xs font-mono rounded border border-gray-700 outline-none focus:border-yellow-400 placeholder-gray-600 transition-all font-semibold"
                      />
                    </div>

                    <pre className="text-gray-500 whitespace-pre">
                      {practiceTask?.startingCode.split("// ВПИСАТЬ КОД СЮДА")[1] || ""}
                    </pre>
                  </div>
                </div>

                {/* Practice feedback */}
                {practiceFeedback && (
                  <div className={`p-4 rounded-xl text-xs leading-relaxed mb-4 font-semibold ${
                    practiceCompleted
                      ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                      : "bg-red-50 border border-red-200 text-[#E30613]"
                  }`}>
                    {practiceFeedback}
                  </div>
                )}

                {/* Actions group for checking / hint */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {!practiceCompleted ? (
                      <button
                        onClick={handleCheckPractice}
                        className="bg-[#E30613] hover:bg-[#C62828] text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow cursor-pointer transition-all"
                      >
                        Проверить решение
                      </button>
                    ) : (
                      <span className="bg-emerald-100 border border-emerald-300 text-emerald-800 font-black px-4 py-2 rounded-xl text-xs select-none flex items-center gap-1">
                        <ThumbsUp className="w-4 h-4 text-emerald-600" /> Задание успешно защищено!
                      </span>
                    )}

                    <button
                      onClick={() => setShowPracticeHint(!showPracticeHint)}
                      className="bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-700 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1"
                    >
                      <HelpCircle className="w-4 h-4 text-gray-500" /> Подсказка
                    </button>
                  </div>

                  {!practiceCompleted && (
                    <button
                      onClick={handleAutofill}
                      className="text-[10px] underline uppercase tracking-wider text-gray-400 hover:text-gray-600 font-bold cursor-pointer"
                    >
                      Пропустить (Автозаполнение)
                    </button>
                  )}
                </div>

                {showPracticeHint && (
                  <div className="mt-4 bg-yellow-50 border border-yellow-250 p-3 rounded-lg text-xs text-yellow-800 leading-normal font-medium flex items-start gap-1.5">
                    <Info className="w-4.5 h-4.5 text-yellow-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Шпаргалка:</span> {practiceTask?.hint}
                    </div>
                  </div>
                )}
              </div>

              {/* Practice navigation footer */}
              <div className="flex items-center justify-between">
                <button
                  onClick={handlePrev}
                  className="px-4 py-2 bg-white hover:bg-gray-50 border border-gray-300 rounded-xl text-sm font-bold text-gray-700 cursor-pointer active:scale-95 flex items-center gap-1 transition-all"
                >
                  <ChevronLeft className="w-4 h-4" /> К слайдам лекции
                </button>

                {practiceCompleted && (
                  <button
                    onClick={onStartQuiz}
                    className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white px-6 py-3 rounded-xl text-sm font-black shadow-lg flex items-center gap-2 cursor-pointer transition-all animate-bounce"
                  >
                    Запустить тест Лекции {lecture.id} <GraduationCap className="w-5 h-5 text-white" />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
