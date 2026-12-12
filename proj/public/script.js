// =======================================================================
// 1. ГЛОБАЛЬНЫЙ МАССИВ СТАТЕЙ
// =======================================================================
// Глобальный массив, в котором будут храниться статьи с сервера
// (нужен для работы живого поиска)
let allArticles = [];

const postsContainer = document.getElementById('postsContainer');

// Функция загрузки статей с бэкенда
async function loadArticlesFromServer() {
    try {
        // 1. Отправляем GET-запрос на API-эндпоинт
        const response = await fetch('/api/posts');

        // 2. Превращаем JSON-ответ в массив объектов JS
        allArticles = await response.json();

        // 3. Отрисовываем статьи на странице
        renderArticles(allArticles);
    } catch (error) {
        console.error('Не удалось загрузить статьи с сервера:', error);
        postsContainer.innerHTML = '<p>Ошибка соединения с сервером. Попробуйте позже.</p>';
    }
}

// Запускаем загрузку сразу при открытии страницы
loadArticlesFromServer();
// =======================================================================
// 2. РЕНДЕРИНГ СТАТЕЙ
// =======================================================================
function renderArticles(articlesArray) {
    postsContainer.innerHTML = '';

    if (articlesArray.length === 0) {
        postsContainer.innerHTML = '<p class="no-results">Ничего не найдено</p>';
        return;
    }

    articlesArray.forEach(article => {
        const articleHtml = `
            <article data-id="${article.id}">
                <header>
                    <h3>${article.title}</h3>
                    <p>Опубликовано: <time datetime="${article.isoDate}">${article.date}</time></p>
                </header>
                <p class="article-text short">${article.text}</p>
                <button class="read-more-btn">Читать далее</button>
                <footer>
                    <p>Теги: ${article.tags}</p>
                </footer>
            </article>
        `;
        postsContainer.insertAdjacentHTML('beforeend', articleHtml);
    });

    initReadMoreButtons();
    initModal();
}

// =======================================================================
// 3. ЖИВОЙ ПОИСК
// =======================================================================
const searchInput = document.getElementById('searchInput');

if (searchInput) {
    searchInput.addEventListener('input', function(event) {
        const searchText = event.target.value.toLowerCase().trim();

        const filteredArticles = allArticles.filter(article => {
            const inTitle = article.title.toLowerCase().includes(searchText);
            const inText = article.text.toLowerCase().includes(searchText);
            const inTags = article.tags.toLowerCase().includes(searchText);
            return inTitle || inText || inTags;
        });

        renderArticles(filteredArticles);
    });
}

// =======================================================================
// 4. КНОПКИ «ЧИТАТЬ ДАЛЕЕ» И МОДАЛЬНОЕ ОКНО
// =======================================================================
const modal = document.getElementById('articleModal');
const modalBody = document.getElementById('modalBody');
const closeModalSpan = document.querySelector('.close-modal');

function initReadMoreButtons() {
    const readMoreButtons = document.querySelectorAll('.read-more-btn');

    readMoreButtons.forEach(function(btn) {
        btn.addEventListener('click', function() {
            const articleId = parseInt(btn.closest('article').getAttribute('data-id'));
            const fullArticle = allArticles.find(item => item.id === articleId);

            if (!fullArticle) return;

            modalBody.innerHTML = `
                <h3>${fullArticle.title}</h3>
                <p class="modal-date">Опубликовано: ${fullArticle.date}</p>
                <p>${fullArticle.text}</p>
                <p class="modal-tags">Теги: ${fullArticle.tags}</p>
            `;

            modal.style.display = 'flex';
        });
    });
}

function initModal() {
    if (closeModalSpan) {
        closeModalSpan.onclick = function() {
            modal.style.display = 'none';
        };
    }

    window.onclick = function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    };
}

// =======================================================================
// 5. ПЕРЕКЛЮЧАТЕЛЬ ТЕМ
// =======================================================================
const themeButton = document.getElementById('themeBtn');

if (themeButton) {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-theme');
        themeButton.textContent = '☀ Светлая тема';
    }

    themeButton.addEventListener('click', function() {
        document.body.classList.toggle('dark-theme');

        if (document.body.classList.contains('dark-theme')) {
            themeButton.textContent = '☀ Светлая тема';
            localStorage.setItem('theme', 'dark');
        } else {
            themeButton.textContent = '🌙 Тёмная тема';
            localStorage.setItem('theme', 'light');
        }
    });
}

// =======================================================================
// 6. ФОРМА ДОБАВЛЕНИЯ СТАТЬИ (локально, без сервера)
// =======================================================================
const addForm = document.getElementById('addArticleForm');
const postTitleInput = document.getElementById('postTitle');
const postTextInput = document.getElementById('postText');
const postTagsInput = document.getElementById('postTags');

if (addForm) {
    addForm.addEventListener('submit', async function(event) {
    event.preventDefault(); // Отменяем перезагрузку страницы

    const titleValue = postTitleInput.value.trim();
    const textValue = postTextInput.value.trim();
    const tagsValue = postTagsInput.value.trim() || '#путешествия';

    if (titleValue.length < 5 || textValue.length < 10) {
        alert('Пожалуйста, заполните заголовок (от 5 симв.) и текст (от 10 симв.)!');
        return;
    }

    const today = new Date();
    const formattedDate = today.toLocaleDateString('ru-RU', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
    const isoDate = today.toISOString().split('T')[0];

    // Формируем объект для отправки на сервер
    const articleData = {
        title: titleValue,
        date: formattedDate,
        isoDate: isoDate,
        text: textValue,
        tags: tagsValue
    };

    try {
        // Отправляем POST-запрос с JSON-данными в теле
        const response = await fetch('/api/posts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json' // Обязательный заголовок
            },
            body: JSON.stringify(articleData) // JS-объект → JSON-строка
        });

        if (response.ok) {
            // Получаем созданную статью (уже с ID из БД)
            const createdArticle = await response.json();

            // Добавляем в начало локального массива и перерисовываем
            allArticles.unshift(createdArticle);
            renderArticles(allArticles);
            addForm.reset();
        } else {
            alert('Ошибка при сохранении статьи на сервере.');
        }
    } catch (error) {
        console.error('Сетевая ошибка:', error);
    }
});
}

// =======================================================================
// 7. ПЕРВИЧНЫЙ РЕНДЕР
// =======================================================================
renderArticles(allArticles);
app.patch('/api/posts/:id/like', (req, res) => {
    const postId = req.params.id; // Получаем ID статьи из адресной строки
    const sql = 'UPDATE posts SET likes = likes + 1 WHERE id = ?';

    db.run(sql, [postId], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'Лайк засчитан', changes: this.changes });
    });
});
