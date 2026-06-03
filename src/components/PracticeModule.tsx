import React, { useState } from "react";
import { Check, X, ArrowUp, ArrowDown, HelpCircle, Code, Eye, RefreshCw, Layers, Sparkles, CheckCircle, Info } from "lucide-react";

export interface PracticeQuestion {
  id: string;
  type: "closed" | "sequencing" | "open";
  title: string;
  questionText: string;
  // Closed question fields
  options?: string[];
  correctOptionIndex?: number;
  explanation?: string;
  // Sequencing question fields
  sequenceItems?: string[]; // items that need to be ordered
  correctSequenceIndexes?: number[]; // correct indices in order, e.g. [2, 0, 1, 3]
  // Open question fields
  placeholder?: string;
  requiredKeywords?: string[]; // keywords to match statically
  sampleSolution?: string;
}

export interface Practice {
  id: number;
  title: string;
  subtitle: string;
  difficulty: "Базовый" | "Профи" | "Эксперт";
  description: string;
  questions: PracticeQuestion[];
}

export const PRACTICES_DATA: Practice[] = [
  {
    id: 1,
    title: "Клиент-серверное взаимодействие форм",
    subtitle: "Оптимизация вызовов управляемой формы",
    difficulty: "Базовый",
    description: "Раздел посвящен правильному распределению контекста между клиентом и сервером. Научитесь задействовать контекстные &БезКонтекста процедуры.",
    questions: [
      {
        id: "p1_q1",
        type: "closed",
        title: "Оптимальный вызов расчетной функции",
        questionText: "Какая директива компиляции должна быть установлена у серверной функции управляемой формы, если ей требуется только рассчитать формулу на основе переданных параметров из ТЧ без изменения элементов формы?",
        options: [
          "&НаСервере",
          "&НаКлиентеНаСервереБезКонтекста",
          "&НаСервереБезКонтекста",
          "&НаКлиенте"
        ],
        correctOptionIndex: 2,
        explanation: "Директива &НаСервереБезКонтекста исключает передачу реквизитов формы на сервер и обратно, существенно снижая накладные расходы."
      },
      {
        id: "p1_q2",
        type: "sequencing",
        title: "Жизненный цикл формы при запуске",
        questionText: "Расположите этапы инициализации и открытия управляемой формы в правильном хронологическом порядке (сверху вниз):",
        sequenceItems: [
          "Отображение готового интерфейса формы пользователю на клиенте",
          "Событие 'ПриОткрытии' на стороне клиента (запуск диалогов)",
          "Выгрузка облегченного контекста данных формы на клиентское приложение",
          "Событие 'ПриСозданииНаСервере' (чтение реквизитов, заполнение структуры элементов)"
        ],
        correctSequenceIndexes: [3, 2, 1, 0],
        explanation: "Сначала на сервере отрабатывают серверные обработчики, затем данные передаются на клиент, вызывается ПриОткрытии и происходит рендеринг формы."
      },
      {
        id: "p1_q3",
        type: "open",
        title: "Синтаксис БезКонтекста",
        questionText: "Напишите правильное объявление экспортной серверной функции общего модуля, которая выполняет вычисления без контекста. Имя функции: 'ПолучитьКо коэффициент', параметр: 'ДоговорСсылка'.",
        placeholder: "Функция ПолучитьКоэффициент...   КонецФункции",
        requiredKeywords: ["Функция", "Экспорт", "КонецФункции", "ДоговорСсылка"],
        sampleSolution: `&НаСервереБезКонтекста
Функция ПолучитьКоэффициент(ДоговорСсылка) Экспорт
	// Логика расчета
	Возврат 1.15;
КонецФункции`
      }
    ]
  },
  {
    id: 2,
    title: "Остатки в оперативном учете",
    subtitle: "Проведение документов с защитой от 'минуса'",
    difficulty: "Профи",
    description: "Разберитесь в тонкостях установки управляемой блокировки данных и разработке пакетного запроса контроля остатков.",
    questions: [
      {
        id: "p2_q1",
        type: "closed",
        title: "Время установки блокировки",
        questionText: "Где по правилам платформы должна устанавливаться управляемая транзакционная блокировка в обработчике проведения?",
        options: [
          "В самом начале транзакции, строго ДО выполнения пакетного SQL-запроса к остаткам",
          "Внутри цикла обхода выборки остатков, когда дефицит уже обнаружен",
          "Параллельно с записью новых движений в конце процедуры"
        ],
        correctOptionIndex: 0,
        explanation: "Установка блокировки ДО чтения гарантирует, что параллельные сессии не прочитают те же остатки, защищая от состояния гонки (Race Condition)."
      },
      {
        id: "p2_q2",
        type: "sequencing",
        title: "Алгоритм проведения документа",
        questionText: "Выстройте правильный порядок действий в транзакции проведения с контролем остатков (новая методика):",
        sequenceItems: [
          "Запись движений документа в БД со значением флага Записывать = Истина",
          "Объявление объекта 'БлокировкаДанных' и принудительная блокировка по ресурсам",
          "Выполнение пакетного запроса для получения остатков товаров",
          "Сравнение свободных остатков с требуемым объемом, взведение флага Отказ = Истина"
        ],
        correctSequenceIndexes: [1, 0, 2, 3],
        explanation: "Новая методика проведения сначала записывает движения без проверки, ставит блокировку на остатки по регистру, вычитывает остатки запросом и проверяет превышение."
      },
      {
        id: "p2_q3",
        type: "open",
        title: "Программная установка блокировки",
        questionText: "Напишите код создания и заполнения объекта блокировки для регистра остатков 'ОстаткиТоваров' по измерению 'Номенклатура' с использованием источника данных в виде переменной 'ТаблицаТоваров'.",
        placeholder: "Блокировка = Новый БлокировкаДанных; ... Блокировка.Заблокировать();",
        requiredKeywords: ["Новый БлокировкаДанных", "Добавить", "РегистрНакопления.ОстаткиТоваров", "Заблокировать()"],
        sampleSolution: `Блокировка = Новый БлокировкаДанных;
ЭлементБлокировки = Блокировка.Добавить("РегистрНакопления.ОстаткиТоваров");
ЭлементБлокировки.ИсточникДанных = ТаблицаТоваров;
ЭлементБлокировки.ИспользоватьИзИсточникаДанных("Номенклатура", "Номенклатура");
Блокировка.Заблокировать();`
      }
    ]
  },
  {
    id: 3,
    title: "Вытеснение в периодах расчетов",
    subtitle: "Механизмы начисления зарплаты",
    difficulty: "Эксперт",
    description: "Настройте правильную запись набора для корректного вычисления фактически отработанного времени с учетом больничных.",
    questions: [
      {
        id: "p3_q1",
        type: "closed",
        title: "Промежуточная запись набора",
        questionText: "Почему при расчете результатов начислений регистров расчета обязательна промежуточная запись Движений с признаком Записать()? ",
        options: [
          "Чтобы перераспределить оперативную память на сервере СУБД",
          "Чтобы генератор периодов действия рассчитал фактические интервалы (с вытеснением) для виртуальной таблицы данных графика",
          "Для удаления транзакционного лога сервера 1С"
        ],
        correctOptionIndex: 1,
        explanation: "Только после физической записи набора в БД платформа 1С проводит расчет пересечений периодов вытеснения, формируя таблицу 'ДанныеГрафика'."
      },
      {
        id: "p3_q2",
        type: "sequencing",
        title: "Этапы начисления сложного расчета",
        questionText: "Расположите шаги расчета планового оклада сотрудников по графику вытеснения:",
        sequenceItems: [
          "Формирование и запись пустых строк движений с периодами действия",
          "Выполнение SQL-запроса к виртуальной таблице 'ДанныеГрафика' с отбором по регистратору",
          "Вычисление суммы по формуле: Оклад / НормаДней * ОтработаноДней",
          "Запись рассчитанных результатов в регистр расчета с флагом Истина (Записывать = Истина)"
        ],
        correctSequenceIndexes: [0, 1, 2, 3],
        explanation: "Сначала записываются движения для фиксации периодов, затем запрашиваются посчитанные рабочие дни из ДанныеГрафика, вычисляется формула, и итоги записываются в БД."
      },
      {
        id: "p3_q3",
        type: "open",
        title: "Формула расчета оклада",
        questionText: "Напишите фрагмент кода BSL, выполняющий расчет результирующего оклада. Используйте переменные: 'Оклад', 'Норма' (норма дней), 'Факт' (отработанные дни). Результат присвойте переменной 'Результат'. Предусмотрите проверку деления на ноль.",
        placeholder: "Если Норма > 0 Тогда ... Результат = ... Иначе ... КонецЕсли;",
        requiredKeywords: ["Если", "Иначе", "КонецЕсли", "Результат", "/"],
        sampleSolution: `Если Норма > 0 Тогда
	Результат = Оклад / Норма * Факт;
Иначе
	Результат = 0;
КонецЕсли;`
      }
    ]
  },
  {
    id: 4,
    title: "Компоновка отчетов СКД",
    subtitle: "Сводная отчетность без ручного программирования",
    difficulty: "Базовый",
    description: "Изучите основы Системы Компоновки Данных (СКД), применение ресурсов и настройку условных оформлений.",
    questions: [
      {
        id: "p4_q1",
        type: "closed",
        title: "Каноническое условное оформление",
        questionText: "В соответствии со стандартами 1С, как следует организовывать подсветку просроченной дебиторской задолженности красным цветом в отчете?",
        options: [
          "Путем циклического перебора ячеек выведенного Табличного Документа и присвоения свойства ЦветФона",
          "Декларативной настройкой на вкладке 'Условное оформление' в Схеме компоновки данных (СКД)",
          "Написанием обработчика события 'ПриВыводеСтроки' на клиенте"
        ],
        correctOptionIndex: 1,
        explanation: "Использование декларативных средств СКД гарантирует экономию ресурсов сервера приложений и стабильную работу в веб-клиенте."
      },
      {
        id: "p4_q2",
        type: "sequencing",
        title: "Программный запуск отчета СКД",
        questionText: "Постройте точную последовательность шагов для программного формирования отчета на базе Схемы СКД:",
        sequenceItems: [
          "Инициализация процессора компоновки данных для сборки макета с параметрами",
          "Заполнение настроек компоновщика по умолчанию или из пользовательских опций",
          "Вызов процессора вывода для отрисовки результирующего Табличного Документа",
          "Создание Схемы компоновки из XML-файла или макета объекта метаданных"
        ],
        correctSequenceIndexes: [3, 1, 0, 2],
        explanation: "Сначала извлекается Схема, затем инициализируются настройки Компоновщика, Процессор сборки объединяет схему и настройки, и ПроцессорВывода выполняет рендеринг."
      },
      {
        id: "p4_q3",
        type: "open",
        title: "Агрегирование ресурсов в СКД",
        questionText: "Опишите строкой на встроенном языке расчет остатка оборотного ресурса СКД 'СуммаВыручкиОборот' во вкладке ресурсов (по стандарту 1С).",
        placeholder: "Сумма(СуммаВыручкиОборот)",
        requiredKeywords: ["Сумма", "СуммаВыручкиОборот"],
        sampleSolution: "Сумма(СуммаВыручкиОборот)"
      }
    ]
  },
  {
    id: 5,
    title: "Разрешение взаимных блокировок (Deadlocks)",
    subtitle: "Анализ и обход конфликтных ситуаций",
    difficulty: "Эксперт",
    description: "Разберитесь в причинах появления мертвых блокировок (Deadlock) СУБД в 1С и изучите канонические методы их недопущения.",
    questions: [
      {
        id: "p5_q1",
        type: "closed",
        title: "Причина появления Deadlock",
        questionText: "Какое поведение прикладного кода гарантированно порождает Deadlock при параллельной работе пользователей?",
        options: [
          "Одновременное считывание данных из одного и того же справочника без транзакций",
          "Обратный (непоследовательный) порядок блокировки одних и тех же таблиц СУБД в двух параллельно исполняемых процедурах",
          "Использование временных таблиц в пакетном запросе"
        ],
        correctOptionIndex: 1,
        explanation: "Если Транзакция №1 блокирует ресурс А, а потом Б, а Транзакция №2 наоборот блокирует сначала Б, а потом А, возникает дедлок: обе ждут освобождения ресурсов друг друга."
      },
      {
        id: "p5_q2",
        type: "sequencing",
        title: "Хронология обхода дедлоков в коде",
        questionText: "Расположите мероприятия по расследованию и устранению Deadlocks в правильном порядке:",
        sequenceItems: [
          "Изучение графа блокировок в логах технологического журнала (событие TDEADLOCK)",
          "Нахождение проблемных участков исходного кода и задействованных таблиц",
          "Выстраивание строго единообразного порядка наложения блокировок на таблицы во всех транзакциях",
          "Повторное нагрузочное тестирование системы в многопоточном режиме"
        ],
        correctSequenceIndexes: [0, 1, 2, 3],
        explanation: "Сначала через ТЖ фиксируется факт дедлока, локализуются строки кода, синхронизируется порядок наложения блокировок в модулях разработчиком, и система тестируется."
      },
      {
        id: "p5_q3",
        type: "open",
        title: "Параметры транзакции",
        questionText: "Напишите вызов метода транзакции на встроенном языке у объекта 'ПараметрыБлокировки' для принудительного ограничения времени ожидания в 12 секунд.",
        placeholder: "ПараметрыБлокировки.ВремяОжиданияБлокировки = 12;",
        requiredKeywords: ["ВремяОжиданияБлокировки", "12"],
        sampleSolution: "ПараметрыБлокировки.ВремяОжиданияБлокировки = 12;"
      }
    ]
  },
  {
    id: 6,
    title: "Временные таблицы в пакетных запросах",
    subtitle: "Повышение производительности БД",
    difficulty: "Профи",
    description: "Разберитесь с созданием и связыванием временных таблиц через менеджер временных таблиц в 1С.",
    questions: [
      {
        id: "p6_q1",
        type: "closed",
        title: "Менеджер Временных Таблиц",
        questionText: "Какой объект необходимо создать в коде 1С, чтобы использовать временную таблицу, созданную в первом XML-запросе, во втором совершенно независимом программном запросе?",
        options: [
          "Общий модуль СУБД",
          "МенеджерВременныхТаблиц",
          "ВременноеСессионноеХранилище",
          "ТабличнаяЗапись"
        ],
        correctOptionIndex: 1,
        explanation: "МенеджерВременныхТаблиц удерживает в сессионном кэше СУБД созданные таблицы temp-db в рамках работы текущего сеанса."
      },
      {
        id: "p6_q2",
        type: "sequencing",
        title: "Конвейер пакетного запроса",
        questionText: "Выстройте правильную последовательность сборки пакетного запроса с временной таблицей товара:",
        sequenceItems: [
          "Первая секция запроса: извлечение данных из ТЧ документа, группировка, инструкция 'ПОМЕСТИТЬ ВТ_Товары'",
          "Разделитель секций запроса (символ ';')",
          "Вторая секция запроса: 'ВЫБРАТЬ' из ВТ_Товары с левым соединением с регистром остатков",
          "Передача параметров в объект Запрос и запуск выполнения"
        ],
        correctSequenceIndexes: [0, 1, 2, 3],
        explanation: "Сначала идет исходная секция с помещением во временную таблицу, далее точка с запятой, потом выборка-соединение со Временной Таблицей, и в конце передаются параметры и выполняется запрос."
      },
      {
        id: "p6_q3",
        type: "open",
        title: "Создание менеджера ВТ",
        questionText: "Напишите строку инициализации нового менеджера временных таблиц и привязку его к созданному объекту 'Запрос'.",
        placeholder: "Запрос.МенеджерВременныхТаблиц = Новый МенеджерВременныхТаблиц;",
        requiredKeywords: ["Новый МенеджерВременныхТаблиц", "Запрос.МенеджерВременныхТаблиц"],
        sampleSolution: "Запрос.МенеджерВременныхТаблиц = Новый МенеджерВременныхТаблиц;"
      }
    ]
  },
  {
    id: 7,
    title: "Оптимизация БезКонтекстных вызовов",
    subtitle: "Идеальные легковесные вызовы",
    difficulty: "Базовый",
    description: "Освойте полную ликвидацию лишнего трафика при частых серверных вычислениях с клиентского приложения.",
    questions: [
      {
        id: "p7_q1",
        type: "closed",
        title: "Доступность реквизитов формы",
        questionText: "Какое наступает ограничение при вызове процедуры с директивой &НаСервереБезКонтекста?",
        options: [
          "Сервер полностью перестает работать",
          "В коде процедуры недоступен контекст формы — реквизиты (включая 'Объект') и visual-элементы 'Элементы'",
          "Нельзя выполнять SQL-запросы к БД"
        ],
        correctOptionIndex: 1,
        explanation: "Это главное свойство БезКонтекста — экономия трафика за счет полного отказа от чтения/записи визуального состояния формы в момент вызова."
      },
      {
        id: "p7_q2",
        type: "sequencing",
        title: "Принцип передачи данных",
        questionText: "Воссоздайте хронологический путь передачи параметров в БезКонтекстном вызове:",
        sequenceItems: [
          "Сбор конкретных значений (например, ИзмерениеСсылка) в коде на клиенте",
          "Передача параметров в аргументы вызова функции БезКонтекста",
          "Прием сервером аргументов, выполнение легкого чтения из СУБД",
          "Возврат рассчитанного примитивного значения обратно на клиентское приложение"
        ],
        correctSequenceIndexes: [0, 1, 2, 3],
        explanation: "Мы упаковываем только нужные Ссылки на клиенте, вызываем серверную функцию, сервер считает значение и отдает легкий результат на клиент."
      },
      {
        id: "p7_q3",
        type: "open",
        title: "Защищенная функция БезКонтекста",
        questionText: "Напишите правильный заголовок процедуры с директивой компиляции на сервере без контекста с именем 'ПересчитатьСумму' и входными параметрами 'Цена', 'Количество'.",
        placeholder: "&НаСервере... Процедура ПересчитатьСумму...",
        requiredKeywords: ["&НаСервереБезКонтекста", "Процедура", "ПересчитатьСумму", "Цена", "Количество"],
        sampleSolution: `&НаСервереБезКонтекста
Процедура ПересчитатьСумму(Цена, Количество)`
      }
    ]
  },
  {
    id: 8,
    title: "Индексирование в запросах и БД",
    subtitle: "Предотвращение полного сканирования таблиц",
    difficulty: "Профи",
    description: "Индексы — основа быстродействия. Научитесь применять индексирование временных таблиц в 1С.",
    questions: [
      {
        id: "p8_q1",
        type: "closed",
        title: "Обязательное индексирование",
        questionText: "В каком случае временную таблицу в запросе 1С требуется индексировать принудительно?",
        options: [
          "Если объем строк таблицы превышает 10-20 единиц и по ней осуществляется соединение СУБД (JOIN) со сторонними таблицами",
          "Только если таблица содержит даты",
          "Если запрос пишется для мобильной платформы"
        ],
        correctOptionIndex: 0,
        explanation: "Без индекса по соединяемым полям СУБД будет выполнять крайне медленный Full Table Scan (Seq Scan) для каждой строки."
      },
      {
        id: "p8_q2",
        type: "sequencing",
        title: "Синтаксическая структура индексации",
        questionText: "Выстройте правильный синтаксический порядок описания временной таблицы с индексами:",
        sequenceItems: [
          "Секция 'ВЫБРАТЬ ... ПОМЕСТИТЬ ВТ_Товары'",
          "Секция агрегатов и группировок 'ГРУППИРОВАТЬ ПО ...'",
          "Ключевая синтаксическая строка 'ИНДЕКСИРОВАТЬ ПО'",
          "Перечисление колонок временной таблицы через запятую (например, Номенклатура)"
        ],
        correctSequenceIndexes: [0, 1, 2, 3],
        explanation: "Конструкция ИНДЕКСИРОВАТЬ ПО пишется в самом конце запроса помещения во временную таблицу, строго после описания источника и группировок."
      },
      {
        id: "p8_q3",
        type: "open",
        title: "Синтаксис индексирования",
        questionText: "Напишите окончание BSL-запроса, в котором временная таблица индексируется по полю 'Склад' и 'Номенклатура'. Используйте стандартный синтаксис 1С большими буквами.",
        placeholder: "ИНДЕКСИРОВАТЬ ПО Склад, Номенклатура",
        requiredKeywords: ["ИНДЕКСИРОВАТЬ ПО", "Склад", "Номенклатура"],
        sampleSolution: "ИНДЕКСИРОВАТЬ ПО Склад, Номенклатура"
      }
    ]
  },
  {
    id: 9,
    title: "Программные отборы Динамических списков",
    subtitle: "Эффективное управление списками",
    difficulty: "Базовый",
    description: "Научитесь программно управлять быстрыми отборами динамического списка на встроенном языке.",
    questions: [
      {
        id: "p9_q1",
        type: "closed",
        title: "Каноническое наложение фильтра",
        questionText: "Как правильно наложить быстрый отбор по конкретному менеджеру в реквизите 'Список' на форме?",
        options: [
          "Считать весь список в ТаблицуЗначений, удалить ненужные строки циклом на сервере",
          "Использовать обращение к коллекции 'Список.Отбор.Элементы.Добавить()' типа 'ЭлементОтбораКомпоновкиДанных'",
          "Прописать фильтр в SQL-коде драйвера сервера лично"
        ],
        correctOptionIndex: 1,
        explanation: "Этот механизм транслирует параметры напрямую в СУБД, отсекая строки на самом низком уровне с максимальным быстродействием."
      },
      {
        id: "p9_q2",
        type: "sequencing",
        title: "Сборка элемента отбора",
        questionText: "Расположите строки написания отбора в правильном логическом порядке:",
        sequenceItems: [
          "Добавление нового элемента в коллекцию Список.Отбор.Элементы",
          "Заполнение свойства 'ЛевоеЗначение' (Новый ПолеКомпоновкиДанных)",
          "Назначение вида сравнения (ВидСравненияКомпоновкиДанных.Равно)",
          "Назначение значения отбора в свойство 'ПравоеЗначение' и взведение признака 'Использование'"
        ],
        correctSequenceIndexes: [0, 1, 2, 3],
        explanation: "Сначала добавляем элемент, затем указываем ЛевоеЗначение, привязываем тип сравнения (Равно) и присваиваем окончательное ПравоеЗначение с флагом активности."
      },
      {
        id: "p9_q3",
        type: "open",
        title: "Свойство поля компоновки",
        questionText: "Напишите строку кода BSL, создающую объект левого значения отбора для поля 'Контрагент' динамического списка.",
        placeholder: "ЭлементОтбора.ЛевоеЗначение = Новый ПолеКомпоновкиДанных(\"Контрагент\");",
        requiredKeywords: ["Новый ПолеКомпоновкиДанных", "Контрагент"],
        sampleSolution: "ЭлементОтбора.ЛевоеЗначение = Новый ПолеКомпоновкиДанных(\"Контрагент\");"
      }
    ]
  },
  {
    id: 10,
    title: "Печать документов в общих модулях",
    subtitle: "Модули менеджеров и печатные формы",
    difficulty: "Профи",
    description: "Изучите стандарты БСП для генерации красивых макетов печатных форм документов без привязки к контексту сеанса.",
    questions: [
      {
        id: "p10_q1",
        type: "closed",
        title: "Модуль размещения процедуры печати",
        questionText: "В соответствии со стандартами разработки фирмы 1С, в каком модуле должна быть объявлена процедура генерации печатных форм Печать()?",
        options: [
          "В Модуле управляемого приложения",
          "В Модуле Формы документа",
          "В Модуле Менеджера конкретного документа (объекта метаданных)"
        ],
        correctOptionIndex: 2,
        explanation: "Это позволяет вызывать печать группой документов из списков без надобности открывать и считывать формы документов в память."
      },
      {
        id: "p10_q2",
        type: "sequencing",
        title: "Конвейер вывода областей печатной формы",
        questionText: "Расположите этапы заполнения и вывода печатного макета СУБД:",
        sequenceItems: [
          "Получение структуры макета со всеми описанными областями из метаданных",
          "Инициализация результирующего объекта 'ТабличныйДокумент' в памяти сервера",
          "Извлечение области 'Шапка', заполнение её параметров из реквизитов документа и вывод в ТабДок",
          "Многократный детальный вывод областей 'Строка' по строкам табличной части документа",
          "Итоговый вывод области 'Подвал' с подсчитанными суммами и возврат Табличного Документа"
        ],
        correctSequenceIndexes: [1, 0, 2, 3, 4],
        explanation: "Сначала инициализируется итоговый ТабДок, получается макет, по очереди извлекаются и выводятся области Шапка, Строка (в цикле) и Подвал."
      },
      {
        id: "p10_q3",
        type: "open",
        title: "Извлечение макета в коде",
        questionText: "Напишите строку BSL, извлекающую макет печатного бланка с именем 'МакетПечати' из менеджера текущего документа во встроенную переменную 'Макет'.",
        placeholder: "Макет = ПолучитьМакет(\"МакетПечати\");",
        requiredKeywords: ["ПолучитьМакет", "МакетПечати"],
        sampleSolution: "Макет = ПолучитьМакет(\"МакетПечати\");"
      }
    ]
  }
];

export default function PracticeModule({ progress, onUpdateProgress }: { progress: any; onUpdateProgress?: (newProgress: any) => void }) {
  const [selectedPracticeId, setSelectedPracticeId] = useState<number>(1);
  const [answers, setAnswers] = useState<Record<string, { closedAnswer?: number; seqAnswer?: number[]; openAnswer?: string }>>({});
  const [results, setResults] = useState<Record<string, { isCorrect: boolean; showFeedback: boolean }>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});

  const activePractice = PRACTICES_DATA.find(p => p.id === selectedPracticeId) || PRACTICES_DATA[0];

  // Helper for reordering sequencing questions
  const handleMoveSequenceItem = (qId: string, itemIndex: number, direction: "up" | "down") => {
    const q = activePractice.questions.find(quest => quest.id === qId);
    if (!q || !q.sequenceItems) return;

    const currentOrder = answers[qId]?.seqAnswer || Array.from({ length: q.sequenceItems.length }, (_, i) => i);
    const newOrder = [...currentOrder];

    const position = newOrder.indexOf(itemIndex);
    if (position === -1) return;

    if (direction === "up" && position > 0) {
      // swap with previous
      const temp = newOrder[position - 1];
      newOrder[position - 1] = newOrder[position];
      newOrder[position] = temp;
    } else if (direction === "down" && position < newOrder.length - 1) {
      // swap with next
      const temp = newOrder[position + 1];
      newOrder[position + 1] = newOrder[position];
      newOrder[position] = temp;
    }

    setAnswers(prev => ({
      ...prev,
      [qId]: { ...prev[qId], seqAnswer: newOrder }
    }));
  };

  const handleOpenInputChange = (qId: string, value: string) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: { ...prev[qId], openAnswer: value }
    }));
  };

  const handleClosedAnswerSelect = (qId: string, optIndex: number) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: { ...prev[qId], closedAnswer: optIndex }
    }));
  };

  const verifyQuestion = (q: PracticeQuestion) => {
    const answer = answers[q.id];
    let isCorrect = false;

    if (q.type === "closed") {
      isCorrect = answer?.closedAnswer === q.correctOptionIndex;
    } else if (q.type === "sequencing") {
      const userSeq = answer?.seqAnswer || Array.from({ length: q.sequenceItems!.length }, (_, i) => i);
      const correctSeq = q.correctSequenceIndexes!;
      isCorrect = userSeq.length === correctSeq.length && userSeq.every((val, idx) => val === correctSeq[idx]);
    } else if (q.type === "open") {
      const text = (answer?.openAnswer || "").toLowerCase().replace(/\s/g, "");
      if (q.requiredKeywords) {
        // verify that all required keywords are present
        isCorrect = q.requiredKeywords.every(kw => {
          const kwClean = kw.toLowerCase().replace(/\s/g, "");
          return text.includes(kwClean);
        });
      } else {
        isCorrect = text.length > 5;
      }
    }

    setResults(prev => ({
      ...prev,
      [q.id]: { isCorrect, showFeedback: true }
    }));
  };

  const toggleSolutionReveal = (qId: string) => {
    setRevealedSolutions(prev => ({
      ...prev,
      [qId]: !prev[qId]
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Practices Sidebar list */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow p-5 space-y-4">
          <div className="flex items-center gap-1.5 border-b border-gray-150 pb-2">
            <Layers className="w-4 h-4 text-[#E30613]" />
            <h3 className="text-xs font-mono font-black text-gray-500 uppercase tracking-widest">
              Сборник практикумов
            </h3>
          </div>

          <p className="text-xs text-gray-400 font-semibold leading-relaxed">
            Интерактивные автономные практические задания с автоматической проверкой ответов и эталонными выкладками.
          </p>

          <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
            {PRACTICES_DATA.map((p) => {
              const isSelected = p.id === selectedPracticeId;
              // Check how many questions verified correct in this practice
              const verifiedInPractice = p.questions.filter(q => results[q.id]?.showFeedback && results[q.id]?.isCorrect).length;
              const totalInPractice = p.questions.length;

              return (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedPracticeId(p.id);
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-1.5 ${
                    isSelected
                      ? "bg-gray-100 border-[#E30613] text-gray-900 font-bold"
                      : "bg-gray-50 hover:bg-gray-100/50 border-gray-200 text-gray-700"
                  }`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className={`text-[8.5px] font-bold font-mono px-2 py-0.5 rounded border ${
                      p.difficulty === "Базовый" ? "bg-amber-50 text-amber-600 border-amber-200" :
                      p.difficulty === "Профи" ? "bg-red-50 text-[#E30613] border-red-200" :
                      "bg-purple-50 text-purple-600 border-purple-200"
                    }`}>
                      {p.difficulty}
                    </span>

                    {verifiedInPractice > 0 && (
                      <span className={`text-[10px] font-bold font-mono px-2 py-0.2 rounded-full ${
                        verifiedInPractice === totalInPractice ? "bg-emerald-100 text-emerald-800" : "bg-blue-100 text-blue-800"
                      }`}>
                        {verifiedInPractice} / {totalInPractice} выполнено
                      </span>
                    )}
                  </div>

                  <h4 className="text-xs font-black tracking-tight leading-snug line-clamp-2">
                    {p.id}. {p.title}
                  </h4>
                  <p className="text-[10.5px] text-gray-400 font-medium leading-none font-sans line-clamp-1">
                    {p.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Practice Workspace */}
      <div className="lg:col-span-8 space-y-6">
        <div className="bg-white rounded-2xl border border-gray-200 shadow p-6 space-y-4">
          <div className="pb-4 border-b border-gray-150">
            <div className="flex items-center gap-1.5 text-[9px] font-mono font-black text-[#E30613] uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" /> Лабораторный Практикум {activePractice.id}
            </div>
            <h2 className="text-lg md:text-xl font-extrabold text-gray-950">
              {activePractice.title}
            </h2>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed font-semibold">
              {activePractice.description}
            </p>
          </div>

          <div className="space-y-6">
            {activePractice.questions.map((q, questIndex) => {
              const r = results[q.id];
              const ans = answers[q.id];
              const isRevealed = revealedSolutions[q.id];

              return (
                <div key={q.id} className="p-5 bg-gray-50 border border-gray-200 rounded-xl space-y-4 relative overflow-hidden transition-all">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[9.5px] font-mono font-black text-gray-400 uppercase tracking-widest">
                        ЗАДАНИЕ {questIndex + 1} • {
                          q.type === "closed" ? "Один ответ (Закрытый вопрос)" :
                          q.type === "sequencing" ? "Логическая последовательность вызовов" :
                          "Открытый вопрос (Анализ BSL)"
                        }
                      </span>
                      <h3 className="text-sm font-extrabold text-gray-900 leading-tight">
                        {q.title}
                      </h3>
                    </div>

                    {r?.showFeedback && (
                      <div className={`flex items-center gap-1 text-xs font-black uppercase px-2.5 py-1 rounded-lg ${
                        r.isCorrect ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                      }`}>
                        {r.isCorrect ? (
                          <>
                            <Check className="w-4 h-4" /> Верно
                          </>
                        ) : (
                          <>
                            <X className="w-4 h-4" /> Ошибка
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-gray-700 leading-relaxed font-semibold">
                    {q.questionText}
                  </p>

                  {/* Rendering Closed Options Selection */}
                  {q.type === "closed" && q.options && (
                    <div className="space-y-1.5 pt-1">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = ans?.closedAnswer === optIdx;
                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleClosedAnswerSelect(q.id, optIdx)}
                            className={`w-full text-left px-4 py-3 rounded-xl border text-xs transition-all cursor-pointer flex gap-3 ${
                              isSelected
                                ? "bg-amber-50 border-amber-300 text-gray-900 font-bold"
                                : "bg-white hover:bg-gray-100/50 border-gray-150 text-gray-700"
                            }`}
                          >
                            <span className="font-mono text-gray-450 font-bold">{optIdx + 1}.</span>
                            <span className="flex-1 leading-tight">{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Rendering Sequencing Order Controls */}
                  {q.type === "sequencing" && q.sequenceItems && (
                    <div className="space-y-2 pt-1">
                      <div className="bg-amber-50 border border-amber-150 rounded-xl p-3 text-[11px] text-amber-800 flex items-start gap-1.5 mb-2 leading-tight">
                        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        Используйте стрелочки справа от элементов, чтобы переместить их вверх или вниз для воссоздания верного алгоритма сверху вниз.
                      </div>

                      <div className="space-y-1.5">
                        {(() => {
                          const order = ans?.seqAnswer || Array.from({ length: q.sequenceItems.length }, (_, i) => i);
                          return order.map((itemIdx, seqPos) => {
                            const itemText = q.sequenceItems![itemIdx];
                            return (
                              <div
                                key={itemIdx}
                                className="bg-white border border-gray-150 rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-xs shadow-sm hover:border-gray-350 transition-all"
                              >
                                <div className="flex items-center gap-3">
                                  <span className="h-5 w-5 bg-gray-100 rounded-full font-mono text-gray-500 font-bold flex items-center justify-center text-[10.5px]">
                                    {seqPos + 1}
                                  </span>
                                  <span className="text-gray-700 font-medium leading-snug">{itemText}</span>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    onClick={() => handleMoveSequenceItem(q.id, itemIdx, "up")}
                                    disabled={seqPos === 0}
                                    className={`p-1.5 rounded hover:bg-gray-100 transition-colors cursor-pointer ${
                                      seqPos === 0 ? "text-gray-200 cursor-not-allowed" : "text-gray-400 hover:text-gray-700"
                                    }`}
                                  >
                                    <ArrowUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleMoveSequenceItem(q.id, itemIdx, "down")}
                                    disabled={seqPos === q.sequenceItems!.length - 1}
                                    className={`p-1.5 rounded hover:bg-gray-100 transition-colors cursor-pointer ${
                                      seqPos === q.sequenceItems!.length - 1 ? "text-gray-200 cursor-not-allowed" : "text-gray-400 hover:text-gray-700"
                                    }`}
                                  >
                                    <ArrowDown className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>
                  )}

                  {/* Rendering Open Input Field */}
                  {q.type === "open" && (
                    <div className="space-y-2 pt-1 font-mono">
                      <textarea
                        value={ans?.openAnswer || ""}
                        onChange={(e) => handleOpenInputChange(q.id, e.target.value)}
                        className="w-full h-32 bg-[#1A1A1A] text-amber-200 border border-[#333] rounded-xl p-3.5 text-xs focus:ring-1 focus:ring-amber-400 focus:outline-none placeholder-gray-600 resize-none font-mono"
                        placeholder={q.placeholder || "Наберите код на встроенном языке 1С:"}
                      />
                      <div className="text-[10px] text-gray-550 flex items-center gap-1 leading-none">
                        <Code className="w-3 h-3" /> Статический парсер будет проверять ключевые операторы встроенного языка.
                      </div>
                    </div>
                  )}

                  {/* Explanation feedback */}
                  {r?.showFeedback && r.isCorrect && q.explanation && (
                    <div className="bg-emerald-50 border border-emerald-150 rounded-xl p-3 text-[11px] text-emerald-800 leading-relaxed font-sans">
                      <span className="font-bold">Пояснение:</span> {q.explanation}
                    </div>
                  )}

                  {/* Explanation wrong feedback */}
                  {r?.showFeedback && !r.isCorrect && (
                    <div className="bg-rose-50 border border-rose-150 rounded-xl p-3 text-[11px] text-rose-800 leading-relaxed font-sans">
                      <span className="font-bold">Рекомендация:</span> Ответ не совпадает с логическими стандартами. Попробуйте еще раз или разверните эталонное решение ниже для консультации.
                    </div>
                  )}

                  {/* Evaluation Actions bar */}
                  <div className="flex gap-2 justify-end border-t border-gray-150/50 pt-3">
                    <button
                      onClick={() => toggleSolutionReveal(q.id)}
                      className="bg-transparent hover:bg-gray-100 text-gray-500 hover:text-gray-800 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 border border-gray-200 cursor-pointer shadow-sm font-sans"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {isRevealed ? "Скрыть эталон" : "Эталонное решение"}
                    </button>

                    <button
                      onClick={() => verifyQuestion(q)}
                      className="bg-gray-900 hover:bg-[#E30613] text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer font-sans"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      Проверить ответ
                    </button>
                  </div>

                  {/* Model Solution Box */}
                  {isRevealed && q.sampleSolution && (
                    <div className="mt-3 border-t border-gray-200 pt-3 font-mono text-[11.5px] leading-relaxed transition-all">
                      <p className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-1.5">Эталонные BSL-выкладки / Правильный оператор:</p>
                      <pre className="bg-[#1A1A1A] text-[#12C889] p-3.5 rounded-xl border border-[#333] overflow-x-auto whitespace-pre font-mono">
                        {q.sampleSolution}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
