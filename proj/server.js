const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const PORT = 3000;

// Разрешаем серверу отдавать файлы из папки public
app.use(express.static('public'));
// Учим сервер читать JSON из запросов
app.use(express.json());

// Подключаемся к базе (файл blog.db создастся сам)
const db = new sqlite3.Database('./blog.db');

// Создаем таблицу и добавляем 5 статей, если база пустая
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        date TEXT,
        isoDate TEXT,
        text TEXT,
        tags TEXT
    )`);

    db.get('SELECT COUNT(*) AS count FROM posts', (err, row) => {
        if (row && row.count === 0) {
            const insert = 'INSERT INTO posts (title, date, isoDate, text, tags) VALUES (?, ?, ?, ?, ?)';
            db.run(insert, ['Введение в кинематику — 1 урок', '9 класс', '2026-09-01', 'Что изучает кинематика. Механическое движение...', 'кинематика']);
            db.run(insert, ['Прямолинейное равномерное движение — 2 урок', '9 класс', '2026-09-08', 'Определение равномерного прямолинейного движения...', 'движение']);
            db.run(insert, ['Решение задач по теме «Прямолинейное равномерное движение» — 3 урок', '9 класс', '2026-09-15', 'Практикум: задачи на нахождение скорости...', 'решение']);
            db.run(insert, ['Прямолинейное равноускоренное движение — 4 урок', '9 класс', '2026-09-22', 'Ускорение, его физический смысл...', 'ускорение']);
            db.run(insert, ['Решение задач по теме «Прямолинейное равноускоренное движение» — 5 урок', '9 класс', '2026-09-29', 'Практикум: задачи на формулы скорости...', 'решение']);
            console.log('База создана, 5 статей добавлены!');
        }
    });
});

// --- API ---

// 1. Отдать все статьи
app.get('/api/posts', (req, res) => {
    db.all('SELECT * FROM posts ORDER BY id DESC', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows || []);
    });
});

// 2. Добавить новую статью
app.post('/api/posts', (req, res) => {
    const { title, date, isoDate, text, tags } = req.body;
    const sql = 'INSERT INTO posts (title, date, isoDate, text, tags) VALUES (?, ?, ?, ?, ?)';
    
    db.run(sql, [title, date, isoDate, text, tags], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, title, date, isoDate, text, tags });
    });
});
// Эндпоинт для лайка
app.patch('/api/posts/:id/like', (req, res) => {
    const postId = req.params.id;
    const sql = 'UPDATE posts SET likes = likes + 1 WHERE id = ?';

    db.run(sql, [postId], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        
        // Возвращаем новое количество лайков
        db.get('SELECT likes FROM posts WHERE id = ?', [postId], (err, row) => {
            if (row) res.json({ likes: row.likes });
        });
    });
});

// Запуск
app.listen(PORT, () => {
    console.log(`Сервер работает: http://localhost:${PORT}`);
});