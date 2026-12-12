// 1. Импортируем установленный фреймворк Express
const express = require('express');
const sqlite3 = require('sqlite3').verbose();

// 2. Создаем экземпляр серверного приложения
const app = express();

// 3. Определяем сетевой порт (3000 — стандарт для локальной разработки)
const PORT = 3000;

// 4. Подключаем встроенный механизм раздачи статических файлов из папки 'public'
app.use(express.static('public'));
app.use(express.json());

// Подключаемся к файлу базы данных.
// Если файла blog.db нет — Node.js создаст его сам
const db = new sqlite3.Database('./blog.db', (err) => {
    if (err) {
        console.error('Ошибка подключения к базе данных:', err.message);
    } else {
        console.log('Успешное подключение к базе данных SQLite (blog.db).');
    }
});
// ЭНДПОИНТ 1: Получение всех статей (HTTP-метод GET)
app.get('/api/posts', (req, res) => {
    // Сортируем по id в обратном порядке (DESC), чтобы свежие статьи были сверху
    const sql = 'SELECT * FROM posts ORDER BY id DESC';

    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows); // Отправляем массив строк из БД клиенту
    });
});

// ЭНДПОИНТ 2: Добавление новой статьи (HTTP-метод POST)
app.post('/api/posts', (req, res) => {
    // Извлекаем данные из тела запроса (req.body)
    const { title, date, isoDate, text, tags } = req.body;

    // Простейшая серверная валидация
    if (!title || !text) {
        return res.status(400).json({ error: 'Заголовок и текст обязательны!' });
    }
 const sql = 'INSERT INTO posts (title, date, isoDate, text, tags) VALUES (?, ?, ?, ?, ?)';
    const params = [title, date, isoDate, text, tags || '#путешествия'];

    // Используем обычную function(err), чтобы внутри был доступен контекст this.lastID
    db.run(sql, params, function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        // Возвращаем клиенту статус 201 (Создано) и полный объект новой статьи
        res.status(201).json({
            id: this.lastID,
            title,
            date,
            isoDate,
            text,
            tags: tags || '#путешествия',
            likes: 0
        });
    });
});
    // Формируем новый объект статьи
    const newArticle = {
        id: Date.now(), // Уникальный числовой ID на основе текущего времени
        title: title,
        date: date || "Сегодня",
        isoDate: isoDate || "2026-11-16",
        text: text,
        tags: tags || "#путешествия"
    };

    // Добавляем новую статью в начало серверного массива
    articles.unshift(newArticle);

    console.log('Сервер принял новую статью:', newArticle.title);

    // Возвращаем статус 201 (Created) и созданный объект обратно клиенту
    res.status(201).json(newArticle);
    // ЭНДПОИНТ 3: Получение одной статьи по её ID
app.get('/api/posts/:id', (req, res) => {
    // Параметры из URL всегда приходят как строки, преобразуем в число
    const postId = Number(req.params.id);

    // Ищем статью в массиве
    const post = articles.find(item => item.id === postId);

    if (!post) {
        return res.status(404).json({ error: 'Статья с таким ID не найдена' });
    }

    res.json(post);
});
app.listen(PORT, () => {
    console.log(`Сервер и API запущены: http://localhost:${PORT}`);
});
// 5. Запускаем сервер на прослушивание входящих соединений
app.listen(PORT, () => {
    console.log(`Сервер успешно запущен! Откройте в браузере: http://localhost:${PORT}`);
});
// ОБЯЗАТЕЛЬНО: учим сервер читать JSON-данные из тела POST-запросов
app.use(express.json());
then(res => res.json())
.then(data => console.log("Ответ сервера:", data));
// ЭНДПОИНТ 4: Удаление статьи по ID (HTTP-метод DELETE)
app.delete('/api/posts/:id', (req, res) => {
    const postId = Number(req.params.id);

    // Проверяем, есть ли такая статья
    const exists = articles.some(item => item.id === postId);

    if (!exists) {
        return res.status(404).json({ error: 'Статья с таким ID не найдена' });
    }

    // Оставляем все статьи, кроме удаляемой
    articles = articles.filter(item => item.id !== postId);

    res.status(200).json({ message: 'Статья успешно удалена' });
});
// Метод serialize гарантирует, что команды к БД будут выполняться строго по очереди
db.serialize(() => {
    // 1. Создаем таблицу статей
    db.run(`CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        isoDate TEXT NOT NULL,
        text TEXT NOT NULL,
        tags TEXT DEFAULT '#путешествия',
        likes INTEGER DEFAULT 0
    )`);

    // 2. Проверяем, пустая ли таблица. Если пустая — добавляем две стартовые статьи
    db.get('SELECT COUNT(*) AS count FROM posts', (err, row) => {
        if (row.count === 0) {
            const insert = 'INSERT INTO posts (title, date, isoDate, text, tags) VALUES (?, ?, ?, ?, ?)';

            db.run(insert, [
                'Введение в кинематику — 1 урок',
                '9 класс',
                '2026-09-01',
                'Что изучает кинематика. Механическое движение, тело отсчёта, система координат, материальная точка. Относительность движения. Основные понятия: траектория, путь, перемещение.',
                '#кинематика #введение #1урок'
            ]);

            db.run(insert, [
                'Прямолинейное равномерное движение — 2 урок',
                '9 класс',
                '2026-09-08',
                'Определение равномерного прямолинейного движения. Скорость, её направление и единицы измерения. Формула скорости и перемещения. Графики скорости и координаты от времени.',
                '#равномерноедвижение #скорость #2урок'
            ]);

            db.run(insert, [
                'Решение задач по теме «Прямолинейное равномерное движение» — 3 урок',
                '9 класс',
                '2026-09-15',
                'Практикум: задачи на нахождение скорости, пути и времени. Чтение и построение графиков равномерного движения. Разбор типовых задач ОГЭ.',
                '#равномерноедвижение #решениезадач #3урок'
            ]);
            
            db.run(insert, [
                'Прямолинейное равноускоренное движение — 4 урок',
                '9 класс',
                '2026-09-22',
                'Ускорение, его физический смысл и единицы измерения. Формулы скорости и перемещения при равноускоренном движении. Графики ускорения и скорости. Свободное падение как пример.',
                '#ускорение #равноускоренноедвижение #4урок'
            ]);

            db.run(insert, [
                'Решение задач по теме «Прямолинейное равноускоренное движение» — 5 урок',
                '9 класс',
                '2026-09-29',
                'Практикум: задачи на формулы скорости и перемещения при равноускоренном движении. Чтение графиков. Разбор задач повышенной сложности и подготовка к ОГЭ.',
                '#ускорение #решениезадач #5урок'
            ]);
            console.log('Стартовые статьи успешно добавлены в базу данных.');
        }
    });
});