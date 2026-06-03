import React, { useState, useRef, useEffect } from "react";
import { Send, FileText, Bookmark, Search, User, Trash2, X, HelpCircle, BookOpen, Key, AlertCircle } from "lucide-react";
import { StudentProgress } from "../types";

interface TutorChatProps {
  progress: StudentProgress;
  activeLectureId?: number;
  activePageId?: number;
  initialPromptOverride?: string;
  onClearOverride?: () => void;
  isOpen: boolean;
  onClose: () => void;
}

interface Article {
  title: string;
  category: string;
  keywords: string[];
  content: string;
  codeSnippet?: string;
}

const ARTICLES_WIKI: Article[] = [
  {
    title: "Директива &НаСервереБезКонтекста",
    category: "Стандарты форм",
    keywords: ["сервер", "контекст", "безконтекста", "форма"],
    content: "Используется для расчетных алгоритмов, которым не требуются данные всей формы. Отсутствие передачи контекста минимизирует сетевой трафик между тонким клиентом и сервером 1С. Изменять реквизиты формы напрямую внутри этой процедуры нельзя.",
    codeSnippet: `&НаСервереБезКонтекста
Функция ВычислитьКоэффициент(Знач Параметр)
	// Только чистые вычисления по базе данных
	Возврат ВалютаКурс * 1.2;
КонецФункции`
  },
  {
    title: "Установка Управляемой Блокировки",
    category: "Транзакции и блокировки",
    keywords: ["блокировка", "остатки", "исключительный"],
    content: "Устанавливается до выполнения запроса с остатками для исключения гонки транзакций (Race Condition). Защищает данные от считывания параллельными сеансами проведения во время проведения текущего документа.",
    codeSnippet: `Блокировка = Новый БлокировкаДанных;
ЭлементБлок = Блокировка.Добавить("РегистрНакопления.ОстаткиТоваров");
ЭлементБлок.УстановитьЗначение("Склад", ПараметрСклад);
ЭлементБлок.Режим = РежимБлокировкиДанных.Исключительный;
Блокировка.Заблокировать();`
  },
  {
    title: "Регистры Расчета и Сложный Период",
    category: "Сложные расчеты",
    keywords: ["начисление", "расчет", "вытеснение", "период"],
    content: "Регистры расчета используют Период действия и таблицы Вытеснения (например, Оклад вытесняется Больничным или Отпуском). Платформа на лету рассчитывает ФактическийПериодДействия при правильной записи пустого набора перед вызовом виртуальных таблиц.",
    codeSnippet: `Движения.Начисления.Записывать = Истина;
Движения.Начисления.Записать(); // Расчет фактического времени в СУБД`
  },
  {
    title: "Запросы в циклах (Критическая ошибка)",
    category: "Быстродействие СУБД",
    keywords: ["запрос", "цикл", "ошибка", "оптимизация"],
    content: "Строго запрещено ГОСТом 1С выполнять SQL-запросы к СУБД внутри циклов (Для Каждого... Цикл). Каждый запрос порождает сетевое соединение и перестройку планера. Выносите запросы ДО цикла, передавая массив параметров пакетом через менеджеры.",
    codeSnippet: `// Оптимальный вариант:
Запрос = Новый Запрос;
Запрос.Текст = "ВЫБРАТЬ Ссылка, Цена ИЗ РегистрСведений.Цены ГДЕ Номенклатура В (&МассивНоменклатуры)";
Запрос.УстановитьПараметр("МассивНоменклатуры", РанееПодготовленныйМассив);`
  },
  {
    title: "Менеджер Временных Таблиц",
    category: "Запросы СКД",
    keywords: ["временный", "таблица", "менеджер", "вт"],
    content: "Используется для связывания результатов нескольких различных запросов. Позволяет повторно использовать временную таблицу СУБД без повторного вычисления из исходных тяжелых таблиц.",
    codeSnippet: `Запрос = Новый Запрос;
Запрос.МенеджерВременныхТаблиц = Новый МенеджерВременныхТаблиц;
// Далее пишем запрос помещения ПОМЕСТИТЬ ВТ_Товары`
  },
  {
    title: "Программный отбор Динамического Списка",
    category: "Интерфейсные решения",
    keywords: ["отбор", "список", "программно", "компоновка"],
    content: "Позволяет динамически фильтровать табличные данные документов на сервере БД. Исключает ручной перебор строк, перенося условие WHERE на уровень оптимизатора SQL.",
    codeSnippet: `Элемент = Список.Отбор.Элементы.Добавить(Тип("ЭлементОтбораКомпоновкиДанных"));
Элемент.ЛевоеЗначение = Новый ПолеКомпоновкиДанных("Контрагент");
Элемент.ВидСравнения = ВидСравненияКомпоновкиДанных.Равно;
Элемент.ПравоеЗначение = НужныйКонтрагент;
Элемент.Использование = Истина;`
  }
];

export default function TutorChat({ 
  progress, 
  activeLectureId, 
  activePageId, 
  initialPromptOverride, 
  onClearOverride,
  isOpen,
  onClose
}: TutorChatProps) {
  const [messages, setMessages] = useState<Array<{ id: string; role: "system" | "user" | "guide"; text: string; article?: Article }>>([
    {
      id: "welcome",
      role: "guide",
      text: "Приветствую! Я компактный интерактивный Справочник по стандартам прикладных механизмов платформы 1С:Предприятие.\n\n Выберите интересующую тематику внизу или напишите ключевое слово (например, 'Блокировка' или 'Контекст') для мгновенного поиска по кодификатору БСП."
    }
  ]);
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialPromptOverride) {
      handleSearch(initialPromptOverride);
      if (onClearOverride) onClearOverride();
    }
  }, [initialPromptOverride]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSearch = (textToSearch?: string) => {
    const query = (textToSearch || inputText).trim().toLowerCase();
    if (!query) return;

    if (!textToSearch) setInputText("");

    const userMessage = {
      id: Math.random().toString(),
      role: "user" as const,
      text: textToSearch || inputText
    };

    setMessages(prev => [...prev, userMessage]);

    // Search inside static encyclopedia
    const matched = ARTICLES_WIKI.find(art => 
      art.title.toLowerCase().includes(query) || 
      art.category.toLowerCase().includes(query) || 
      art.keywords.some(kw => query.includes(kw) || kw.includes(query))
    );

    setTimeout(() => {
      if (matched) {
        setMessages(prev => [
          ...prev,
          {
            id: Math.random().toString(),
            role: "guide" as const,
            text: `Найдена справочная статья: **${matched.title}** (${matched.category})\n\n${matched.content}`,
            article: matched
          }
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          {
            id: Math.random().toString(),
            role: "guide" as const,
            text: `По запросу «${userMessage.text}» совпадений в кодификаторе не найдено.\n\nПопробуйте кликнуть по быстрым категориям ниже для выгрузки эталонных шаблонов BSL.`
          }
        ]);
      }
    }, 200);
  };

  const handleClear = () => {
    setMessages([
      {
        id: "welcome",
        role: "guide",
        text: "Справочник очищен. Чем могу помочь по стандартам транзакций и БСП?"
      }
    ]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed right-0 top-0 bottom-0 w-full sm:w-[450px] bg-white border-l border-gray-200 h-full shadow-2xl z-50 flex flex-col animate-slide-in">
      {/* Title Bar */}
      <div className="bg-[#FFCC00] border-b-4 border-[#E30613] px-4 py-3.5 flex items-center justify-between text-gray-900 select-none">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#E30613]" />
          <div>
            <h3 className="font-extrabold text-xs leading-none text-gray-950 uppercase tracking-tight">Справочник Синтаксиса и БСП</h3>
            <p className="text-[9px] font-semibold text-gray-600 font-mono uppercase mt-1">Офлайн Сводка Стандартов Разработки 1С</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleClear}
            className="p-1.5 hover:bg-black/10 rounded-lg text-gray-800 hover:text-red-700 transition-all cursor-pointer"
            title="Очистить историю запросов"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-black/10 rounded-lg text-gray-800 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 flex flex-col">
        {messages.map((m) => {
          const isUser = m.role === "user";
          return (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}
            >
              <div className={`p-1.5 rounded-lg text-white shrink-0 bg-gray-600 text-xs font-bold ${!isUser && "bg-[#E30613]"}`}>
                {isUser ? "Вы" : "БСП"}
              </div>

              <div className="space-y-1.5 max-w-[85%] flex-1">
                <div className={`px-3.5 py-2.5 rounded-xl shadow-sm text-xs leading-relaxed border whitespace-pre-wrap ${
                  isUser 
                    ? "bg-yellow-50 border-yellow-250 text-gray-800" 
                    : "bg-white border-gray-150 text-gray-800 font-sans"
                }`}>
                  {m.text}

                  {m.article?.codeSnippet && (
                    <div className="mt-3.5 border-t border-gray-150 pt-3">
                      <p className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-wider mb-1.5">Пример листинга встроенного кода:</p>
                      <pre className="bg-[#1A1A1A] text-[#12C889] p-3 rounded-lg overflow-x-auto text-[10.5px] font-mono leading-tight whitespace-pre font-mono border border-gray-900">
                        {m.article.codeSnippet}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Search Input bar */}
      <div className="bg-white border-t p-3 space-y-3 shrink-0">
        <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-thin select-none">
          {ARTICLES_WIKI.map((art, idx) => (
            <button
              key={idx}
              onClick={() => handleSearch(art.title)}
              className="bg-yellow-50 hover:bg-yellow-100 border border-yellow-250 text-yellow-800 text-[9.5px] font-mono font-bold py-1 px-2 rounded-lg shrink-0 transition-all cursor-pointer"
            >
              🔍 {art.title}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Что вы хотите найти? Например: Блокировка..."
            className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#E30613] text-gray-800"
          />
          <button
            onClick={() => handleSearch()}
            className="bg-gray-900 hover:bg-[#E30613] text-white px-3 rounded-xl transition-all font-bold text-xs flex items-center justify-center cursor-pointer"
          >
            Искать
          </button>
        </div>
      </div>
    </div>
  );
}
