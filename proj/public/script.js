// Стартовые 5 статей (на случай, если память браузера пуста)
const initialArticles = [
    { id: 1, title: 'Введение в кинематику — 1 урок', date: '9 класс', isoDate: '2026-09-01', text: 'Что изучает кинематика. Механическое движение, тело отсчёта, система координат, материальная точка. Относительность движения. Основные понятия: траектория, путь, перемещение.', tags: 'кинематика, введение, 1 урок', likes: 0 },
    { id: 2, title: 'Прямолинейное равномерное движение — 2 урок', date: '9 класс', isoDate: '2026-09-08', text: 'Определение равномерного прямолинейного движения. Скорость, её направление и единицы измерения. Формула скорости и перемещения. Графики скорости и координаты от времени.', tags: 'равномерное движение, скорость, 2 урок', likes: 0 },
    { id: 3, title: 'Решение задач по теме «Прямолинейное равномерное движение» — 3 урок', date: '9 класс', isoDate: '2026-09-15', text: 'Практикум: задачи на нахождение скорости, пути и времени. Чтение и построение графиков равномерного движения. Разбор типовых задач ОГЭ.', tags: 'решение задач, равномерное движение, 3 урок', likes: 0 },
    { id: 4, title: 'Прямолинейное равноускоренное движение — 4 урок', date: '9 класс', isoDate: '2026-09-22', text: 'Ускорение, его физический смысл и единицы измерения. Формулы скорости и перемещения при равноускоренном движении. Графики ускорения и скорости. Свободное падение как пример.', tags: 'ускорение, равноускоренное движение, 4 урок', likes: 0 },
    { id: 5, title: 'Решение задач по теме «Прямолинейное равноускоренное движение» — 5 урок', date: '9 класс', isoDate: '2026-09-29', text: 'Практикум: задачи на формулы скорости и перемещения при равноускоренном движении. Чтение графиков. Разбор задач повышенной сложности и подготовка к ОГЭ.', tags: 'решение задач, ускорение, 5 урок', likes: 0 }
];

// Берем статьи из памяти браузера или ставим стартовые
let allArticles = JSON.parse(localStorage.getItem('savedArticles')) || initialArticles;
const postsContainer = document.getElementById('postsContainer');

// Функция сохранения в память браузера
function saveToStorage() {
    localStorage.setItem('savedArticles', JSON.stringify(allArticles));
}

// Отрисовка статей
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
                    <button class="like-btn" data-id="${article.id}">❤ Лайк <span>${article.likes || 0}</span></button>
                </footer>
            </article>
        `;
        postsContainer.insertAdjacentHTML('beforeend', articleHtml);
    });
    initReadMoreButtons();
    initModal();
}

// Живой поиск
const searchInput = document.getElementById('searchInput');
if (searchInput) {
    searchInput.addEventListener('input', function(event) {
        const searchText = event.target.value.toLowerCase().trim();
        const filtered = allArticles.filter(article => 
            article.title.toLowerCase().includes(searchText) || 
            article.text.toLowerCase().includes(searchText) || 
            article.tags.toLowerCase().includes(searchText)
        );
        renderArticles(filtered);
    });
}

// Модальное окно
const modal = document.getElementById('articleModal');
const modalBody = document.getElementById('modalBody');
const closeModalSpan = document.querySelector('.close-modal');

function initReadMoreButtons() {
    document.querySelectorAll('.read-more-btn').forEach(function(btn) {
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
        closeModalSpan.onclick = function() { modal.style.display = 'none'; };
    }
    window.onclick = function(event) {
        if (event.target === modal) modal.style.display = 'none';
    };
}

// Тёмная тема
const themeButton = document.getElementById('themeBtn');
if (themeButton) {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-theme');
        themeButton.textContent = '☀ Светлая тема';
    }
    themeButton.addEventListener('click', function() {
        document.body.classList.toggle('dark-theme');
        themeButton.textContent = document.body.classList.contains('dark-theme') ? '☀ Светлая тема' : '🌙 Тёмная тема';
        localStorage.setItem('theme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
    });
}

// Добавление статьи (без сервера, в память браузера)
const addForm = document.getElementById('addArticleForm');
if (addForm) {
    addForm.addEventListener('submit', function(event) {
        event.preventDefault();
        const titleValue = document.getElementById('postTitle').value.trim();
        const textValue = document.getElementById('postText').value.trim();
        const tagsValue = document.getElementById('postTags').value.trim() || '#физика';

        if (titleValue.length < 5 || textValue.length < 10) {
            alert('Заголовок от 5 символов, текст от 10!');
            return;
        }

        const today = new Date();
        const formattedDate = today.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
        const isoDate = today.toISOString().split('T')[0];

        const newArticle = {
            id: Date.now(),
            title: titleValue,
            date: formattedDate,
            isoDate: isoDate,
            text: textValue,
            tags: tagsValue,
            likes: 0
        };

        allArticles.unshift(newArticle);
        saveToStorage();
        renderArticles(allArticles);
        addForm.reset();
    });
}

// Лайки (без сервера, в память браузера)
document.addEventListener('click', function(event) {
    if (event.target.closest('.like-btn')) {
        const btn = event.target.closest('.like-btn');
        const articleId = parseInt(btn.getAttribute('data-id'));
        const article = allArticles.find(item => item.id === articleId);
        
        article.likes = (article.likes || 0) + 1;
        btn.querySelector('span').textContent = article.likes;
        
        saveToStorage(); // Сохраняем лайк в браузере
    }
});

// Первичный запуск
renderArticles(allArticles);