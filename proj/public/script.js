let allArticles = [];
const postsContainer = document.getElementById('postsContainer');

async function loadArticlesFromServer() {
    try {
        const response = await fetch('/api/posts');
        allArticles = await response.json();
        renderArticles(allArticles);
    } catch (error) {
        console.error('Не удалось загрузить статьи:', error);
        postsContainer.innerHTML = '<p>Ошибка соединения с сервером.</p>';
    }
}

function renderArticles(articlesArray) {
    postsContainer.innerHTML = '';

    if (articlesArray.length === 0) {
        postsContainer.innerHTML = '<p>Ничего не найдено</p>';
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
                <footer><p>Теги: ${article.tags}</p></footer>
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

const addForm = document.getElementById('addArticleForm');
if (addForm) {
    addForm.addEventListener('submit', async function(event) {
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

        try {
            const response = await fetch('/api/posts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: titleValue, date: formattedDate, isoDate: isoDate, text: textValue, tags: tagsValue })
            });

            if (response.ok) {
                const createdArticle = await response.json();
                allArticles.unshift(createdArticle);
                renderArticles(allArticles);
                addForm.reset();
            } else {
                alert('Ошибка при сохранении.');
            }
        } catch (error) {
            console.error('Ошибка:', error);
        }
    });
}
// Обработчик клика по лайкам
document.addEventListener('click', async function(event) {
    // Проверяем, что кликнули именно по кнопке лайка
    if (event.target.closest('.like-btn')) {
        const btn = event.target.closest('.like-btn');
        const articleId = btn.getAttribute('data-id');
        
        // Отправляем запрос на сервер
        const response = await fetch(`/api/posts/${articleId}/like`, {
            method: 'PATCH'
        });
        
        if (response.ok) {
            const data = await response.json();
            // Обновляем цифру на кнопке
            btn.querySelector('span').textContent = data.likes;
        }
    }
});

loadArticlesFromServer();