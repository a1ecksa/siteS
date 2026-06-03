import React, { useState } from "react";
import { Search, Code, CheckSquare, Bookmark, Copy, BookOpen, Layers, Zap, Info, FileText, CheckCircle } from "lucide-react";

interface CheatItem {
  id: string;
  title: string;
  category: "syntax" | "methodology" | "sql" | "bsp";
  description: string;
  code: string;
  keywords: string[];
}

const CHEATS_DATA: CheatItem[] = [
  {
    id: "lock_1c",
    title: "Исключительная управляемая блокировка",
    category: "methodology",
    description: "Стандартная блокировка остатков регистра перед запросом в обработчике проведения документа.",
    code: `// Создание блокировки для защиты данных от конкурентного считывания
Блокировка = Новый БлокировкаДанных;
ЭлементБлокировки = Блокировка.Добавить("РегистрНакопления.ОстаткиТоваров");
ЭлементБлокировки.УстановитьЗначение("Склад", ЭтотОбъект.Склад);
// Выгрузка из табличной части для блокирования только нужных товаров
ЭлементБлокировки.ИсточникДанных = ЭтотОбъект.Товары;
ЭлементБлокировки.ИспользоватьИзИсточникаДанных("Номенклатура", "Номенклатура");
Блокировка.Заблокировать();`,
    keywords: ["накопление", "блокировка", "остатки", "склад"]
  },
  {
    id: "query_temp_table",
    title: "Запрос со временной таблицей (ВТ) и индексом",
    category: "syntax",
    description: "Оптимальное извлечение данных из табличной части во временную таблицу в СУБД с индексом.",
    code: `Запрос = Новый Запрос;
Запрос.Текст = 
    "ВЫБРАТЬ
    |	ДокТовары.Номенклатура КАК Номенклатура,
    |	СУММА(ДокТовары.Количество) КАК Количество
    |ПОМЕСТИТЬ ВТ_Товары
    |ИЗ
    |	Документ.РасходнаяНакладная.Товары КАК ДокТовары
    |ГДЕ
    |	ДокТовары.Ссылка = &Ссылка
    |ГРУППИРОВАТЬ ПО
    |	ДокТовары.Номенклатура
    |ИНДЕКСИРОВАТЬ ПО
    |	Номенклатура";
    
Запрос.УстановитьПараметр("Ссылка", ЭтотОбъект.Ссылка);`,
    keywords: ["запрос", "вт", "временная", "индекс", "поместить"]
  },
  {
    id: "bsp_print",
    title: "Регистрация печатной формы в БСП",
    category: "bsp",
    description: "Шаблон описания процедуры экспорта настроек печати в соответствии с требованиями БСП (Библиотека Стандартных Подсистем).",
    code: `// В модуле менеджера объекта (документа или справочника)
Функция СведенияОВнешнейПечатнойФорме() Экспорт
	ПараметрыРегистрации = ДополнительныеОтчетыИОбработки.СведенияОВнешнейОбработке("2.2.2.3");
	ПараметрыРегистрации.Вид = ДополнительныеОтчетыИОбработкиКлиентСервер.ВидОбработкиПечатнаяФорма();
	ПараметрыРегистрации.Наименование = "Печатный бланк документа Накладная";
	
	НоваяКоманда = ПараметрыРегистрации.Команды.Добавить();
	НоваяКоманда.Представление = "Печать накладной";
	НоваяКоманда.Идентификатор = "МакетНакладной";
	НоваяКоманда.Использование = ДополнительныеОтчетыИОбработкиКлиентСервер.ТипВызоваВызовСерверногоМетода();
	
	Возврат ПараметрыРегистрации;
КонецФункции`,
    keywords: ["печать", "форма", "бсп", "команда", "внешняя"]
  },
  {
    id: "sql_mapping_ref",
    title: "Маппинг справочников в СУБД",
    category: "sql",
    description: "Как транслируются прикладные справочники платформы в физические таблицы SQL.",
    code: `-- Прикладной тип: Справочник.Контрагенты
-- SQL-таблица: _Reference12 (порядковый номер зависит от конфигурации)
SELECT 
    _IDRRef AS Ссылка_Binary16,
    _Marked AS ПометкаУдаления_0x00_или_0x01,
    _Code AS КодСтрокаИлиДробь,
    _Description AS Наименование_Nvarchar,
    _Fld45RRef AS Реквизит_ЮрАдрес_Binary16
FROM 
    _Reference12 WITH (NOLOCK)
WHERE 
    _Marked = 0x00; -- Выборка только активных контрагентов`,
    keywords: ["sql", "субд", "справочник", "код", "таблица"]
  },
  {
    id: "server_call_no_context",
    title: "Серверный вызов без контекста формы",
    category: "syntax",
    description: "Использование легковесного вызова сервера с клиента без передачи тяжелого XML-состояния формы.",
    code: `&НаКлиенте
Процедура КомандаВыполнитьРасчет(Команда)
	Сумма = РассчитатьСуммуНаСервере(Цена, Количество);
КонецПроцедуры

&НаСервереБезКонтекста
Функция РассчитатьСуммуНаСервере(Знач Цена, Знач Количество)
	// Контекст формы здесь недоступен (Объект, Элементы — отсутствуют в памяти)
	Возврат Цена * Количество;
КонецФункции`,
    keywords: ["сервер", "безконтекста", "клиент", "функция", "форма"]
  },
  {
    id: "transaction_explicit",
    title: "Явное управление транзакцией",
    category: "syntax",
    description: "Безопасное создание изолированной транзакции с обработкой ошибок и гарантированным откатом.",
    code: `НачатьТранзакцию(РежимБлокировкиДанных.Управляемый);
Попытка
	// Модификация данных в базе
	ДокументОбъект = СсылкаНаДокумент.ПолучитьОбъект();
	ДокументОбъект.Записать(РежимЗаписиДокумента.Проведение);
	
	ЗафиксироватьТранзакцию();
Исключение
	ОтменитьТранзакцию();
	ЗаписатьЛогОшибки(ОписаниеОшибки());
	ВызватьИсключение "Транзакция проведения прервана из-за внутренней ошибки СУБД!";
КонецПопытки;`,
    keywords: ["транзакция", "начать", "попытка", "исключение", "откат"]
  },
  {
    id: "sql_mapping_accum",
    title: "Маппинг регистров накопления в СУБД",
    category: "sql",
    description: "Физическая структура таблиц движений и итогов для регистров остатков в СУБД.",
    code: `-- Таблица движений регистра ОстаткиТоваров: _AccumReg45
-- Таблица итогов (свернутый кэш на конец месяца): _AccumRegTotals45
SELECT 
    I._Fld88RRef AS Товар_Binary,
    I._Fld89_Balance AS КоличествоОстаток
FROM 
    _AccumRegTotals45 I WITH (NOLOCK)
WHERE 
    I._Period = '2026-06-01 00:00:00' 
    AND I._Fld90RRef = 0x80d500155d010c0e; -- Идентификатор конкретного Склада`,
    keywords: ["sql", "движения", "итоги", "период", "накопление"]
  },
  {
    id: "bsp_notification",
    title: "Вывод всплывающего уведомления (БСП)",
    category: "bsp",
    description: "Кроссплатформенный вывод оповещения пользователя в правом нижнем углу интерфейса.",
    code: `&НаКлиенте
Процедура ОповеститьОбУспехе()
	// Уведомление пользователя через системный API
	ПоказатьОповещениеПользователя(
		"Аттестация Пройдена!",
		"https://1c_academic_course.ru",
		"Новый статус: Профессионал 1С",
		БиблиотекаКартинок.Информация
	);
КонецПроцедуры`,
    keywords: ["уведомление", "оповещение", "клиент", "информация"]
  }
];

const AUDIT_CHECKLIST_ITEMS = [
  { id: "c1", text: "Все SQL-запросы вынесены из циклов", desc: "Никаких запросов в теле циклов 'Для Каждого', 'Пока'." },
  { id: "c2", text: "БлокировкаДанных ставится строго ДО запроса", desc: "Предотвращает чтение 'грязных' данных другими транзакциями." },
  { id: "c3", text: "Установлена директива &НаСервереБезКонтекста", desc: "Для любых функций формы, не требующих полного реквизитного контекста." },
  { id: "c4", text: "Количество проверяется на свободный остаток", desc: "Контроль отрицательных остатков ТМЦ на складах при проведении." },
  { id: "c5", text: "Наборы записей движения очищаются или записываются", desc: "Запись пустых наборов для расчетов перед виртуальной таблицей." },
  { id: "c6", text: "Индексация Временных Таблиц при слияниях (JOIN)", desc: "Помещение ИНДЕКСИРОВАТЬ ПО в конце временных таблиц при слияниях." },
  { id: "c7", text: "Использование WITH (NOLOCK) в ручных SQL-запросах", desc: "Исключение блокировок блокирующего чтения в СУБД MS SQL." }
];

export default function CheatSheet() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "syntax" | "methodology" | "sql" | "bsp">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [checkedAudit, setCheckedAudit] = useState<Record<string, boolean>>(() => {
    return AUDIT_CHECKLIST_ITEMS.reduce((acc, item) => ({ ...acc, [item.id]: false }), {});
  });

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleToggleCheck = (id: string) => {
    setCheckedAudit(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredCheats = CHEATS_DATA.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.keywords.some(kw => kw.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesTab = activeTab === "all" || item.category === activeTab;
    return matchesSearch && matchesTab;
  });

  const completedChecksCount = Object.values(checkedAudit).filter(Boolean).length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner and INTRO */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <span className="bg-[#E30613] text-white text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded">
            СПРАВОЧНИК ГОСТ 1С
          </span>
          <span className="text-xs text-gray-400 font-bold font-mono">СТАТИЧЕСКАЯ ШПАРАГЛКА</span>
        </div>
        <h2 className="text-xl font-extrabold text-[#333]">
          📒 Экспертные Шпаргалки По Кодификатору и Стандартам 1С
        </h2>
        <p className="text-xs text-gray-550 mt-1 leading-relaxed font-semibold">
          Быстрый доступ к паттернам кода BSL, трансляциям в таблицы SQL и требованиям оптимизации фирмы «1С». Используйте готовую шпаргалку для самоподготовки к аттестации «1С:Специалист». Скопируйте нужный шаблон кода в один клик.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Cheat sheets list and search */}
        <div className="lg:col-span-8 space-y-4">
          {/* Controls Bar */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4.5 shadow-sm space-y-3.5">
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Быстрый поиск по ключевым словам: блокировка, sql, сервер..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#E30613] text-gray-800"
                />
              </div>

              {/* Tabs */}
              <div className="flex gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-thin select-none">
                <button
                  onClick={() => setActiveTab("all")}
                  className={`text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-all cursor-pointer shrink-0 ${
                    activeTab === "all"
                      ? "bg-gray-900 border-gray-900 text-white"
                      : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  Все ({CHEATS_DATA.length})
                </button>
                <button
                  onClick={() => setActiveTab("syntax")}
                  className={`text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-all cursor-pointer shrink-0 ${
                    activeTab === "syntax"
                      ? "bg-gray-900 border-gray-900 text-white"
                      : "bg-gray-50 border-gray-200 text-gray-650 hover:bg-gray-100"
                  }`}
                >
                  Синтаксис
                </button>
                <button
                  onClick={() => setActiveTab("methodology")}
                  className={`text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-all cursor-pointer shrink-0 ${
                    activeTab === "methodology"
                      ? "bg-gray-900 border-gray-900 text-white"
                      : "bg-gray-50 border-gray-200 text-gray-655 hover:bg-gray-100"
                  }`}
                >
                  Методики
                </button>
                <button
                  onClick={() => setActiveTab("sql")}
                  className={`text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-all cursor-pointer shrink-0 ${
                    activeTab === "sql"
                      ? "bg-gray-900 border-gray-900 text-white"
                      : "bg-gray-50 border-gray-200 text-gray-655 hover:bg-gray-100"
                  }`}
                >
                  SQL маппинг
                </button>
                <button
                  onClick={() => setActiveTab("bsp")}
                  className={`text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-all cursor-pointer shrink-0 ${
                    activeTab === "bsp"
                      ? "bg-gray-900 border-gray-900 text-white"
                      : "bg-gray-50 border-gray-200 text-gray-655 hover:bg-gray-100"
                  }`}
                >
                  БСП стандарты
                </button>
              </div>
            </div>
          </div>

          {/* Cards grid */}
          <div className="space-y-4">
            {filteredCheats.map((cheat) => (
              <div key={cheat.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col group">
                {/* Header of card */}
                <div className="bg-gray-50 border-b border-gray-150 px-5 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`text-[8.5px] font-bold font-mono px-2 py-0.5 rounded uppercase ${
                      cheat.category === "syntax" ? "bg-blue-50 border border-blue-200 text-blue-700" :
                      cheat.category === "methodology" ? "bg-amber-50 border border-amber-200 text-amber-700" :
                      cheat.category === "sql" ? "bg-purple-50 border border-purple-200 text-purple-700" :
                      "bg-emerald-50 border border-emerald-200 text-emerald-700"
                    }`}>
                      {cheat.category === "syntax" ? "Синтаксис" :
                       cheat.category === "methodology" ? "Методика 1С" :
                       cheat.category === "sql" ? "СУБД / SQL" :
                       "БСП Стандарт"}
                    </span>
                    <h3 className="text-xs font-black text-gray-805 group-hover:text-[#E30613] transition-all">
                      {cheat.title}
                    </h3>
                  </div>

                  <button
                    onClick={() => handleCopy(cheat.id, cheat.code)}
                    className="p-1.5 bg-white hover:bg-gray-100 text-gray-500 hover:text-gray-900 rounded-lg border border-gray-200 transition-all cursor-pointer text-[10.5px] font-bold flex items-center gap-1"
                  >
                    {copiedId === cheat.id ? (
                      <>
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                        Скопировано!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-gray-400" />
                        Копировать
                      </>
                    )}
                  </button>
                </div>

                {/* Description and code */}
                <div className="p-5 space-y-3">
                  <p className="text-[11.5px] text-gray-500 font-semibold leading-relaxed">
                    {cheat.description}
                  </p>

                  <div className="bg-[#1A1A1A] border border-gray-900 rounded-xl overflow-hidden shadow-inner relative">
                    <pre className="p-4 text-emerald-400 text-[11px] font-mono leading-relaxed overflow-x-auto whitespace-pre font-mono">
                      <code>{cheat.code}</code>
                    </pre>
                  </div>
                </div>
              </div>
            ))}

            {filteredCheats.length === 0 && (
              <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-gray-405 space-y-1">
                <Info className="w-8 h-8 text-gray-300 mx-auto" />
                <h4 className="font-bold text-xs text-gray-700">Ничего не найдено</h4>
                <p className="text-[11px]">Попробуйте сбросить запрос или кликнуть по другой вкладке.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Audit Checklist */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-1.5 border-b border-gray-150 pb-2">
              <CheckSquare className="w-4 h-4 text-[#E30613]" />
              <h3 className="text-xs font-mono font-black text-gray-400 uppercase tracking-widest">
                Чек-лист Аудита Кода
              </h3>
            </div>

            <p className="text-[11px] text-gray-500 leading-normal font-semibold">
              Используйте этот интерактивный список правил перед компиляцией и сдачей любого аттестационного билета. Проверьте свой код вручную:
            </p>

            <div className="space-y-3">
              {AUDIT_CHECKLIST_ITEMS.map((item) => {
                const isChecked = checkedAudit[item.id];
                return (
                  <button
                    key={item.id}
                    onClick={() => handleToggleCheck(item.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                      isChecked
                        ? "bg-emerald-50/50 border-emerald-300 text-emerald-950"
                        : "bg-gray-50 hover:bg-gray-100/50 border-gray-200 text-gray-700"
                    }`}
                  >
                    <div className={`h-4.5 w-4.5 rounded border mt-0.5 flex items-center justify-center shrink-0 transition-all ${
                      isChecked ? "bg-emerald-500 border-emerald-500 text-white" : "bg-white border-gray-300 text-transparent"
                    }`}>
                      ✓
                    </div>
                    <div>
                      <h4 className={`text-xs font-bold leading-tight ${isChecked ? "line-through text-emerald-800" : "text-gray-900"}`}>
                        {item.text}
                      </h4>
                      <p className="text-[10px] text-gray-400 font-medium leading-tight mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Checklist progress bar */}
            <div className="bg-gray-50 border border-gray-150 rounded-xl p-3.5 space-y-1.5">
              <div className="flex justify-between items-center text-[10.5px] font-bold text-gray-600">
                <span>Прогресс готовности</span>
                <span className="font-mono text-[#E30613]">
                  {completedChecksCount} из {AUDIT_CHECKLIST_ITEMS.length} ({Math.round((completedChecksCount / AUDIT_CHECKLIST_ITEMS.length) * 100)}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full transition-all duration-300" 
                  style={{ width: `${(completedChecksCount / AUDIT_CHECKLIST_ITEMS.length) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick exam tip card */}
          <div className="bg-gray-900 text-gray-300 rounded-2xl p-5 space-y-3.5 shadow-md border border-gray-800 font-sans">
            <h4 className="text-xs font-mono font-black text-[#FFCC00] uppercase tracking-widest flex items-center gap-1">
              <Zap className="w-4 h-4 animate-bounce" /> Совет на экзамене
            </h4>
            <div className="text-[11px] leading-relaxed space-y-2.5 font-medium">
              <p>
                На реальном очном экзамене «1С:Специалист» у вас будет ровно <strong className="text-white">4 часа</strong> без интернета на сборку оперативного и расчетного контура.
              </p>
              <p>
                Главное внимание проверяющие обращают на <strong className="text-white">транзакционный контроль остатков</strong>. Если вы забудете установить управляемую блокировку ДО чтения таблиц итогов, экзамен будет завершен с оценкой «2/5» в первые же минуты ручного аудита базы.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
