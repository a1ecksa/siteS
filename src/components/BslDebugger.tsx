import React, { useState, useEffect } from "react";
import { PlayCircle, SkipForward, RotateCcw, Database, Terminal, Cpu, Check, AlertCircle, Sparkles } from "lucide-react";

interface DebugLine {
  text: string;
  isComment?: boolean;
}

interface DebugScenario {
  id: string;
  title: string;
  category: string;
  description: string;
  code: DebugLine[];
  stepsCount: number;
  variables: Record<number, Record<string, string>>;
  sqlTrace: Record<number, string>;
  dbState: Record<number, {
    title: string;
    columns: string[];
    rows: Array<Record<string, string | number>>;
    highlightedRowIndex?: number;
    lockedRowIndex?: number;
    badge?: string;
  }>;
  stepExplanation: Record<number, string>;
}

const SCENARIOS: Record<string, DebugScenario> = {
  posting: {
    id: "posting",
    title: "1. Проведение накладной (Конкурентные Блокировки)",
    category: "Оперативный Учет",
    description: "Разбор транзакции проведения документа в новой методике проведения с упреждающей транзакционной блокировкой дефицитных товаров.",
    stepsCount: 7,
    code: [
      { text: "Процедура ОбработкаПроведения(Отказ, РежимПроведения)", isComment: false },
      { text: "\t// Шаг 1: Инициализируем блокировку для контроля остатков", isComment: true },
      { text: "\tБлокировка = Новый БлокировкаДанных;", isComment: false },
      { text: "\tЭлементБлок = Блокировка.Добавить(\"РегистрНакопления.ОстаткиТоваров\");", isComment: false },
      { text: "\tЭлементБлок.УстановитьЗначение(\"Склад\", Склад);", isComment: false },
      { text: "\tЭлементБлок.Режим = РежимБлокировкиДанных.Исключительный;", isComment: false },
      { text: "\tБлокировка.Заблокировать(); // Накладывается блокировка на СУБД", isComment: false },
      { text: "\t", isComment: true },
      { text: "\t// Шаг 2: Производим черновую запись движений документа", isComment: true },
      { text: "\tДвижения.ОстаткиТоваров.Записывать = Истина;", isComment: false },
      { text: "\tДвижения.ОстаткиТоваров.Записать(); // Сброс пустых наборов", isComment: false },
      { text: "\t", isComment: true },
      { text: "\t// Шаг 3: Пишем новые расходы в БД", isComment: true },
      { text: "\tДля Каждого Стр Из Товары Цикл", isComment: false },
      { text: "\t\tДвижение = Движения.ОстаткиТоваров.ДобавитьРасчет();", isComment: false },
      { text: "\t\tДвижение.Номенклатура = Стр.Номенклатура; Движение.Количество = Стр.Количество;", isComment: false },
      { text: "\tКонецЦикла;", isComment: false },
      { text: "\tДвижения.ОстаткиТоваров.Записать(); // Сброс в СУБД", isComment: false },
      { text: "\t", isComment: true },
      { text: "\t// Шаг 4: Анализируем появившиеся остатки ниже нуля", isComment: true },
      { text: "\tЗапрос = Новый Запрос(\"ВЫБРАТЬ Номенклатура, КоличествоОстаток КАК Минус...\");", isComment: false },
      { text: "\tРезультатЗапроса = Запрос.Выполнить();", isComment: false },
      { text: "\tЕсли Не РезультатЗапроса.Пустой() Тогда", isComment: false },
      { text: "\t\tОтказ = Истина; // Обнаружен дефицит - откат транзакции!", isComment: false },
      { text: "\tКонецЕсли;", isComment: false },
      { text: "КонецПроцедуры", isComment: false }
    ],
    stepExplanation: {
      0: "Добро пожаловать в транзакцию проведения! СУБД открыла изолированный сеанс (BEGIN TRANSACTION). Нажмите кнопку 'Следующий Шаг (F10)', чтобы пошагово проследить исполнение кода в памяти сервера приложений.",
      1: "Конфигурируем объект 'БлокировкаДанных'. На этом этапе 1С декларирует намерение захватить эксклюзивные права на чтение по Складу 'Основной'.",
      2: "Вызывается Блокировка.Заблокировать(). Платформа отправляет SQL-серверу команду монопольного захвата строки таблицы базы данных. Конкурентные транзакции по складу 'Основной' замораживаются во избежание фантомного считывания.",
      3: "Записывается пустой набор движений для очищения старых записей данного документа в СУБД. Это предотвращает наложение ложных остатков на самого себя.",
      4: "Строки накладной переводятся в движения набора записей и сбрасываются в СУБД. Новые расходы физически попадают в SQL, но транзакция еще не зафиксирована. Настоящие остатки на складе уменьшились в рамках нашего сеанса.",
      5: "Выполняется оптимизированный SQL-запрос по виртуальной таблице Остатки. Нам не нужно читать остатки ДО записи, мы читаем их сейчас по факту записи. Запрос достает строчки, где количество упало ниже нуля (< 0).",
      6: "Запрос вернул дефицит по товару 'Мука Ржаная' (минус 5 шт). Мы выставляем признак Отказ = Истина. Платформа 1С автоматически отменит транзакцию (ROLLBACK), удаляя все черновики расходов из СУБД!"
    },
    variables: {
      0: { "Отказ": "Ложь", "РежимПроведения": "Оперативный", "Склад": "Основной" },
      1: { "Отказ": "Ложь", "РежимПроведения": "Оперативный", "Склад": "Основной", "Блокировка": "БлокировкаДанных" },
      2: { "Отказ": "Ложь", "РежимПроведения": "Оперативный", "Склад": "Основной", "Блокировка": "Заблокировано (EXCLUSIVE)" },
      3: { "Отказ": "Ложь", "Движения.Остатки.Записывать": "Истина", "Блокировка": "Заблокировано" },
      4: { "Отказ": "Ложь", "ДобавленоДвижений": "2", "Блокировка": "Заблокировано" },
      5: { "Отказ": "Ложь", "Запрос": "Запрос1С", "РезультатЗапроса": "ТаблицаЗначений" },
      6: { "Отказ": "ИСТИНА (ОТКАТ!)", "РезультатЗапроса": "Обнаружен дефицит: -5 шт", "Блокировка": "Снята (ROLLBACK)" }
    },
    sqlTrace: {
      0: "-- Начало распределенной транзакции СУБД \nBEGIN TRANSACTION ISOLATION LEVEL READ COMMITTED;",
      1: "-- Проверка прав и декларация блокировочного пространства в кеше сервера приложений 1С.",
      2: "SELECT * FROM _AccumRegTotals45 WITH (UPDLOCK, ROWLOCK) WHERE _Fld99_Warehouse = 0x80d19b7d;",
      3: "DELETE FROM _AccumReg45 WHERE _RecorderTRef = 0x000102 border AND _RecorderID = 0xbc1dc2;",
      4: "INSERT INTO _AccumReg45 (_Period, _Recorder, _LineNo, _Fld99_Warehouse, _Fld100_Item, _Fld101_Quantity) VALUES ('2026-06-03 12:00:00', 0xbc1dc2, 1, 'Основной', 'Мука Ржаная', 15.00);",
      5: "SELECT _Fld100_Item, SUM(_Fld101_Quantity) AS Balance FROM _AccumReg45 GROUP BY _Fld100_Item HAVING SUM(_Fld101_Quantity) < 0;",
      6: "ROLLBACK TRANSACTION; -- Автоматическая очистка временных строк в СУБД."
    },
    dbState: {
      0: {
        title: "Физическая таблица остатков СУБД (_AccumReg45)",
        columns: ["Товар (Номенклатура)", "Склад", "Количество (Balance)"],
        rows: [
          { "Товар": "Мука Ржаная", "Склад": "Основной", "Количество": 10 },
          { "Товар": "Сахар-Песок", "Склад": "Основной", "Количество": 240 },
          { "Товар": "Дрожжи Пресс", "Склад": "Транзит", "Количество": 50 }
        ]
      },
      1: {
        title: "Физическая таблица остатков СУБД (_AccumReg45)",
        columns: ["Товар (Номенклатура)", "Склад", "Количество (Balance)", "Состояние"],
        rows: [
          { "Товар": "Мука Ржаная", "Склад": "Основной", "Количество": 10, "Состояние": "Планирование лока" },
          { "Товар": "Сахар-Песок", "Склад": "Основной", "Количество": 240, "Состояние": "Стандарт" },
          { "Товар": "Дрожжи Пресс", "Склад": "Транзит", "Количество": 50, "Состояние": "Стандарт" }
        ]
      },
      2: {
        title: "Физическая таблица остатков СУБД (_AccumReg45)",
        columns: ["Товар (Номенклатура)", "Склад", "Количество (Balance)", "Состояние"],
        rows: [
          { "Товар": "Мука Ржаная", "Склад": "Основной", "Количество": 10, "Состояние": "LOCKED (EXCLUSIVE) 🔒" },
          { "Товар": "Сахар-Песок", "Склад": "Основной", "Количество": 240, "Состояние": "LOCKED (EXCLUSIVE) 🔒" },
          { "Товар": "Дрожжи Пресс", "Склад": "Транзит", "Количество": 50, "Состояние": "Стандарт" }
        ],
        lockedRowIndex: 0
      },
      3: {
        title: "Физическая таблица остатков СУБД (_AccumReg45)",
        columns: ["Товар", "Склад", "Количество", "Состояние"],
        rows: [
          { "Товар": "Мука Ржаная", "Склад": "Основной", "Количество": 10, "Состояние": "LOCKED 🔒" },
          { "Товар": "Сахар-Песок", "Склад": "Основной", "Количество": 240, "Состояние": "LOCKED 🔒" }
        ]
      },
      4: {
        title: "Физическая таблица остатков СУБД (_AccumReg45) [В ТРАНЗАКЦИИ]",
        columns: ["Товар", "Склад", "Количество", "Действие сеанса"],
        rows: [
          { "Товар": "Мука Ржаная", "Склад": "Основной", "Количество": 10, "Действие сеанса": "Исходный" },
          { "Товар": "Мука Ржаная (Расход)", "Склад": "Основной", "Количество": -15, "Действие сеанса": "Добавлено сеансом 📝" },
          { "Товар": "Сахар-Песок", "Склад": "Основной", "Количество": 240, "Действие сеанса": "Исходный" }
        ],
        highlightedRowIndex: 1
      },
      5: {
        title: "Виртуальная таблица итоговых остатков (На Сервере 1С)",
        columns: ["Товар", "Количество Остаток (Итог)", "Статус дефицита"],
        rows: [
          { "Товар": "Мука Ржаная", "Количество Остаток": -5, "Статус дефицита": "ДЕФИЦИТ! 🚨" },
          { "Товар": "Сахар-Песок", "Количество Остаток": 240, "Статус дефицита": "В Норме" }
        ],
        highlightedRowIndex: 0
      },
      6: {
        title: "Физическая таблица остатков СУБД (ПОСЛЕ ROLLBACK)",
        columns: ["Товар", "Склад", "Количество (Balance)", "Статус"],
        rows: [
          { "Товар": "Мука Ржаная", "Склад": "Основной", "Количество": 10, "Статус": "Откачено к исходным значениям" },
          { "Товар": "Сахар-Песок", "Склад": "Основной", "Количество": 240, "Статус": "Откачено" },
          { "Товар": "Дрожжи Пресс", "Склад": "Транзит", "Количество": 50, "Статус": "Без изменений" }
        ],
        badge: "ОТКАТ ТРАНЗАКИИ ВЫПОЛНЕН УСПЕШНО"
      }
    }
  },
  salary: {
    id: "salary",
    title: "2. Расчет Оклада & Вытеснение периодов действия",
    category: "Сложные Расчеты",
    description: "Наглядная визуализация механизма вытеснения рабочих периодов (согласно Плану видов расчета) при вводе Больничного листа.",
    stepsCount: 6,
    code: [
      { text: "Процедура РассчитатьОкладСотрудника(Сотрудник, Период)", isComment: false },
      { text: "\t// Шаг 1: Записываем пустые движения начислений", isComment: true },
      { text: "\tДвижения.Начисления.Записывать = Истина;", isComment: false },
      { text: "\tДвижения.Начисления.Записать(); // СУБД рассчитывает пересечения периодов", isComment: false },
      { text: "\t", isComment: true },
      { text: "\t// Шаг 2: Выполняем оптимальный пакетный запрос к виртуальной таблице ДанныеГрафика", isComment: true },
      { text: "\tЗапрос = Новый Запрос;", isComment: false },
      { text: "\tЗапрос.Текст = \"ВЫБРАТЬ ЗначениеПериодаДействия КАК Норма, ЗначениеФактическогоПериодаДействия КАК Факт...\";", isComment: false },
      { text: "\tРезультатыЗапроса = Запрос.Выполнить().Выбрать();", isComment: false },
      { text: "\t", isComment: true },
      { text: "\t// Шаг 3: В цикле рассчитываем результат пропорционально отработанным дням", isComment: true },
      { text: "\tДля Каждого Запись Из Движения.Начисления Цикл", isComment: false },
      { text: "\t\tПроцентВремени = Запись.Факт / Запись.Норма;", isComment: false },
      { text: "\t\tЗапись.Результат = Запись.Оклад * ПроцентВремени;", isComment: false },
      { text: "\tКонецЦикла;", isComment: false },
      { text: "\tДвижения.Начисления.Записать(Истина, Ложь); // Итоговая чистая запись", isComment: false },
      { text: "КонецПроцедуры", isComment: false }
    ],
    stepExplanation: {
      0: "Проведем начисление оклада системному архитектору Юрию. За расчетный период взят Январь 22 рабочих дня. Юрий также болел с 12 по 16 января.",
      1: "Записываем черновик начислений. Благодаря этой записи ядро расчетов 1С временно фиксирует границы оклада в базе данных для расчета вытеснения.",
      2: "Платформа 1С обнаруживает пересечение Оклада и Больничного листа. Больничный вытесняет Оклад. Система на лету пересчитывает Фактический Период Действия Оклада.",
      3: "Пакетный запрос считывает виртуальное поле 'ЗначениеФактическогоПериодаДействия' (Факт) с учетом вытеснения времени. СУБД возвращает 17 фактических дней вместо 22 дней нормы.",
      4: "Исполняем BSL формулу на сервере приложений: Оклад (60 000 руб.) делится на Норму (22 дн) и умножается на Факт (17 дн). Результат составляет 46 363.63 рубля.",
      5: "Итоговая запись результатов расчета. Транзакция закрывается успешным COMMIT-ом. Все данные сохранены в СУБД, узел перерасчетов очищается."
    },
    variables: {
      0: { "Сотрудник": "Юрий", "Оклад": "60 000 руб.", "НормаДней": "22" },
      1: { "Сотрудник": "Юрий", "Начисления.КоличествоЗаписей": "2 (Черновик)", "Положение": "Ожидание перерасчета" },
      2: { "Сотрудник": "Юрий", "Вытеснение": "Включено", "Интервал_Больничного": "12.01 - 16.01 (5 раб. дней)" },
      3: { "Сотрудник": "Юрий", "ЗначениеПериодаДействия (Норма)": "22", "ЗначениеФактическогоПериодаДействия (Факт)": "17" },
      4: { "Сотрудник": "Юрий", "Результат": "46363.63 руб.", "ПроцентВремени": "0.772" },
      5: { "Сотрудник": "Юрий", "Результат": "Сохранено ✅", "Транзакция": "Зафиксирована (COMMIT)" }
    },
    sqlTrace: {
      0: "SELECT * FROM _CalculationReg50 WHERE _Fld110_Empl = 'Юрий';",
      1: "INSERT INTO _CalculationReg50 (_Period, _Fld110_Empl, _Fld111_Type, _DateStart, _DateEnd) VALUES ('2026-01-01', 'Юрий', 'Оклад', '2026-01-01', '2026-01-31');",
      2: "-- Внутренний триггер 1С генерирует карту дней \nSELECT _PeriodDelta FROM _TableDisplacement WHERE _TypeDisplaces = 1;",
      3: "SELECT T1._LineNo, T1._Fld112_BaseSalary, T2._DaysActual, T2._DaysBase FROM _CalculationReg50 T1 LEFT JOIN _CalculationReg_ActualPeriod T2 ON T1._LineNo = T2._LineNo;",
      4: "-- Исполнение формулы во встроенном bsl-интерпретаторе сервера приложений.",
      5: "UPDATE _CalculationReg50 SET _Fld113_Result = 46363.63, _Active = 1 WHERE _LineNo = 1; COMMIT;"
    },
    dbState: {
      0: {
        title: "Таблица периодов дейстия в Январе (Календарь Рабочих Дней)",
        columns: ["Период действия (Январь)", "Событие", "Отработано дней"],
        rows: [
          { "Период действия (Январь)": "01.01.2026 - 31.01.2026", "Событие": "Планируемый Оклад", "Отработано дней": 22 }
        ]
      },
      1: {
        title: "Ввод Больничного Листа (Вытесняющая запись)",
        columns: ["Период регистрации", "Вид Начисления", "Сотрудник", "Период"],
        rows: [
          { "Период регистрации": "Январь 2026", "Вид Начисления": "Оклад", "Сотрудник": "Юрий", "Период": "01.01 - 31.01" },
          { "Период регистрации": "Январь 2026", "Вид Начисления": "Больничный 🤒", "Сотрудник": "Юрий", "Период": "12.01 - 16.01" }
        ],
        highlightedRowIndex: 1
      },
      2: {
        title: "Результат Математического Вытеснения 1С (Вырезанные дни)",
        columns: ["Период Начисления", "Статус Времени", "Интервал дат", "Дни"],
        rows: [
          { "Период Начисления": "Оклад (До больничного)", "Статус Времени": "Активно ✅", "Интервал дат": "01.01 - 11.01", "Дни": 7 },
          { "Период Начисления": "Вытеснено больничным", "Статус Времени": "ВЫРЕЗАНО 🚫", "Интервал дат": "12.01 - 16.01", "Дни": 5 },
          { "Период Начисления": "Оклад (После больничного)", "Статус Времени": "Активно ✅", "Интервал дат": "17.01 - 31.01", "Дни": 10 }
        ],
        lockedRowIndex: 1
      },
      3: {
        title: "Виртуальная таблица РегистрРасчета.Начисления.ДанныеГрафика",
        columns: ["Сотрудник", "Показатель", "Норма (Базовая)", "Пробег (Фактический)"],
        rows: [
          { "Сотрудник": "Юрий", "Показатель": "Оклад", "Норма (Базовая)": "22 рабочих дня", "Пробег (Фактический)": "17 рабочих дней" }
        ]
      },
      4: {
        title: "Результирующие расчетные начисления перед фиксацией",
        columns: ["Сотрудник", "Вид расчета", "Начислено (Руб.)", "Проверено"],
        rows: [
          { "Сотрудник": "Юрий", "Вид расчета": "Оклад по дням", "Начислено": "46363.63", "Проверено": "Да (Факт = 17 из 22)" },
          { "Сотрудник": "Юрий", "Вид расчета": "Больничный лист", "Начислено": "0.00 (Рассчит. отдельно)", "Проверено": "Ожидает" }
        ],
        highlightedRowIndex: 0
      },
      5: {
        title: "Итоговый Регистр Расчета СУБД (Финал)",
        columns: ["Сотрудник", "Начисление", "Отработано дней", "Итоговая сумма (Руб.)"],
        rows: [
          { "Сотрудник": "Юрий", "Начисление": "Оклад", "Отработано дней": 17, "Итоговая сумма (Руб.)": "46363.63" },
          { "Сотрудник": "Юрий", "Начисление": "Больничный", "Отработано дней": 5, "Итоговая сумма (Руб.)": "7500.00" }
        ],
        badge: "ТРАНЗАКЦИЯ УСПЕШНО ЗАКРЫТА (COMMIT)"
      }
    }
  },
  slice: {
    id: "slice",
    title: "3. Механика вирт. таблицы СрезПоследних СУБД",
    category: "Запросы и Базы Данных",
    description: "Пошаговый разбор того, как СУБД ищет записи для виртуальной таблицы СрезПоследних периодического регистра сведений на заданную дату.",
    stepsCount: 5,
    code: [
      { text: "Запрос = Новый Запрос;", isComment: false },
      { text: "\t// Шаг 1: Конструируем запрос с указанием параметров СрезПоследних", isComment: true },
      { text: "\tЗапрос.Текст = \"ВЫБРАТЬ Валюта, Курс ИЗ РегистрСведений.КурсыВалют.СрезПоследних(&ДатаСреза, Валюта = &Валюта)\";", isComment: false },
      { text: "\tЗапрос.УстановитьПараметр(\"ДатаСреза\",      '2026-06-04 00:00:00');", isComment: false },
      { text: "\tЗапрос.УстановитьПараметр(\"Валюта\",         USD_Ссылка);", isComment: false },
      { text: "\t", isComment: true },
      { text: "\t// Шаг 2: Выполнение запроса на физическом уровне SQL-сервера", isComment: true },
      { text: "\tРезультат = Запрос.Выполнить(); // Запуск SQL-планера", isComment: false },
      { text: "\tВыборка = Результат.Выбрать();", isComment: false },
      { text: "\tПока Выборка.Следующий() Цикл", isComment: false },
      { text: "\t\tСообщить(\"Курс: \" + Выборка.Курс);", isComment: false },
      { text: "\tКонецЦикла;", isComment: false }
    ],
    stepExplanation: {
      0: "Исследуем, как платформа строит срез цен или валют. В базе данных лежат исторические записи изменения курса доллара на даты: 1 июня, 3 июня и 5 июня. Нам нужно получить курс СТРОГО на 4 июня.",
      1: "Определяем параметры среза: ДатаСреза = '2026-06-04'. В параметрах виртуальной таблицы устанавливаем отбор по Валюте. Это залог высокой производительности.",
      2: "Выполняется трансляция. Сервер 1С строит SQL-запрос. Чтобы выдать срез последних на 4 июня, СУБД должна отфильтровать все даты позднее 4 июня (строка на 5 июня отсекается!) и взять максимальную из оставшихся.",
      3: "СУБД накладывает фильтр WHERE Date <= '2026-06-04'. Остаются даты: 1 июня и 3 июня. Из них максимальная (самая свежая назад во времени) - 3 июня. СУБД вытягивает строку за 3 июня с курсом 92.00 руб.",
      4: "Результат возвращен в BSL выборку на сервере приложений. Использование параметров внутри виртуальной таблицы СрезПоследних позволило СУБД произвести мгновенный Index Seek без полного сканирования таблицы истории!"
    },
    variables: {
      0: { "ДатаЗапроса": "04.06.2026", "ИскомаяВалюта": "USD" },
      1: { "ДатаЗапроса": "04.06.2026", "Отбор.Валюта": "USD", "ПараметрыСреза": "Конфигурированы" },
      2: { "ДатаЗапроса": "04.06.2026", "SQL-команда": "Формирование вложенного SELECT MAX" },
      3: { "ДатаЗапроса": "04.06.2026", "Найденный_Период": "03.06.2026", "Вычисленный_Курс": "92.00 руб." },
      4: { "Выборка.Курс": "92.00", "СУБД_Индекс": "Index Seek (Успешно) 👍" }
    },
    sqlTrace: {
      0: "-- Клиентский вызов метода формирования схемы запроса.",
      1: "-- 1С определяет метаструктуру таблицы регистра валют _InfoRegCurrency33.",
      2: "SELECT T1._Fld11_CurRef, T1._Fld12_Rate FROM _InfoRegCurrency33 T1 \nWHERE T1._Period = (SELECT MAX(_Period) FROM _InfoRegCurrency33 SUB \n   WHERE SUB._Period <= '2026-06-04 00:00:00' AND SUB._Fld11_CurRef = T1._Fld11_CurRef) \nAND T1._Fld11_CurRef = 0x9021da6e;",
      3: "-- Выполнение подзапроса на SQL-сервере. \n-- Сканируется только индекс по валюте 0x9021da6e.",
      4: "-- Результирующий кортеж ['USD', 92.00] сериализован в пакет и передан на сервер 1С."
    },
    dbState: {
      0: {
        title: "Физическая таблица записей истории курсов (_InfoRegCurrency33)",
        columns: ["Период (Дата записи)", "Валюта", "Курс (Руб.)"],
        rows: [
          { "Период": "01.06.2026", "Валюта": "USD", "Курс": 90.00 },
          { "Период": "03.06.2026", "Валюта": "USD", "Курс": 92.00 },
          { "Период": "05.06.2026", "Валюта": "USD", "Курс": 95.00 }
        ]
      },
      1: {
        title: "Физическая таблица записей истории курсов (_InfoRegCurrency33)",
        columns: ["Период (Дата записи)", "Валюта", "Курс (Руб.)", "Отношение к 4 июня"],
        rows: [
          { "Период": "01.06.2026", "Валюта": "USD", "Курс": 90.00, "Отношение к 4 июня": "Прошлое (<= 04.06)" },
          { "Период": "03.06.2026", "Валюта": "USD", "Курс": 92.00, "Отношение к 4 июня": "Прошлое (<= 04.06)" },
          { "Период": "05.06.2026", "Валюта": "USD", "Курс": 95.00, "Отношение к 4 июня": "БУДУЩЕЕ (> 04.06) ❌" }
        ]
      },
      2: {
        title: "Выполнение фильтрации СУБД по дате и валюте (DATE <= '2026-06-04')",
        columns: ["Период (Дата записи)", "Валюта", "Курс (Руб.)", "Статус отсечения"],
        rows: [
          { "Период": "01.06.2026", "Валюта": "USD", "Курс": 90.00, "Статус отсечения": "Подходит под дату" },
          { "Период": "03.06.2026", "Валюта": "USD", "Курс": 92.00, "Статус отсечения": "Подходит под дату" },
          { "Период": "05.06.2026", "Валюта": "USD", "Курс": 95.00, "Статус отсечения": "ОТСЕЧЕНО ПЛАНИРОВЩИКОМ 🚫" }
        ],
        lockedRowIndex: 2
      },
      3: {
        title: "Поиск максимума MAX(Period) среди подходящих записей",
        columns: ["Период (Дата записи)", "Валюта", "Курс (Руб.)", "Решение максимума"],
        rows: [
          { "Период": "01.06.2026", "Валюта": "USD", "Курс": 90.00, "Решение максимума": "Устарел" },
          { "Период": "03.06.2026", "Валюта": "USD", "Курс": 92.00, "Решение максимума": "МАКСИМАЛЬНЫЙ ПОДХОДЯЩИЙ 🎯" }
        ],
        highlightedRowIndex: 1
      },
      4: {
        title: "Итоговый срез последних на 4 июня [Виртуальный результат]",
        columns: ["Валюта", "Актуальный период", "Курс Среза (Руб.)"],
        rows: [
          { "Валюта": "USD", "Актуальный период": "03.06.2026", "Курс Среза": 92.00 }
        ],
        badge: "Срез последних вычислен мгновенно за 1 такт СУБД"
      }
    }
  }
};

export default function BslDebugger() {
  const [selectedScenarioKey, setSelectedScenarioKey] = useState<"posting" | "salary" | "slice">("posting");
  const [activeStep, setActiveStep] = useState(0);
  const [autoRunning, setAutoRunning] = useState(false);

  const scenario = SCENARIOS[selectedScenarioKey];

  useEffect(() => {
    setActiveStep(0);
    setAutoRunning(false);
  }, [selectedScenarioKey]);

  useEffect(() => {
    let interval: any;
    if (autoRunning) {
      interval = setInterval(() => {
        setActiveStep((prev) => {
          if (prev >= scenario.stepsCount - 1) {
            setAutoRunning(false);
            return prev;
          }
          return prev + 1;
        });
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [autoRunning, scenario]);

  const handleStepForward = () => {
    if (activeStep < scenario.stepsCount - 1) {
      setActiveStep(activeStep + 1);
    }
  };

  const handleStepBack = () => {
    if (activeStep > 0) {
      setActiveStep(activeStep - 1);
    }
  };

  const handleReset = () => {
    setActiveStep(0);
    setAutoRunning(false);
  };

  // Maps stepper steps to specific rows in the BSL code snippet for display highlight
  const getLineHighlightIndex = (scenarioKey: string, step: number): number => {
    if (scenarioKey === "posting") {
      const mapping = [2, 6, 10, 17, 21, 23, 25];
      return mapping[step] || 0;
    } else if (scenarioKey === "salary") {
      const mapping = [1, 3, 7, 11, 14, 16];
      return mapping[step] || 0;
    } else {
      const mapping = [2, 4, 7, 10, 11];
      return mapping[step] || 0;
    }
  };

  const currentHighlightLine = getLineHighlightIndex(selectedScenarioKey, activeStep);
  const currentVariables = scenario.variables[activeStep] || {};
  const currentSql = scenario.sqlTrace[activeStep] || "";
  const currentDb = scenario.dbState[activeStep] || scenario.dbState[0];

  return (
    <div className="bg-[#1E1E1E] text-gray-250 p-6 rounded-2xl border-4 border-[#333333] shadow-2xl space-y-6 select-none relative overflow-hidden" id="bsl-debugger-wow">
      {/* Absolute top glow banner representing the 'WOW and Working feature' element */}
      <div className="absolute top-0 right-0 transform translate-x-12 -translate-y-1 bg-gradient-to-r from-red-600 to-amber-500 text-white text-[10px] font-black uppercase tracking-widest px-14 py-4 rotate-45 flex items-center gap-1 shadow-lg border-b border-white/20 animate-pulse">
        <Sparkles className="w-3.5 h-3.5" /> ФИШКА! <Sparkles className="w-3.5 h-3.5" />
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <CommandLineIcon className="text-yellow-400 animate-spin-slow w-7 h-7" />
          <h2 className="text-white text-xl md:text-2xl font-black tracking-tight uppercase italic flex items-center gap-2">
            Интерактивный Отладчик BSL и SQL-Трассировщик 1С
          </h2>
        </div>
        <p className="text-gray-400 text-xs max-w-3xl font-medium leading-relaxed">
          Уникальный визуализатор внутренних транзакций СУБД на платформе «1С:Предприятие 8». Наблюдайте, как выполняются блокировки, рассчитывается фактическое вытеснение периодов по графикам, и как СУБД строит виртуальные срезы последних. Сделайте отладку понятной!
        </p>
      </div>

      {/* Scenario select controls tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 border-b border-gray-800 pb-4">
        {(Object.keys(SCENARIOS) as Array<"posting" | "salary" | "slice">).map((key) => {
          const item = SCENARIOS[key];
          const isActive = selectedScenarioKey === key;
          return (
            <button
              key={key}
              onClick={() => setSelectedScenarioKey(key)}
              className={`p-3.5 text-left rounded-xl transition-all cursor-pointer border flex flex-col justify-between ${
                isActive
                  ? "bg-[#FFCC00] text-gray-900 border-[#FFCC00] font-black shadow-lg"
                  : "bg-[#252526] hover:bg-[#2D2D30] border-gray-800 text-gray-400"
              }`}
            >
              <div className="flex justify-between items-center w-full">
                <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                  isActive ? "bg-gray-900/10 text-gray-900" : "bg-gray-800 text-gray-400"
                }`}>
                  {item.category}
                </span>
                {isActive && <Check className="w-4 h-4 text-gray-900" />}
              </div>
              <h3 className="text-xs md:text-sm font-black mt-2 tracking-tight">
                {item.title.split(". ")[1]}
              </h3>
            </button>
          );
        })}
      </div>

      {/* Interactive controls ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#252526] p-3 rounded-xl border border-gray-800">
        <div className="flex items-center gap-2">
          <button
            onClick={handleStepBack}
            disabled={activeStep === 0}
            className={`px-4 py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
              activeStep === 0
                ? "bg-[#1E1E1E] border-gray-800 text-gray-600 cursor-not-allowed"
                : "bg-gray-800 hover:bg-gray-700 border-gray-700 text-white"
            }`}
          >
            Шаг Назад (F9)
          </button>

          <button
            onClick={handleStepForward}
            disabled={activeStep === scenario.stepsCount - 1}
            className={`px-5 py-2.5 text-xs font-black rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
              activeStep === scenario.stepsCount - 1
                ? "bg-[#1E1E1E] border-gray-800 text-gray-600 cursor-not-allowed"
                : "bg-[#FFCC00] hover:bg-[#e6b800] border-[#FFCC00] text-gray-900"
            }`}
          >
            <SkipForward className="w-4 h-4" /> Шаг Вперед (F10)
          </button>

          <button
            onClick={handleReset}
            className="p-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-gray-400 hover:text-white transition-all cursor-pointer"
            title="Сбросить отладку к началу"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setAutoRunning(!autoRunning)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
              autoRunning
                ? "bg-red-950 border-red-700 text-red-300 shadow-inner"
                : "bg-emerald-950 hover:bg-emerald-900 border-emerald-800 text-emerald-300"
            }`}
          >
            <PlayCircle className="w-4 h-4" /> {autoRunning ? "Остановить трассировку" : "Автозапуск (Трассировка)"}
          </button>

          <span className="text-xs text-gray-400 font-mono font-bold bg-[#1E1E1E] px-3 py-1.5 rounded-lg border border-gray-800">
            Шаг: <span className="text-yellow-400 font-black">{activeStep + 1}</span> из <span className="text-gray-500">{scenario.stepsCount}</span>
          </span>
        </div>
      </div>

      {/* Explanations card */}
      <div className="bg-yellow-950/20 border-l-4 border-l-[#FFCC00] p-4 rounded-xl flex items-start gap-3.5 border border-yellow-900/30">
        <AlertCircle className="w-5 h-5 text-[#FFCC00] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-[#FFCC00] font-black text-xs uppercase font-mono tracking-wider">
            Комментарий Справочника по текущему шагу:
          </h4>
          <p className="text-gray-300 text-xs leading-relaxed font-semibold">
            {scenario.stepExplanation[activeStep]}
          </p>
        </div>
      </div>

      {/* Main Debug Panel Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Left column: Code editor with step highlighter */}
        <div className="lg:col-span-6 bg-[#1A1A1C] border border-gray-850 rounded-2xl overflow-hidden flex flex-col justify-between shadow-inner h-[480px]">
          <div className="bg-gray-850 px-4 py-2.5 border-b border-gray-800 flex items-center justify-between">
            <span className="text-xs font-mono text-gray-400 flex items-center gap-1.5 font-bold">
              <Terminal className="w-4 h-4 text-yellow-400" /> bsl_debugger_1c.bsl
            </span>
            <span className="text-[10px] bg-yellow-500/10 text-[#FFCC00] border border-yellow-500/20 font-mono font-bold px-2 py-0.5 rounded-sm uppercase leading-none">
              Модуль Объезда
            </span>
          </div>

          <div className="p-3 font-mono text-xs overflow-y-auto flex-1 space-y-0.5 h-[340px] leading-relaxed select-text">
            {scenario.code.map((line, idx) => {
              const isActive = idx === currentHighlightLine;
              return (
                <div
                  key={idx}
                  className={`flex items-start gap-2 py-0.5 px-2 rounded-md ${
                    isActive 
                      ? "bg-yellow-500/15 text-white border-l-4 border-l-yellow-400 shadow-md transform translate-x-1 font-bold" 
                      : "border-l-4 border-l-transparent text-gray-400"
                  }`}
                >
                  <span className="w-5 text-right font-mono text-gray-600 text-[10px] select-none pr-1">
                    {idx + 1}
                  </span>
                  <span className="w-3 text-yellow-400 select-none">
                    {isActive ? "➔" : " "}
                  </span>
                  <pre className={`whitespace-pre-wrap ${
                    line.isComment 
                      ? "text-green-600 italic font-mono" 
                      : isActive 
                        ? "text-yellow-200" 
                        : "text-amber-100 font-mono"
                  }`}>
                    <code>{line.text}</code>
                  </pre>
                </div>
              );
            })}
          </div>

          {/* Variables block underneath code panel */}
          <div className="p-3 border-t border-gray-800 bg-[#1e1e21] select-text">
            <div className="text-[10px] text-gray-500 font-mono uppercase tracking-widest mb-1.5 font-bold">
              Локальный контекст вызова (Variables):
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              {Object.entries(currentVariables).map(([name, value]) => {
                const isHighlight = name === "Отказ" && value.includes("ИСТИНА") || name === "Блокировка" && value.includes("EXCLUSIVE");
                return (
                  <div key={name} className="bg-gray-900/50 p-1 px-2 rounded border border-gray-800/40 flex justify-between">
                    <span className="text-gray-400">{name}</span>
                    <span className={`font-bold ${isHighlight ? "text-red-500 bg-red-950/20 px-1 rounded" : "text-amber-200"}`}>
                      {value}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column: Dynamic SQL DB Schema and execution tracer */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          
          {/* Databases Tables Ledger view */}
          <div className="bg-[#1A1A1C] border border-gray-850 rounded-2xl p-4 flex flex-col justify-between shadow-inner min-h-[280px]">
            <div>
              <div className="flex items-center justify-between border-b border-gray-800 pb-2 mb-3">
                <span className="text-xs font-mono text-gray-400 flex items-center gap-1.5 font-black uppercase">
                  <Database className="w-4 h-4 text-emerald-400" /> СУБД: {currentDb.title}
                </span>
                
                {currentDb.badge && (
                  <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono font-bold px-2 py-0.5 rounded">
                    {currentDb.badge}
                  </span>
                )}
              </div>

              <div className="overflow-x-auto select-text">
                <table className="w-full text-left border-collapse text-[11px] font-mono">
                  <thead>
                    <tr className="border-b border-gray-800 text-gray-500">
                      {currentDb.columns.map((col) => (
                        <th key={col} className="p-2 py-1.5 font-mono uppercase tracking-wider">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {currentDb.rows.map((row, rIdx) => {
                      const isHighlighted = rIdx === currentDb.highlightedRowIndex;
                      const isLocked = rIdx === currentDb.lockedRowIndex;
                      return (
                        <tr
                          key={rIdx}
                          className={`border-b border-gray-850 transition-all ${
                            isHighlighted
                              ? "bg-yellow-500/10 text-yellow-300 border-l-2 border-l-yellow-400 font-bold"
                              : isLocked
                                ? "bg-red-950/25 text-red-300 border-l-2 border-l-red-500"
                                : "text-gray-300 hover:bg-gray-850"
                          }`}
                        >
                          {currentDb.columns.map((col) => {
                            const val = row[col];
                            return (
                              <td key={col} className="p-2 py-1.5">
                                {col === "Состояние" || col === "Статус Времени" || col === "Статус отсечения" ? (
                                  <span className={`px-1.5 py-0.5 rounded-sm font-bold text-[9px] uppercase ${
                                    String(val).includes("LOCKED") || String(val).includes("ОТСЕЧЕНО") || String(val).includes("ВЫРЕЗАНО")
                                      ? "bg-red-500/10 text-red-400 border border-red-500/20"
                                      : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                  }`}>
                                    {val}
                                  </span>
                                ) : (
                                  val
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-3 text-[10px] text-gray-500 font-mono text-right flex items-center justify-end gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse inline-block" /> 
              База данных PostgreSQL: Изоляция READ COMMITTED
            </div>
          </div>

          {/* Under-the-hood SQL profiler traces panel */}
          <div className="bg-[#151517] border border-gray-850 p-4 rounded-2xl flex-1 flex flex-col justify-between shadow-inner select-text">
            <div>
              <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest block mb-2 font-black">
                🖨️ Запись в профайлер SQL (Command Profiler captures):
              </span>
              <pre className="text-[10px] font-mono text-[#D4D4D4] leading-relaxed bg-[#0F0F11] p-3 rounded-lg border border-gray-900 overflow-x-auto min-h-[90px] whitespace-pre-wrap">
                <code>{currentSql || "-- Ожидание первого такта..."}</code>
              </pre>
            </div>
            
            <div className="text-[9px] uppercase font-mono tracking-wider font-bold text-gray-600 mt-2">
              (Вся SQL-структура формируется ядром 1С автоматически по метаданным)
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

function CommandLineIcon({ className }: { className?: string }) {
  return (
    <svg 
      className={className} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" y1="19" x2="20" y2="19" />
    </svg>
  );
}
