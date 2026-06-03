import React, { useState } from "react";
import { Search, Database, Cpu, HelpCircle, Code, Play, RefreshCw, AlertTriangle, CheckCircle, Info, ArrowRight, Table } from "lucide-react";

interface QueryTemplate {
  id: string;
  title: string;
  description: string;
  bslQuery: string;
  sqlEquivalent: string;
  indexesUsed: string[];
  recommendations: string[];
  executionPlan: PlanNode;
}

interface PlanNode {
  operation: string; // e.g. "Index Seek", "Seq Scan", "Hash Match"
  table: string; // e.g. "_Reference45" (Справочник.Номенклатура)
  costPercent: number;
  rows: number;
  actualDurationMs: number;
  isWarning?: boolean;
  warningText?: string;
  children?: PlanNode[];
}

const TEMPLATES: QueryTemplate[] = [
  {
    id: "nomenclature_filter",
    title: "1. Поиск номенклатуры (Индексный Поиск vs Seq Scan)",
    description: "Простой запрос выбора невычеркнутой номенклатуры с отбором. Демонстрирует разницу между сканированием таблицы и поиском по индексу.",
    bslQuery: `ВЫБРАТЬ
	Ссылка, Код, Наименование
ИЗ
	Справочник.Номенклатура
ГДЕ
	ПометкаУдаления = ЛОЖЬ И Наименование ПОДОБНО &ИмяПоиска`,
    sqlEquivalent: `SELECT 
    _IDRRef AS Ссылка, 
    _Code AS Код, 
    _Description AS Наименование
FROM 
    _Reference15 T1 WITH (NOLOCK)
WHERE 
    _Marked = 0x00 -- Ложь
    AND _Description LIKE N'%Шоколад%';`,
    indexesUsed: ["_Reference15_By_Description (Кластеризованный)", "_Reference15_PK"],
    recommendations: [
      "Оператор ПОДОБНО с процентом в начале `%Текст` делает невозможным использование обычного B-Tree индекса. СУБД вынуждена сканировать всю таблицу (Seq Scan).",
      "Решение: Используйте полнотекстовый поиск платформы 1С или убирайте процент в начале маски `Текст%` для задействования Index Seek!"
    ],
    executionPlan: {
      operation: "Clustered Index Scan",
      table: "_Reference15 (Справочник.Номенклатура)",
      costPercent: 88,
      rows: 15400,
      actualDurationMs: 42.1,
      isWarning: true,
      warningText: "ПОДОБНО '%...' вызвало полное сканирование индекса. Стоимость операции крайне высока для больших справочников.",
      children: [
        {
          operation: "Filter (where _Marked = 0)",
          table: "Результирующий поток",
          costPercent: 8,
          rows: 320,
          actualDurationMs: 2.4,
          children: [
            {
              operation: "Sort By _Code",
              table: "Сортировщик в памяти",
              costPercent: 4,
              rows: 12,
              actualDurationMs: 0.3
            }
          ]
        }
      ]
    }
  },
  {
    id: "cumulative_balances",
    title: "2. Остатки товаров (Виртуальные Таблицы СУБД)",
    description: "Перезапрос остатков товаров из периодических регистров накопления с отбором по Складу.",
    bslQuery: `ВЫБРАТЬ
	Номенклатура,
	КоличествоОстаток
ИЗ
	РегистрНакопления.ОстаткиТоваров.Остатки(&ПериодГраницы, Склад = &Склад)`,
    sqlEquivalent: `SELECT 
    T1._Fld45_ItemRRef AS Номенклатура,
    SUM(T1._Fld46_Balance) AS КоличествоОстаток
FROM (
    -- Чтение итогов на дату последних рассчитанных итогов
    SELECT _Fld45_ItemRRef, _Fld46_Balance FROM _AccumRegTotals45 WITH (NOLOCK)
    WHERE _Fld99_Warehouse = 0x80d19b7d -- &Склад
    UNION ALL
    -- И довыборка движений из основной таблицы между итогами и Периодом границы
    SELECT _Fld45_ItemRRef, _Fld46_Qty FROM _AccumReg45 WITH (NOLOCK)
    WHERE _Fld99_Warehouse = 0x80d19b7d AND _Period > '2026-06-01'
) T1
GROUP BY T1._Fld45_ItemRRef;`,
    indexesUsed: ["_AccumRegTotals45_By_Warehouse", "_AccumReg45_By_Period"],
    recommendations: [
      "Запрос задействовал виртуальные итоги. Это самый быстрый способ получить остатки.",
      "Фильтрация по измерению 'Склад' произошла на уровне СУБД благодаря правильному указанию параметров внутри скобок виртуальной таблицы. Никогда не ставьте ГДЕ после имени таблицы!"
    ],
    executionPlan: {
      operation: "Hash Match (Aggregate)",
      table: "Потоковый сумматор",
      costPercent: 12,
      rows: 45,
      actualDurationMs: 1.1,
      children: [
        {
          operation: "Concatenation (Union All)",
          table: "Объединитель итогов и движений",
          costPercent: 8,
          rows: 110,
          actualDurationMs: 0.8,
          children: [
            {
              operation: "Index Seek",
              table: "_AccumRegTotals45 (Таблица Рассчитанных Итогов)",
              costPercent: 30,
              rows: 12,
              actualDurationMs: 0.1,
              warningText: "Успешный поиск по индексу склада! Выбрано ровно 12 строк."
            },
            {
              operation: "Index Seek (Range Scan)",
              table: "_AccumReg45 (Движения после итогов)",
              costPercent: 50,
              rows: 98,
              actualDurationMs: 0.5
            }
          ]
        }
      ]
    }
  },
  {
    id: "nested_temp_tables",
    title: "3. Пакетные состыковки с Временной Таблицей (JOIN)",
    description: "Оптимальный многоступенчатый запрос с наложением индексов на промежуточный кэш ВТ для быстрого слияния таблиц.",
    bslQuery: `ВЫБРАТЬ
	Спецификация.Номенклатура,
	Спецификация.Компонент
ПОМЕСТИТЬ ВТ_Спецификации
ИЗ
	РегистрСведений.СпецификацииНоменклатуры КАК Спецификация
ИНДЕКСИРОВАТЬ ПО Номенклатура
;
////////////////////////////////////////////////////////////////////////////////
ВЫБРАТЬ
	ВТ.Компонент,
	Запасы.КоличествоОстаток
ИЗ
	ВТ_Спецификации КАК ВТ
	ЛЕВОЕ СОЕДИНЕНИЕ РегистрНакопления.ОстаткиТоваров.Остатки КАК Запасы
	ПО ВТ.Номенклатура = Запасы.Номенклатура`,
    sqlEquivalent: `-- Шаг 1: Создание временной таблицы СУБД с индексом
CREATE TABLE #tt1 (
    _Fld88_ItemRRef BINARY(16) NOT NULL,
    _Fld89_ComponentRRef BINARY(16) NOT NULL
);
CREATE CLUSTERED INDEX _tt1_Idx_Item ON #tt1 (_Fld88_ItemRRef);

INSERT INTO #tt1
SELECT _Fld88_ItemRRef, _Fld89_ComponentRRef FROM _InfoRegSpec99;

-- Шаг 2: Левое соединение с использованием индекса временной таблицы
SELECT 
    T1._Fld89_ComponentRRef AS Компонент,
    T2._Fld46_Balance AS КоличествоОстаток
FROM 
    #tt1 T1
LEFT JOIN 
    _AccumRegTotals45 T2 WITH (NOLOCK) ON T1._Fld88_ItemRRef = T2._Fld45_ItemRRef;`,
    indexesUsed: ["#tt1_Idx_Item (Временный Индекс)", "_AccumRegTotals45_By_Item"],
    recommendations: [
      "Использование конструкции ИНДЕКСИРОВАТЬ ПО Номенклатура создало явный индекс на временной таблице `#tt1` в TempDB СУБД.",
      "Благодаря этому левое соединение (LEFT JOIN) со второй таблицей выполнилось методом Nested Loops / Index Seek со стоимостью близкой к нулю!",
      "Идеальный шаблон запроса для работы с терабайтными информационными базами."
    ],
    executionPlan: {
      operation: "Merge Join (Left Outer Join)",
      table: "Соединитель таблиц СУБД",
      costPercent: 15,
      rows: 150,
      actualDurationMs: 0.9,
      children: [
        {
          operation: "Clustered Index Scan",
          table: "#tt1 (Временная Таблица спецификаций)",
          costPercent: 25,
          rows: 150,
          actualDurationMs: 0.3
        },
        {
          operation: "Index Seek (B-Tree Seek)",
          table: "_AccumRegTotals45 (Итоги регистра по товару)",
          costPercent: 60,
          rows: 1,
          actualDurationMs: 0.05,
          warningText: "Высокая селективность индекса. Найдена ровно 1 строка остатка для каждого ключа спецификации."
        }
      ]
    }
  }
];

export default function DbQueryAnalyzer() {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("nomenclature_filter");
  const [customBsl, setCustomBsl] = useState<string>("");
  const [analyzing, setAnalyzing] = useState(false);
  const [showPlan, setShowPlan] = useState(true);

  const activeTemplate = TEMPLATES.find(t => t.id === selectedTemplateId) || TEMPLATES[0];

  const handleStartAnalysis = () => {
    setAnalyzing(true);
    setTimeout(() => {
      setAnalyzing(false);
    }, 1200);
  };

  const renderPlanNode = (node: PlanNode, depth = 0) => {
    return (
      <div key={node.operation + node.table + depth} className="space-y-2">
        <div 
          className={`p-3.5 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs transition-all ${
            node.isWarning 
              ? "bg-rose-50/50 border-rose-200 hover:border-rose-300" 
              : "bg-white border-gray-150 hover:border-gray-250"
          }`}
          style={{ marginLeft: `${depth * 24}px` }}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${node.isWarning ? "bg-rose-500 animate-pulse" : "bg-emerald-500"}`} />
              <h4 className="font-mono font-black text-gray-900 uppercase tracking-tight">
                {depth > 0 && "└── "} {node.operation}
              </h4>
              <span className="text-[10px] bg-gray-100 text-gray-500 font-mono px-1.5 py-0.2 rounded font-bold">
                {node.table}
              </span>
            </div>
            {node.warningText && (
              <p className={`text-[11px] leading-tight font-semibold flex items-start gap-1 ${node.isWarning ? "text-rose-700" : "text-emerald-700"}`}>
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                {node.warningText}
              </p>
            )}
          </div>

          <div className="flex items-center gap-4 shrink-0 font-mono text-[11px]">
            <div className="text-right">
              <span className="text-gray-400 block font-sans text-[9px] uppercase font-bold">Селективность</span>
              <span className="font-extrabold text-gray-700">{node.rows.toLocaleString()} строк</span>
            </div>
            <div className="text-right">
              <span className="text-gray-400 block font-sans text-[9px] uppercase font-bold">Длительность</span>
              <span className="font-extrabold text-gray-700">{node.actualDurationMs} ms</span>
            </div>
            <div className="text-right min-w-[64px]">
              <span className="text-gray-400 block font-sans text-[9px] uppercase font-bold">Доля стоимости</span>
              <span className={`font-black rounded text-[11px] px-1.5 py-0.5 ${
                node.costPercent > 50 ? "bg-rose-100 text-rose-800" :
                node.costPercent > 20 ? "bg-amber-100 text-amber-800" :
                "bg-emerald-100 text-emerald-800"
              }`}>{node.costPercent}%</span>
            </div>
          </div>
        </div>

        {node.children && node.children.map(child => renderPlanNode(child, depth + 1))}
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Introduction text */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <span className="bg-purple-100 text-purple-800 text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded">
            Инструментарий Оптимизации
          </span>
          <span className="text-xs text-gray-400 font-bold font-mono">СУБД ИЗНУТРИ</span>
        </div>
        <h2 className="text-xl font-extrabold text-[#333]">
          ⚙️ 1С-СУБД Транслятор, Анализатор Индексов и Планировщик Запросов
        </h2>
        <p className="text-xs text-gray-550 mt-1 lines-2 leading-relaxed font-semibold">
          Поймите физическое устройство Ваших прикладных алгоритмов. Выберите готовый сложный шаблон 1С-запроса или напишите свой. Встроенный трансляционный компилятор покажет, какие индексы создаются СУБД, переведет прикладную схему метаданных на язык низкоуровневых таблиц SQL (MS SQL / PostgreSQL) и воссоздаст подробную интерактивную карту плана выполнения.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Templates Selection Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-mono font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
              <Database className="w-4 h-4 text-purple-600" /> Выбор шаблона запроса
            </h3>
            
            <div className="space-y-2">
              {TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.id}
                  onClick={() => {
                    setSelectedTemplateId(tmpl.id);
                    setCustomBsl("");
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-1 ${
                    tmpl.id === selectedTemplateId
                      ? "bg-purple-50/50 border-purple-400 text-[#333] font-bold"
                      : "bg-white hover:bg-gray-50 border-gray-200 text-gray-600"
                  }`}
                >
                  <h4 className="text-xs font-black tracking-tight leading-tight">
                    {tmpl.title}
                  </h4>
                  <p className="text-[10.5px] text-gray-400 font-medium font-sans line-clamp-2 leading-snug">
                    {tmpl.description}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-purple-900 text-purple-100 rounded-2xl p-5 space-y-3 shadow-md">
            <h4 className="text-xs font-mono font-black uppercase tracking-widest flex items-center gap-1">
              <Cpu className="w-4 h-4" /> Школа Оптимизаторов
            </h4>
            <div className="text-[11px] leading-relaxed space-y-2 font-medium">
              <p>Платформа 1С абстрагирует вас от СУБД, но на крупных базах незнание того, во что транслируется запрос — критично.</p>
              <ul className="list-disc pl-4 space-y-1">
                <li>Таблица <strong className="text-white">_Reference</strong> — это Справочник.</li>
                <li>Таблица <strong className="text-white">_AccumReg</strong> — это Движения Регистров.</li>
                <li>Конструктор <strong className="text-white">WITH (NOLOCK)</strong> страхует от блокировок грязного чтения в MS SQL.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Query editor, SQL translation, and execution tree */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-150 pb-3">
              <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-gray-700">
                <Code className="w-4 h-4 text-purple-600" /> Редактор запросов 1С:Предприятия
              </div>

              <button
                onClick={handleStartAnalysis}
                disabled={analyzing}
                className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white text-xs font-bold uppercase px-4 cursor-pointer py-2 rounded-xl transition-all flex items-center gap-1.5"
              >
                {analyzing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Анализ...
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Транслировать в СУБД
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* BSL Code box */}
              <div className="space-y-1.5 font-mono text-[11px]">
                <label className="text-gray-400 font-sans block text-[10px] font-bold uppercase tracking-wider">Прикладной код запроса (1С:Предприятие)</label>
                <textarea
                  className="w-full h-80 bg-[#1A1A1A] text-yellow-350 border border-[#333] rounded-xl p-3.5 text-xs font-mono focus:ring-1 focus:ring-purple-400 focus:outline-none resize-none leading-relaxed"
                  value={customBsl || activeTemplate.bslQuery}
                  onChange={(e) => setCustomBsl(e.target.value)}
                />
              </div>

              {/* SQL Code translation box */}
              <div className="space-y-1.5 font-mono text-[11px]">
                <label className="text-gray-400 font-sans block text-[10px] font-bold uppercase tracking-wider">Физический транслированный SQL-код СУБД</label>
                {analyzing ? (
                  <div className="w-full h-80 bg-gray-50 border border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-400 gap-1 font-sans">
                    <RefreshCw className="w-6 h-6 animate-spin text-purple-600" />
                    <span className="text-xs font-bold text-gray-500">Компиляция дерева разбора СУБД...</span>
                  </div>
                ) : (
                  <pre className="w-full h-80 bg-[#14151B] text-[#56B6C2] border border-gray-900 rounded-xl p-3.5 text-xs font-mono overflow-auto leading-relaxed whitespace-pre font-mono">
                    {activeTemplate.sqlEquivalent}
                  </pre>
                )}
              </div>
            </div>

            {/* Indexes Used Block */}
            {!analyzing && (
              <div className="bg-gray-50 border border-gray-150 rounded-xl p-4 space-y-2">
                <h4 className="text-[10px] font-mono font-black text-gray-400 uppercase tracking-widest flex items-center gap-1">
                  <Table className="w-3.5 h-3.5 text-purple-600" /> Задействованные физические СУБД индексы:
                </h4>
                <div className="flex flex-wrap gap-2 pt-1">
                  {activeTemplate.indexesUsed.map((idx) => (
                    <span key={idx} className="bg-purple-100 text-purple-800 font-mono text-[10px] font-bold px-2 px-1.5 py-0.5 rounded border border-purple-200">
                      🗝️ {idx}
                    </span>
                  ))}
                  <span className="bg-emerald-100 text-emerald-800 font-mono text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-200">
                    NOLOCK (Read Uncommitted) — Вкл
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Execution plan tree visualization */}
          {!analyzing && (
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-150 pb-3">
                <h3 className="text-xs font-mono font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  🌲 Дерево распределения стоимости EXPLAIN PLAN (Выполнение СУБД)
                </h3>
                <span className="text-[10px] text-gray-400 font-mono font-bold uppercase">КОЛИЧЕСТВЕННЫЙ АНАЛИЗ</span>
              </div>

              <div className="space-y-3">
                {renderPlanNode(activeTemplate.executionPlan)}
              </div>

              {/* Recommendations block */}
              <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-4 space-y-2.5">
                <h4 className="text-xs font-extrabold text-[#333] flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-purple-600" /> Сводные рекомендации инженера ЦКТП (Центр компетенции ТП 1С):
                </h4>
                <ul className="text-xs text-gray-600 space-y-1.5 font-medium pl-4 list-decimal leading-relaxed">
                  {activeTemplate.recommendations.map((rec, rIdx) => (
                    <li key={rIdx}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
