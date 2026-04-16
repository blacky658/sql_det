export interface Column {
  name: string;
  type: string;
}

export interface TableSchema {
  name: string;
  displayName: string;
  columns: Column[];
  rows: Record<string, unknown>[];
}

export interface Suspect {
  id: number;
  firstName: string;
  lastName: string;
  age: number;
  city: string;
  job: string;
  emoji: string;
  clues: string[];
}

export interface Hint {
  level: number;
  text: string;
}

export interface Case {
  id: number;
  title: string;
  subtitle: string;
  difficulty: 1 | 2 | 3;
  sqlConcepts: string;
  story: string;
  task: string;
  tables: TableSchema[];
  suspects: Suspect[];
  hints: Hint[];
  solution: string;
  expectedResultCheck: (rows: Record<string, unknown>[]) => {
    status: 'success' | 'partial' | 'extra' | 'wrong';
    message: string;
  };
  schemaSQL: string;
}

export const CASES: Case[] = [
  // ─── ДЕЛО 1 ───────────────────────────────────────────────────────────────
  {
    id: 1,
    title: 'Пропавший кошелёк',
    subtitle: 'Дело об исчезновении в кафе',
    difficulty: 1,
    sqlConcepts: 'SELECT, WHERE (=)',
    story:
      'В кафе «Уют» пропал кошелёк посетителя. Очевидцы видели, как незадолго до кражи за соседним столиком сидел человек по имени Дмитрий. Нужно найти всех посетителей с именем Дмитрий.',
    task: 'Найдите всех посетителей кафе с именем «Дмитрий». Используйте таблицу Visitors.',
    schemaSQL: `
      CREATE TABLE Visitors (
        id INTEGER PRIMARY KEY,
        first_name TEXT,
        last_name TEXT,
        age INTEGER,
        city TEXT
      );
      INSERT INTO Visitors VALUES (1, 'Алексей', 'Воронов', 34, 'Москва');
      INSERT INTO Visitors VALUES (2, 'Дмитрий', 'Сомов', 28, 'Спрингфилд');
      INSERT INTO Visitors VALUES (3, 'Ирина', 'Нова', 45, 'Казань');
      INSERT INTO Visitors VALUES (4, 'Дмитрий', 'Крылов', 52, 'Москва');
      INSERT INTO Visitors VALUES (5, 'Павел', 'Белов', 31, 'Самара');
      INSERT INTO Visitors VALUES (6, 'Наталья', 'Орлова', 27, 'Новосибирск');
    `,
    tables: [
      {
        name: 'Visitors',
        displayName: 'Посетители',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'first_name', type: 'TEXT' },
          { name: 'last_name', type: 'TEXT' },
          { name: 'age', type: 'INTEGER' },
          { name: 'city', type: 'TEXT' },
        ],
        rows: [
          { id: 1, first_name: 'Алексей', last_name: 'Воронов', age: 34, city: 'Москва' },
          { id: 2, first_name: 'Дмитрий', last_name: 'Сомов', age: 28, city: 'Спрингфилд' },
          { id: 3, first_name: 'Ирина', last_name: 'Нова', age: 45, city: 'Казань' },
          { id: 4, first_name: 'Дмитрий', last_name: 'Крылов', age: 52, city: 'Москва' },
          { id: 5, first_name: 'Павел', last_name: 'Белов', age: 31, city: 'Самара' },
          { id: 6, first_name: 'Наталья', last_name: 'Орлова', age: 27, city: 'Новосибирск' },
        ],
      },
    ],
    suspects: [
      {
        id: 2,
        firstName: 'Дмитрий',
        lastName: 'Сомов',
        age: 28,
        city: 'Спрингфилд',
        job: 'Студент',
        emoji: '🕵️',
        clues: ['Сидел за угловым столиком', 'Ушёл сразу после кражи', 'Известен мелкими кражами'],
      },
      {
        id: 4,
        firstName: 'Дмитрий',
        lastName: 'Крылов',
        age: 52,
        city: 'Москва',
        job: 'Бухгалтер',
        emoji: '👔',
        clues: ['Постоянный посетитель кафе', 'Сидел у окна', 'Алиби: звонил жене'],
      },
    ],
    hints: [
      { level: 1, text: 'Используйте оператор SELECT для выбора данных из таблицы Visitors.' },
      {
        level: 2,
        text: 'Добавьте условие WHERE first_name = \'Дмитрий\' для фильтрации по имени.',
      },
      {
        level: 3,
        text: 'Полный запрос: SELECT * FROM Visitors WHERE first_name = \'Дмитрий\'',
      },
    ],
    solution: "SELECT * FROM Visitors WHERE first_name = 'Дмитрий'",
    expectedResultCheck: (rows) => {
      const names = rows.map((r) => r['first_name']);
      const hasAll = names.includes('Дмитрий') && rows.length === 2;
      if (rows.length === 0) return { status: 'wrong', message: 'Запрос вернул пустой результат. Проверьте условие WHERE.' };
      if (hasAll) return { status: 'success', message: 'Дело раскрыто! Найдены все Дмитрии — Сомов и Крылов. Следствие установит виновного!' };
      if (rows.length < 2 && names.includes('Дмитрий')) return { status: 'partial', message: 'Вы нашли не всех подозреваемых. Проверьте условие фильтрации.' };
      return { status: 'extra', message: 'В результатах есть посторонние люди. Уточните условие WHERE.' };
    },
  },

  // ─── ДЕЛО 2 ───────────────────────────────────────────────────────────────
  {
    id: 2,
    title: 'Ограбление музея',
    subtitle: 'Похищение экспоната',
    difficulty: 2,
    sqlConcepts: 'INNER JOIN, условие с AND',
    story:
      'Из городского музея похищена редкая картина. Система пропусков зафиксировала всех вошедших. Подозреваемый — сотрудник с уровнем доступа «выше среднего», который посетил зал в день кражи.',
    task:
      'Найдите сотрудников с уровнем доступа выше 3 (access_level > 3), которые посещали Зал №2 (hall_id = 2). Объедините таблицы Employees и Visits.',
    schemaSQL: `
      CREATE TABLE Employees (
        id INTEGER PRIMARY KEY,
        first_name TEXT,
        last_name TEXT,
        department TEXT,
        access_level INTEGER
      );
      CREATE TABLE Visits (
        id INTEGER PRIMARY KEY,
        employee_id INTEGER,
        hall_id INTEGER,
        visit_date TEXT
      );
      INSERT INTO Employees VALUES (1, 'Марина', 'Власова', 'Охрана', 5);
      INSERT INTO Employees VALUES (2, 'Олег', 'Петров', 'Реставрация', 4);
      INSERT INTO Employees VALUES (3, 'Света', 'Жукова', 'Экскурсии', 2);
      INSERT INTO Employees VALUES (4, 'Борис', 'Ким', 'Хранение', 5);
      INSERT INTO Employees VALUES (5, 'Анна', 'Лис', 'Охрана', 3);
      INSERT INTO Visits VALUES (1, 1, 1, '2024-03-10');
      INSERT INTO Visits VALUES (2, 2, 2, '2024-03-10');
      INSERT INTO Visits VALUES (3, 3, 2, '2024-03-10');
      INSERT INTO Visits VALUES (4, 4, 2, '2024-03-10');
      INSERT INTO Visits VALUES (5, 5, 3, '2024-03-10');
      INSERT INTO Visits VALUES (6, 1, 2, '2024-03-09');
    `,
    tables: [
      {
        name: 'Employees',
        displayName: 'Сотрудники',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'first_name', type: 'TEXT' },
          { name: 'last_name', type: 'TEXT' },
          { name: 'department', type: 'TEXT' },
          { name: 'access_level', type: 'INTEGER' },
        ],
        rows: [
          { id: 1, first_name: 'Марина', last_name: 'Власова', department: 'Охрана', access_level: 5 },
          { id: 2, first_name: 'Олег', last_name: 'Петров', department: 'Реставрация', access_level: 4 },
          { id: 3, first_name: 'Света', last_name: 'Жукова', department: 'Экскурсии', access_level: 2 },
          { id: 4, first_name: 'Борис', last_name: 'Ким', department: 'Хранение', access_level: 5 },
          { id: 5, first_name: 'Анна', last_name: 'Лис', department: 'Охрана', access_level: 3 },
        ],
      },
      {
        name: 'Visits',
        displayName: 'Посещения',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'employee_id', type: 'INTEGER' },
          { name: 'hall_id', type: 'INTEGER' },
          { name: 'visit_date', type: 'TEXT' },
        ],
        rows: [
          { id: 1, employee_id: 1, hall_id: 1, visit_date: '2024-03-10' },
          { id: 2, employee_id: 2, hall_id: 2, visit_date: '2024-03-10' },
          { id: 3, employee_id: 3, hall_id: 2, visit_date: '2024-03-10' },
          { id: 4, employee_id: 4, hall_id: 2, visit_date: '2024-03-10' },
          { id: 5, employee_id: 5, hall_id: 3, visit_date: '2024-03-10' },
          { id: 6, employee_id: 1, hall_id: 2, visit_date: '2024-03-09' },
        ],
      },
    ],
    suspects: [
      {
        id: 2,
        firstName: 'Олег',
        lastName: 'Петров',
        age: 41,
        city: 'Москва',
        job: 'Реставратор',
        emoji: '🎨',
        clues: ['Доступ к Залу №2', 'Знает расположение камер', 'Задолженность по кредиту'],
      },
      {
        id: 4,
        firstName: 'Борис',
        lastName: 'Ким',
        age: 38,
        city: 'Санкт-Петербург',
        job: 'Хранитель',
        emoji: '🗝️',
        clues: ['Максимальный уровень доступа', 'Знает коды хранилища', 'Алиби не подтверждено'],
      },
    ],
    hints: [
      { level: 1, text: 'Нужно объединить две таблицы. Используйте INNER JOIN ... ON для связи Employees и Visits.' },
      {
        level: 2,
        text: 'Условие объединения: Employees.id = Visits.employee_id. Затем добавьте WHERE с двумя условиями через AND.',
      },
      {
        level: 3,
        text: 'SELECT e.first_name, e.last_name, e.access_level FROM Employees e INNER JOIN Visits v ON e.id = v.employee_id WHERE v.hall_id = 2 AND e.access_level > 3',
      },
    ],
    solution:
      'SELECT e.first_name, e.last_name, e.access_level FROM Employees e INNER JOIN Visits v ON e.id = v.employee_id WHERE v.hall_id = 2 AND e.access_level > 3',
    expectedResultCheck: (rows) => {
      if (rows.length === 0) return { status: 'wrong', message: 'Запрос вернул пустой результат.' };
      const lastNames = rows.map((r) => (r['last_name'] || r['last_name'] || '')).map(String);
      const hasOleg = lastNames.some(n => n === 'Петров');
      const hasBoris = lastNames.some(n => n === 'Ким');
      if (hasOleg && hasBoris && rows.length === 2) return { status: 'success', message: 'Дело раскрыто! Петров и Ким — оба имели доступ к залу с картиной. Следователь возьмёт их на допрос!' };
      if ((hasOleg || hasBoris) && rows.length <= 2) return { status: 'partial', message: 'Вы нашли не всех подозреваемых. Проверьте условия фильтрации.' };
      if (rows.length > 2) return { status: 'extra', message: 'В результатах есть лишние данные. Уточните условия WHERE.' };
      return { status: 'wrong', message: 'Неверный результат. Проверьте логику запроса.' };
    },
  },

  // ─── ДЕЛО 3 ───────────────────────────────────────────────────────────────
  {
    id: 3,
    title: 'Убийство в отеле',
    subtitle: 'Ночное происшествие',
    difficulty: 2,
    sqlConcepts: 'BETWEEN, подзапрос',
    story:
      'В отеле «Гранд» ночью произошло убийство. Жертва — постоялец в номере 15. Камеры зафиксировали звонки на ресепшн. Нужно найти, кто звонил жертве между 22:00 и 23:59 в ту ночь.',
    task:
      'Найдите звонки, поступившие на телефон номера 15 (room_id = 15) в промежутке между \'2024-01-15 22:00:00\' и \'2024-01-15 23:59:59\'. Используйте BETWEEN.',
    schemaSQL: `
      CREATE TABLE Rooms (
        id INTEGER PRIMARY KEY,
        room_number INTEGER,
        guest_name TEXT,
        check_in TEXT
      );
      CREATE TABLE Calls (
        id INTEGER PRIMARY KEY,
        caller_room_id INTEGER,
        receiver_room_id INTEGER,
        call_time TEXT,
        duration_sec INTEGER
      );
      INSERT INTO Rooms VALUES (15, 15, 'Николай Фёдоров', '2024-01-14');
      INSERT INTO Rooms VALUES (7, 7, 'Алексей Воронов', '2024-01-15');
      INSERT INTO Rooms VALUES (22, 22, 'Виктор Сомов', '2024-01-13');
      INSERT INTO Rooms VALUES (3, 3, 'Ирина Нова', '2024-01-15');
      INSERT INTO Rooms VALUES (9, 9, 'Павел Белов', '2024-01-12');
      INSERT INTO Calls VALUES (1, 7, 15, '2024-01-15 21:15:00', 45);
      INSERT INTO Calls VALUES (2, 22, 15, '2024-01-15 22:30:00', 120);
      INSERT INTO Calls VALUES (3, 3, 15, '2024-01-15 23:10:00', 60);
      INSERT INTO Calls VALUES (4, 9, 15, '2024-01-16 00:15:00', 30);
      INSERT INTO Calls VALUES (5, 7, 22, '2024-01-15 22:45:00', 90);
      INSERT INTO Calls VALUES (6, 3, 7, '2024-01-15 22:00:00', 200);
    `,
    tables: [
      {
        name: 'Rooms',
        displayName: 'Номера',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'room_number', type: 'INTEGER' },
          { name: 'guest_name', type: 'TEXT' },
          { name: 'check_in', type: 'TEXT' },
        ],
        rows: [
          { id: 15, room_number: 15, guest_name: 'Николай Фёдоров', check_in: '2024-01-14' },
          { id: 7, room_number: 7, guest_name: 'Алексей Воронов', check_in: '2024-01-15' },
          { id: 22, room_number: 22, guest_name: 'Виктор Сомов', check_in: '2024-01-13' },
          { id: 3, room_number: 3, guest_name: 'Ирина Нова', check_in: '2024-01-15' },
          { id: 9, room_number: 9, guest_name: 'Павел Белов', check_in: '2024-01-12' },
        ],
      },
      {
        name: 'Calls',
        displayName: 'Звонки',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'caller_room_id', type: 'INTEGER' },
          { name: 'receiver_room_id', type: 'INTEGER' },
          { name: 'call_time', type: 'TEXT' },
          { name: 'duration_sec', type: 'INTEGER' },
        ],
        rows: [
          { id: 1, caller_room_id: 7, receiver_room_id: 15, call_time: '2024-01-15 21:15:00', duration_sec: 45 },
          { id: 2, caller_room_id: 22, receiver_room_id: 15, call_time: '2024-01-15 22:30:00', duration_sec: 120 },
          { id: 3, caller_room_id: 3, receiver_room_id: 15, call_time: '2024-01-15 23:10:00', duration_sec: 60 },
          { id: 4, caller_room_id: 9, receiver_room_id: 15, call_time: '2024-01-16 00:15:00', duration_sec: 30 },
          { id: 5, caller_room_id: 7, receiver_room_id: 22, call_time: '2024-01-15 22:45:00', duration_sec: 90 },
          { id: 6, caller_room_id: 3, receiver_room_id: 7, call_time: '2024-01-15 22:00:00', duration_sec: 200 },
        ],
      },
    ],
    suspects: [
      { id: 22, firstName: 'Виктор', lastName: 'Сомов', age: 45, city: 'Москва', job: 'Бизнесмен', emoji: '💼', clues: ['Звонил жертве в 22:30', 'Конфликт из-за долга', 'Не смог объяснить, где был'] },
      { id: 3, firstName: 'Ирина', lastName: 'Нова', age: 33, city: 'Казань', job: 'Адвокат', emoji: '⚖️', clues: ['Звонила жертве в 23:10', 'Судебный спор с жертвой', 'Алиби: показания горничной'] },
    ],
    hints: [
      { level: 1, text: 'Используйте WHERE с условием на receiver_room_id = 15 для фильтрации звонков жертве.' },
      { level: 2, text: 'Добавьте условие BETWEEN для временно́го диапазона: call_time BETWEEN \'...\' AND \'...\'.' },
      { level: 3, text: "SELECT * FROM Calls WHERE receiver_room_id = 15 AND call_time BETWEEN '2024-01-15 22:00:00' AND '2024-01-15 23:59:59'" },
    ],
    solution: "SELECT * FROM Calls WHERE receiver_room_id = 15 AND call_time BETWEEN '2024-01-15 22:00:00' AND '2024-01-15 23:59:59'",
    expectedResultCheck: (rows) => {
      if (rows.length === 0) return { status: 'wrong', message: 'Запрос вернул пустой результат.' };
      if (rows.length === 2) return { status: 'success', message: 'Дело продвигается! Найдено 2 звонка в ночное время — от Сомова и Новой. Оба являются подозреваемыми!' };
      if (rows.length < 2) return { status: 'partial', message: 'Вы нашли не все ночные звонки. Проверьте диапазон BETWEEN.' };
      return { status: 'extra', message: 'В результатах лишние звонки. Уточните временно́й диапазон.' };
    },
  },

  // ─── ДЕЛО 4 ───────────────────────────────────────────────────────────────
  {
    id: 4,
    title: 'Подозрительный перевод',
    subtitle: 'Финансовое мошенничество',
    difficulty: 2,
    sqlConcepts: 'LIKE, > (сравнение)',
    story:
      'Со счёта клиента банка были выполнены подозрительные переводы. Аналитик заметил операции на сумму свыше 50 000 рублей от клиентов из городов, начинающихся на «Санкт». Найдите их.',
    task:
      'Найдите транзакции на сумму больше 50000 (amount > 50000) от клиентов из городов, начинающихся на «Санкт» (LIKE \'Санкт%\'). Объедините таблицы Clients и Transactions.',
    schemaSQL: `
      CREATE TABLE Clients (
        id INTEGER PRIMARY KEY,
        first_name TEXT,
        last_name TEXT,
        city TEXT,
        account_number TEXT
      );
      CREATE TABLE Transactions (
        id INTEGER PRIMARY KEY,
        client_id INTEGER,
        amount REAL,
        tx_date TEXT,
        description TEXT
      );
      INSERT INTO Clients VALUES (1, 'Игорь', 'Ларин', 'Санкт-Петербург', 'ACC-001');
      INSERT INTO Clients VALUES (2, 'Мария', 'Коз', 'Москва', 'ACC-002');
      INSERT INTO Clients VALUES (3, 'Сергей', 'Нов', 'Санкт-Петербург', 'ACC-003');
      INSERT INTO Clients VALUES (4, 'Ольга', 'Пав', 'Новосибирск', 'ACC-004');
      INSERT INTO Clients VALUES (5, 'Руслан', 'Ал', 'Санкт-Петербург', 'ACC-005');
      INSERT INTO Transactions VALUES (1, 1, 75000, '2024-02-01', 'Перевод партнёру');
      INSERT INTO Transactions VALUES (2, 2, 120000, '2024-02-01', 'Оплата услуг');
      INSERT INTO Transactions VALUES (3, 3, 30000, '2024-02-02', 'Аренда');
      INSERT INTO Transactions VALUES (4, 5, 95000, '2024-02-02', 'Вывод средств');
      INSERT INTO Transactions VALUES (5, 1, 45000, '2024-02-03', 'Перевод');
      INSERT INTO Transactions VALUES (6, 4, 80000, '2024-02-03', 'Инвестиции');
    `,
    tables: [
      {
        name: 'Clients',
        displayName: 'Клиенты',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'first_name', type: 'TEXT' },
          { name: 'last_name', type: 'TEXT' },
          { name: 'city', type: 'TEXT' },
          { name: 'account_number', type: 'TEXT' },
        ],
        rows: [
          { id: 1, first_name: 'Игорь', last_name: 'Ларин', city: 'Санкт-Петербург', account_number: 'ACC-001' },
          { id: 2, first_name: 'Мария', last_name: 'Коз', city: 'Москва', account_number: 'ACC-002' },
          { id: 3, first_name: 'Сергей', last_name: 'Нов', city: 'Санкт-Петербург', account_number: 'ACC-003' },
          { id: 4, first_name: 'Ольга', last_name: 'Пав', city: 'Новосибирск', account_number: 'ACC-004' },
          { id: 5, first_name: 'Руслан', last_name: 'Ал', city: 'Санкт-Петербург', account_number: 'ACC-005' },
        ],
      },
      {
        name: 'Transactions',
        displayName: 'Транзакции',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'client_id', type: 'INTEGER' },
          { name: 'amount', type: 'REAL' },
          { name: 'tx_date', type: 'TEXT' },
          { name: 'description', type: 'TEXT' },
        ],
        rows: [
          { id: 1, client_id: 1, amount: 75000, tx_date: '2024-02-01', description: 'Перевод партнёру' },
          { id: 2, client_id: 2, amount: 120000, tx_date: '2024-02-01', description: 'Оплата услуг' },
          { id: 3, client_id: 3, amount: 30000, tx_date: '2024-02-02', description: 'Аренда' },
          { id: 4, client_id: 5, amount: 95000, tx_date: '2024-02-02', description: 'Вывод средств' },
          { id: 5, client_id: 1, amount: 45000, tx_date: '2024-02-03', description: 'Перевод' },
          { id: 6, client_id: 4, amount: 80000, tx_date: '2024-02-03', description: 'Инвестиции' },
        ],
      },
    ],
    suspects: [
      { id: 1, firstName: 'Игорь', lastName: 'Ларин', age: 39, city: 'Санкт-Петербург', job: 'Предприниматель', emoji: '💰', clues: ['Перевод 75 000 руб партнёру', 'Офшорный счёт', 'Связи с криминальными структурами'] },
      { id: 5, firstName: 'Руслан', lastName: 'Ал', age: 27, city: 'Санкт-Петербург', job: 'Трейдер', emoji: '📈', clues: ['Вывод 95 000 руб', 'Счёт открыт месяц назад', 'Подозрительная активность'] },
    ],
    hints: [
      { level: 1, text: 'Нужно объединить Clients и Transactions по полю client_id / id. Используйте INNER JOIN.' },
      { level: 2, text: 'Условие LIKE для города: c.city LIKE \'Санкт%\'. Условие для суммы: t.amount > 50000.' },
      { level: 3, text: "SELECT c.first_name, c.last_name, c.city, t.amount FROM Clients c INNER JOIN Transactions t ON c.id = t.client_id WHERE c.city LIKE 'Санкт%' AND t.amount > 50000" },
    ],
    solution: "SELECT c.first_name, c.last_name, c.city, t.amount FROM Clients c INNER JOIN Transactions t ON c.id = t.client_id WHERE c.city LIKE 'Санкт%' AND t.amount > 50000",
    expectedResultCheck: (rows) => {
      if (rows.length === 0) return { status: 'wrong', message: 'Запрос вернул пустой результат.' };
      if (rows.length === 2) return { status: 'success', message: 'Улики найдены! Ларин и Ал совершили крупные переводы из Санкт-Петербурга. Дело передаётся в финансовую полицию!' };
      if (rows.length < 2) return { status: 'partial', message: 'Вы нашли не все подозрительные транзакции.' };
      return { status: 'extra', message: 'В результатах лишние транзакции. Уточните условия.' };
    },
  },

  // ─── ДЕЛО 5 ───────────────────────────────────────────────────────────────
  {
    id: 5,
    title: 'Тёмная лошадка',
    subtitle: 'Поиск пропавших свидетелей',
    difficulty: 3,
    sqlConcepts: 'LEFT JOIN, IS NULL',
    story:
      'Несколько свидетелей важного дела не явились на допрос. Нужно выяснить, кто из зарегистрированных свидетелей НЕ дал показания. Используйте LEFT JOIN для поиска «пробелов».',
    task:
      'Найдите всех свидетелей (таблица Witnesses), у которых нет записи в таблице Testimonies (testimony_id IS NULL). Используйте LEFT JOIN и IS NULL.',
    schemaSQL: `
      CREATE TABLE Witnesses (
        id INTEGER PRIMARY KEY,
        first_name TEXT,
        last_name TEXT,
        contact_phone TEXT
      );
      CREATE TABLE Testimonies (
        id INTEGER PRIMARY KEY,
        witness_id INTEGER,
        given_date TEXT,
        content TEXT
      );
      INSERT INTO Witnesses VALUES (1, 'Аркадий', 'Мол', '+7-900-001');
      INSERT INTO Witnesses VALUES (2, 'Тамара', 'Гр', '+7-900-002');
      INSERT INTO Witnesses VALUES (3, 'Виктор', 'Ус', '+7-900-003');
      INSERT INTO Witnesses VALUES (4, 'Людмила', 'Ер', '+7-900-004');
      INSERT INTO Witnesses VALUES (5, 'Денис', 'Стр', '+7-900-005');
      INSERT INTO Testimonies VALUES (1, 1, '2024-04-01', 'Видел синюю машину');
      INSERT INTO Testimonies VALUES (2, 3, '2024-04-01', 'Слышал выстрел');
      INSERT INTO Testimonies VALUES (3, 5, '2024-04-02', 'Незнакомец в плаще');
    `,
    tables: [
      {
        name: 'Witnesses',
        displayName: 'Свидетели',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'first_name', type: 'TEXT' },
          { name: 'last_name', type: 'TEXT' },
          { name: 'contact_phone', type: 'TEXT' },
        ],
        rows: [
          { id: 1, first_name: 'Аркадий', last_name: 'Мол', contact_phone: '+7-900-001' },
          { id: 2, first_name: 'Тамара', last_name: 'Гр', contact_phone: '+7-900-002' },
          { id: 3, first_name: 'Виктор', last_name: 'Ус', contact_phone: '+7-900-003' },
          { id: 4, first_name: 'Людмила', last_name: 'Ер', contact_phone: '+7-900-004' },
          { id: 5, first_name: 'Денис', last_name: 'Стр', contact_phone: '+7-900-005' },
        ],
      },
      {
        name: 'Testimonies',
        displayName: 'Показания',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'witness_id', type: 'INTEGER' },
          { name: 'given_date', type: 'TEXT' },
          { name: 'content', type: 'TEXT' },
        ],
        rows: [
          { id: 1, witness_id: 1, given_date: '2024-04-01', content: 'Видел синюю машину' },
          { id: 2, witness_id: 3, given_date: '2024-04-01', content: 'Слышал выстрел' },
          { id: 3, witness_id: 5, given_date: '2024-04-02', content: 'Незнакомец в плаще' },
        ],
      },
    ],
    suspects: [
      { id: 2, firstName: 'Тамара', lastName: 'Гр', age: 51, city: 'Екатеринбург', job: 'Бухгалтер', emoji: '😶', clues: ['Не явилась на допрос', 'Телефон недоступен', 'Соседи ничего не знают'] },
      { id: 4, firstName: 'Людмила', lastName: 'Ер', age: 44, city: 'Казань', job: 'Учитель', emoji: '🤐', clues: ['Не явилась без объяснений', 'Возможное давление', 'Исчезла накануне допроса'] },
    ],
    hints: [
      { level: 1, text: 'LEFT JOIN возвращает все строки из левой таблицы (Witnesses), даже если нет совпадений в правой (Testimonies).' },
      { level: 2, text: 'Если совпадения нет, поля правой таблицы будут NULL. Проверьте: WHERE t.id IS NULL.' },
      { level: 3, text: 'SELECT w.first_name, w.last_name FROM Witnesses w LEFT JOIN Testimonies t ON w.id = t.witness_id WHERE t.id IS NULL' },
    ],
    solution: 'SELECT w.first_name, w.last_name FROM Witnesses w LEFT JOIN Testimonies t ON w.id = t.witness_id WHERE t.id IS NULL',
    expectedResultCheck: (rows) => {
      if (rows.length === 0) return { status: 'wrong', message: 'Запрос вернул пустой результат.' };
      if (rows.length === 2) return { status: 'success', message: 'Найдены пропавшие свидетели! Тамара и Людмила не дали показания. Срочно отправьте следователя по их адресам!' };
      if (rows.length < 2) return { status: 'partial', message: 'Найдены не все пропавшие свидетели.' };
      return { status: 'extra', message: 'В результатах лишние данные. Проверьте условие IS NULL.' };
    },
  },

  // ─── ДЕЛО 6 ───────────────────────────────────────────────────────────────
  {
    id: 6,
    title: 'Сообщники',
    subtitle: 'Финал: раскройте всю сеть',
    difficulty: 3,
    sqlConcepts: 'JOIN двух таблиц, DISTINCT',
    story:
      'Финальное дело. Разведка установила, что преступная группировка использует несколько телефонных номеров. Нужно найти УНИКАЛЬНЫХ участников переговоров — всех, кто хотя бы раз участвовал в подозрительных звонках.',
    task:
      'Найдите УНИКАЛЬНЫЕ имена (DISTINCT) всех людей, участвовавших в звонках (как отправители, так и получатели). Объедините таблицы People и PhoneCalls дважды.',
    schemaSQL: `
      CREATE TABLE People (
        id INTEGER PRIMARY KEY,
        first_name TEXT,
        last_name TEXT,
        alias TEXT
      );
      CREATE TABLE PhoneCalls (
        id INTEGER PRIMARY KEY,
        caller_id INTEGER,
        receiver_id INTEGER,
        call_date TEXT,
        is_suspicious INTEGER
      );
      INSERT INTO People VALUES (1, 'Антон', 'Грач', 'Ворон');
      INSERT INTO People VALUES (2, 'Елена', 'Тён', 'Лиса');
      INSERT INTO People VALUES (3, 'Максим', 'Рог', 'Бык');
      INSERT INTO People VALUES (4, 'Зоя', 'Сил', 'Змея');
      INSERT INTO People VALUES (5, 'Руслан', 'Волк', 'Серый');
      INSERT INTO PhoneCalls VALUES (1, 1, 2, '2024-05-01', 1);
      INSERT INTO PhoneCalls VALUES (2, 3, 1, '2024-05-01', 1);
      INSERT INTO PhoneCalls VALUES (3, 2, 4, '2024-05-02', 1);
      INSERT INTO PhoneCalls VALUES (4, 5, 1, '2024-05-02', 1);
      INSERT INTO PhoneCalls VALUES (5, 1, 3, '2024-05-03', 0);
    `,
    tables: [
      {
        name: 'People',
        displayName: 'Люди',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'first_name', type: 'TEXT' },
          { name: 'last_name', type: 'TEXT' },
          { name: 'alias', type: 'TEXT' },
        ],
        rows: [
          { id: 1, first_name: 'Антон', last_name: 'Грач', alias: 'Ворон' },
          { id: 2, first_name: 'Елена', last_name: 'Тён', alias: 'Лиса' },
          { id: 3, first_name: 'Максим', last_name: 'Рог', alias: 'Бык' },
          { id: 4, first_name: 'Зоя', last_name: 'Сил', alias: 'Змея' },
          { id: 5, first_name: 'Руслан', last_name: 'Волк', alias: 'Серый' },
        ],
      },
      {
        name: 'PhoneCalls',
        displayName: 'Звонки',
        columns: [
          { name: 'id', type: 'INTEGER' },
          { name: 'caller_id', type: 'INTEGER' },
          { name: 'receiver_id', type: 'INTEGER' },
          { name: 'call_date', type: 'TEXT' },
          { name: 'is_suspicious', type: 'INTEGER' },
        ],
        rows: [
          { id: 1, caller_id: 1, receiver_id: 2, call_date: '2024-05-01', is_suspicious: 1 },
          { id: 2, caller_id: 3, receiver_id: 1, call_date: '2024-05-01', is_suspicious: 1 },
          { id: 3, caller_id: 2, receiver_id: 4, call_date: '2024-05-02', is_suspicious: 1 },
          { id: 4, caller_id: 5, receiver_id: 1, call_date: '2024-05-02', is_suspicious: 1 },
          { id: 5, caller_id: 1, receiver_id: 3, call_date: '2024-05-03', is_suspicious: 0 },
        ],
      },
    ],
    suspects: [
      { id: 1, firstName: 'Антон', lastName: 'Грач', age: 35, city: 'Москва', job: 'Неизвестно', emoji: '🦅', clues: ['Кличка: Ворон', 'Центральный узел сети', 'Участник 4 звонков'] },
      { id: 2, firstName: 'Елена', lastName: 'Тён', age: 29, city: 'Москва', job: 'Неизвестно', emoji: '🦊', clues: ['Кличка: Лиса', 'Связана с Вороном и Змеёй', 'Дважды участвовала в звонках'] },
    ],
    hints: [
      { level: 1, text: 'Нужно объединить People с PhoneCalls дважды — один раз как звонящие, другой как получатели. Используйте UNION.' },
      { level: 2, text: 'SELECT DISTINCT p.first_name ... FROM People p JOIN PhoneCalls pc ON p.id = pc.caller_id WHERE pc.is_suspicious = 1 UNION ...' },
      { level: 3, text: "SELECT DISTINCT p.first_name, p.last_name, p.alias FROM People p JOIN PhoneCalls pc ON p.id = pc.caller_id WHERE pc.is_suspicious = 1 UNION SELECT DISTINCT p2.first_name, p2.last_name, p2.alias FROM People p2 JOIN PhoneCalls pc2 ON p2.id = pc2.receiver_id WHERE pc2.is_suspicious = 1" },
    ],
    solution: "SELECT DISTINCT p.first_name, p.last_name, p.alias FROM People p JOIN PhoneCalls pc ON p.id = pc.caller_id WHERE pc.is_suspicious = 1 UNION SELECT DISTINCT p2.first_name, p2.last_name, p2.alias FROM People p2 JOIN PhoneCalls pc2 ON p2.id = pc2.receiver_id WHERE pc2.is_suspicious = 1",
    expectedResultCheck: (rows) => {
      if (rows.length === 0) return { status: 'wrong', message: 'Запрос вернул пустой результат.' };
      if (rows.length === 5) return { status: 'success', message: '🎉 Вся сеть раскрыта! Все 5 членов группировки идентифицированы. Операция завершена успешно!' };
      if (rows.length >= 3 && rows.length < 5) return { status: 'partial', message: 'Вы нашли не всех членов сети. Убедитесь, что ищете как звонящих, так и получателей.' };
      return { status: 'extra', message: 'В результатах лишние данные. Уточните условие is_suspicious = 1.' };
    },
  },
];
