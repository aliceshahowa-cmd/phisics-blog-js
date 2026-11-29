// =======================================================================
// 1. ГЛОБАЛЬНЫЙ МАССИВ СТАТЕЙ
// =======================================================================
let allArticles = [];
const postsContainer = document.getElementById('postsContainer');

// Загружаем сохранённые статьи из localStorage, если они есть,
// иначе берём initialArticles из HTML и сохраняем их
const savedArticles = localStorage.getItem('savedArticles');

if (savedArticles) {
    allArticles = JSON.parse(savedArticles);
} else {
    allArticles = initialArticles;
    localStorage.setItem('savedArticles', JSON.stringify(allArticles));
}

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
    addForm.addEventListener('submit', function(event) {
        event.preventDefault();

        const titleValue = postTitleInput.value.trim();
        const textValue = postTextInput.value.trim();
        const tagsValue = postTagsInput.value.trim() || '#физика #код';

        if (titleValue.length < 5) {
            alert('Ошибка: Заголовок статьи должен быть не короче 5 символов!');
            return;
        }
        if (textValue.length < 20) {
            alert('Ошибка: Описание слишком короткое (минимум 20 символов)!');
            return;
        }

        const today = new Date();
        const formattedDate = today.toLocaleDateString('ru-RU', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
        const isoDate = today.toISOString().split('T')[0];

        const newArticle = {
            id: Date.now(),
            title: titleValue,
            date: formattedDate,
            isoDate: isoDate,
            text: textValue,
            tags: tagsValue
        };

        allArticles.unshift(newArticle);
        localStorage.setItem('savedArticles', JSON.stringify(allArticles)); // ← СОХРАНЕНИЕ
        renderArticles(allArticles);
        addForm.reset();
    });
}

// =======================================================================
// 7. ПЕРВИЧНЫЙ РЕНДЕР
// =======================================================================
renderArticles(allArticles);