// ============================================================
// ЕДИНЫЙ СКРИПТ БЛОГА
// Всё в одном IIFE — нет конфликтов имён и повторных обработчиков
// ============================================================
(function () {
    'use strict';

    var STORAGE_KEY = 'myBlogPosts';
    var THEME_KEY = 'theme';

    // ============================================================
    // 1. ХРАНИЛИЩЕ СТАТЕЙ
    // ============================================================
    var DEFAULT_ARTICLES = [
        {
            id: 1,
            title: 'Введение в кинематику — 1 урок',
            date: '1 сентября 2026',
            isoDate: '2026-09-01',
            text: 'Что изучает кинематика. Механическое движение, тело отсчёта, система координат, материальная точка. Относительность движения. Основные понятия: траектория, путь, перемещение.',
            tags: '#кинематика #9класс'
        },
        {
            id: 2,
            title: 'Прямолинейное равномерное движение — 2 урок',
            date: '8 сентября 2026',
            isoDate: '2026-09-08',
            text: 'Определение равномерного прямолинейного движения. Скорость, её направление и единицы измерения. Формула скорости и перемещения. Графики скорости и координаты от времени.',
            tags: '#кинематика #9класс'
        },
        {
            id: 3,
            title: 'Решение задач по теме «Прямолинейное равномерное движение» — 3 урок',
            date: '15 сентября 2026',
            isoDate: '2026-09-15',
            text: 'Практикум: задачи на нахождение скорости, пути и времени. Чтение и построение графиков равномерного движения. Разбор типовых задач ОГЭ.',
            tags: '#кинематика #9класс'
        },
        {
            id: 4,
            title: 'Прямолинейное равноускоренное движение — 4 урок',
            date: '22 сентября 2026',
            isoDate: '2026-09-22',
            text: 'Ускорение, его физический смысл и единицы измерения. Формулы скорости и перемещения при равноускоренном движении. Графики ускорения и скорости. Свободное падение как пример.',
            tags: '#кинематика #9класс'
        },
        {
            id: 5,
            title: 'Решение задач по теме «Прямолинейное равноускоренное движение» — 5 урок',
            date: '29 сентября 2026',
            isoDate: '2026-09-29',
            text: 'Практикум: задачи на формулы скорости и перемещения при равноускоренном движении. Чтение графиков. Разбор задач повышенной сложности и подготовка к ОГЭ.',
            tags: '#кинематика #9класс'
        }
    ];

    var articles = [];

    function loadArticles() {
        try {
            var raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return DEFAULT_ARTICLES.slice();
            var parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : DEFAULT_ARTICLES.slice();
        } catch (e) {
            return DEFAULT_ARTICLES.slice();
        }
    }

    function saveArticles() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
        } catch (e) {
            // приватный режим — молча игнорируем
        }
    }

    // ============================================================
    // 2. ОТРИСОВКА СТАТЕЙ
    // ============================================================
    function renderArticles(list) {
        var container = document.getElementById('postsContainer')
            || document.getElementById('articlesContainer')
            || document.getElementById('articles')
            || document.querySelector('.articles');

        if (!container) return;

        container.innerHTML = '';

        if (!list || list.length === 0) {
            container.innerHTML = '<p class="no-results">Ничего не найдено</p>';
            return;
        }

        list.forEach(function (article) {
            var el = document.createElement('article');

            var header = document.createElement('header');
            var h3 = document.createElement('h3');
            h3.textContent = article.title || '';

            var pub = document.createElement('p');
            pub.textContent = 'Опубликовано: ';
            var time = document.createElement('time');
            time.setAttribute('datetime', article.isoDate || '');
            time.textContent = article.date || '';
            pub.appendChild(time);

            header.appendChild(h3);
            header.appendChild(pub);

            var text = document.createElement('p');
            text.className = 'article-text short';
            text.textContent = article.text || '';

            var readMore = document.createElement('button');
            readMore.className = 'read-more-btn';
            readMore.textContent = 'Читать далее';

            var footer = document.createElement('footer');

            var tagsP = document.createElement('p');
            tagsP.textContent = 'Теги: ' + (article.tags || '');

            var likeBtn = document.createElement('button');
            likeBtn.className = 'like-btn';
            likeBtn.appendChild(document.createTextNode('❤ Лайк '));
            var countSpan = document.createElement('span');
            countSpan.className = 'like-count';
            countSpan.textContent = '0';
            likeBtn.appendChild(countSpan);

            footer.appendChild(tagsP);
            footer.appendChild(likeBtn);

            el.appendChild(header);
            el.appendChild(text);
            el.appendChild(readMore);
            el.appendChild(footer);

            container.appendChild(el);
        });

        // Обработчики лайков
        container.querySelectorAll('.like-btn').forEach(function (button) {
            button.addEventListener('click', function () {
                var countSpan = button.querySelector('.like-count');
                if (!countSpan) return;
                var currentLikes = parseInt(countSpan.textContent, 10) || 0;
                countSpan.textContent = currentLikes + 1;
                button.style.backgroundColor = '#e74c3c';
                button.style.color = 'white';
            });
        });

        // Обработчики «Читать далее»
        container.querySelectorAll('.read-more-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var textBlock = btn.previousElementSibling;
                if (!textBlock) return;
                textBlock.classList.toggle('short');
                btn.textContent = textBlock.classList.contains('short')
                    ? 'Читать далее'
                    : 'Свернуть';
            });
        });
    }

    // ============================================================
    // 3. ТЁМНАЯ ТЕМА
    // ============================================================
    function initTheme() {
        var themeButton = document.getElementById('themeButton') || document.querySelector('.theme-btn');
        if (!themeButton) return;

        if (localStorage.getItem(THEME_KEY) === 'dark') {
            document.body.classList.add('dark-theme');
            themeButton.textContent = '☀ Светлая тема';
        } else {
            themeButton.textContent = '🌙 Тёмная тема';
        }

        themeButton.addEventListener('click', function () {
            document.body.classList.toggle('dark-theme');
            var isDark = document.body.classList.contains('dark-theme');
            themeButton.textContent = isDark ? '☀ Светлая тема' : '🌙 Тёмная тема';
            try { localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light'); } catch (e) {}
        });
    }

    // ============================================================
    // 4. ПОИСК
    // ============================================================
    function initSearch() {
        var searchInput = document.getElementById('searchInput');
        if (!searchInput) return;

        searchInput.addEventListener('input', function (event) {
            var searchText = event.target.value.toLowerCase().trim();
            if (!searchText) {
                renderArticles(articles);
                return;
            }
            var filtered = articles.filter(function (article) {
                var inTitle = (article.title || '').toLowerCase().indexOf(searchText) !== -1;
                var inText = (article.text || '').toLowerCase().indexOf(searchText) !== -1;
                var inTags = (article.tags || '').toLowerCase().indexOf(searchText) !== -1;
                return inTitle || inText || inTags;
            });
            renderArticles(filtered);
        });
    }

    // ============================================================
    // 5. ФОРМА ДОБАВЛЕНИЯ СТАТЬИ
    // ============================================================
    function initAddForm() {
        var addForm = document.getElementById('addArticleForm');
        var titleInput = document.getElementById('postTitle');
        var textInput = document.getElementById('postText');
        var tagsInput = document.getElementById('postTags');

        if (!addForm || !titleInput || !textInput) return;

        addForm.addEventListener('submit', function (event) {
            event.preventDefault();

            var titleValue = titleInput.value.trim();
            var textValue = textInput.value.trim();
            var tagsValue = (tagsInput ? tagsInput.value.trim() : '') || '#методикаобучения';

            if (titleValue.length < 5) {
                alert('Ошибка: Заголовок статьи должен быть не короче 5 символов!');
                titleInput.focus();
                return;
            }
            if (textValue.length < 20) {
                alert('Ошибка: Описание слишком короткое. Расскажите подробнее (минимум 20 символов)!');
                textInput.focus();
                return;
            }

            var today = new Date();
            var formattedDate = today.toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
            var isoDate = today.toISOString().split('T')[0];

            var newArticle = {
                id: Date.now(),
                title: titleValue,
                date: formattedDate,
                isoDate: isoDate,
                text: textValue,
                tags: tagsValue
            };

            articles.unshift(newArticle);
            saveArticles();
            renderArticles(articles);
            addForm.reset();

            console.log('✅ Статья добавлена:', newArticle);
        });
    }

    // ============================================================
    // 6. ЗАПУСК
    // ============================================================
    function init() {
        articles = loadArticles();
        renderArticles(articles);
        initTheme();
        initSearch();
        initAddForm();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();