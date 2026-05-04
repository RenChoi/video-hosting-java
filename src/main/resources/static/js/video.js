$(document).ready(function() {
    // Получаем ID видео из URL (последний сегмент пути)
    const videoId = window.location.pathname.split('/').pop();

    if (!videoId || isNaN(videoId)) {
        console.error('Не удалось определить videoId');
        return;
    }

    // Загружаем данные видео
    $.getJSON('/api/videos/' + videoId, function(data) {
        // Плеер
        $('#videoSource').attr('src', data.videoUrl);
        const player = document.getElementById('videoPlayer');
        if (player) player.load();

        // Заголовок и описание
        $('#videoTitle').text(data.title);
        $('#videoDescriptionText p').text(data.description);

        // Статистика
        $('#videoViews').text(data.views.toLocaleString());
        const d = new Date(data.createdAt);
        $('#videoDate').text(d.toLocaleDateString('ru-RU', {
            day: 'numeric', month: 'long', year: 'numeric'
        }));

        // Канал
        $('#channelName').text(data.channelName);
        $('#channelAvatar').attr('src', data.channelAvatarUrl || '/static/images/default-avatar.png');
        $('#channelSubs').text(data.subscribersCount.toLocaleString() + ' подписчиков');

        // Лайки
        $('#likeCount').text(data.likes);

        // Количество комментариев (пока 0)
        $('#commentsCount').text(data.commentsCount + ' комментариев');
    }).fail(function() {
        alert('Не удалось загрузить видео');
    });

    // Обработчик лайка
    $('#likeBtn').on('click', function() {
        $.post('/api/videos/' + videoId + '/like', function() {
            const btn = $('#likeBtn');
            btn.toggleClass('active');
            const countSpan = $('#likeCount');
            let current = parseInt(countSpan.text()) || 0;
            if (btn.hasClass('active')) {
                current += 1;
            } else {
                current -= 1;
            }
            countSpan.text(current);
        });
    });

    // Загрузка комментариев
        function loadComments(page = 0) {
            $.getJSON(`/api/videos/${videoId}/comments?page=${page}&size=5`, function(data) {
                const list = $('#commentsList');
                if (page === 0) list.empty();
                data.content.forEach(c => renderComment(c));
                if (data.last) $('.load-more-comments').hide();
            });
        }

        function renderComment(c) {
            const stars = Array.from({length:5}, (_,i) => i < c.rating ? 'fas fa-star' : 'far fa-star').join(' ');
            const html = `
                <div class="comment" data-comment-id="${c.id}">
                    <img src="${c.authorAvatar || '/static/images/default-avatar.png'}" alt="Аватар" class="comment-avatar">
                    <div class="comment-content">
                        <div class="comment-header">
                            <span class="comment-author">${c.authorName}</span>
                            <span class="comment-time">${formatTimeAgo(c.createdAt)}</span>
                        </div>
                        <p class="comment-text">${c.text}</p>
                        <div class="comment-actions-mini">
                            <button class="like-comment"><i class="far fa-thumbs-up"></i> <span>${c.likesCount}</span></button>
                        </div>
                    </div>
                </div>
            `;
            $('#commentsList').append(html);
        }

        // Активация кнопки отправки комментария при вводе текста
        $('#commentInput').on('input', function() {
            const text = $(this).val().trim();
            $('#submitComment').prop('disabled', text.length === 0);
        });

        // Кнопка "Отмена" очищает поле и деактивирует отправку
        $('.cancel-comment').on('click', function() {
            $('#commentInput').val('');
            $('#submitComment').prop('disabled', true);
        });

        // Отправка комментария
        $('#submitComment').on('click', function() {
            const text = $('#commentInput').val().trim();
            if (!text) return;
            $.ajax({
                url: '/api/comments',
                method: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({ videoId: videoId, text: text }),
                success: function(comment) {
                    renderComment(comment);
                    $('#commentInput').val('');
                    $('#commentsCount').text(parseInt($('#commentsCount').text()) + 1 + ' комментариев');
                }
            });
        });

        // Лайк комментария (делегирование)
        $('#commentsList').on('click', '.like-comment', function() {
            const btn = $(this);
            const commentId = btn.closest('.comment').data('comment-id');
            $.post('/api/comments/' + commentId + '/like', function() {
                const countSpan = btn.find('span');
                countSpan.text(parseInt(countSpan.text()) + 1);
            });
        });

        // Загрузка ещё комментариев
        let commentsPage = 0;
        $('.load-more-comments').on('click', function() {
            loadComments(++commentsPage);
        });

        // Формат времени (простая реализация)
        function formatTimeAgo(dateStr) {
            const now = new Date();
            const then = new Date(dateStr);
            const diff = now - then;
            const mins = Math.floor(diff / 60000);
            if (mins < 1) return 'только что';
            if (mins < 60) return mins + ' минут назад';
            const hours = Math.floor(mins / 60);
            if (hours < 24) return hours + ' часов назад';
            return then.toLocaleDateString();
        }

        // Инициализация
        loadComments(0);
});