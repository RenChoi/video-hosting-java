$(document).ready(function() {
    // Видеоплеер
    const video = document.getElementById('videoPlayer');
    const playPauseBtn = $('.play-pause');
    const progressBar = $('.progress-bar');
    const progressFilled = $('.progress-filled');
    const timeDisplay = $('.time-display');
    const volumeBtn = $('.volume-btn');
    const volumeSlider = $('.volume-slider input');
    const fullscreenBtn = $('.fullscreen-btn');

    // Воспроизведение/пауза
    playPauseBtn.on('click', togglePlay);
    $(video).on('click', togglePlay);

    function togglePlay() {
        if (video.paused) {
            video.play();
            playPauseBtn.html('<i class="fas fa-pause"></i>');
        } else {
            video.pause();
            playPauseBtn.html('<i class="fas fa-play"></i>');
        }
    }

    // Обновление прогресса
    $(video).on('timeupdate', updateProgress);

    function updateProgress() {
        const percent = (video.currentTime / video.duration) * 100;
        progressFilled.css('width', percent + '%');

        timeDisplay.text(formatTime(video.currentTime) + ' / ' + formatTime(video.duration));
    }

    // Перемотка по клику на прогресс-бар
    progressBar.on('click', function(e) {
        const rect = this.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        video.currentTime = percent * video.duration;
    });

    // Громкость
    volumeSlider.on('input', function() {
        video.volume = this.value / 100;
        updateVolumeIcon(video.volume);
    });

    volumeBtn.on('click', function() {
        if (video.volume > 0) {
            video.volume = 0;
            volumeSlider.val(0);
        } else {
            video.volume = 1;
            volumeSlider.val(100);
        }
        updateVolumeIcon(video.volume);
    });

    function updateVolumeIcon(volume) {
        const icon = volumeBtn.find('i');
        if (volume === 0) {
            icon.attr('class', 'fas fa-volume-mute');
        } else if (volume < 0.5) {
            icon.attr('class', 'fas fa-volume-down');
        } else {
            icon.attr('class', 'fas fa-volume-up');
        }
    }

    // Полноэкранный режим
    fullscreenBtn.on('click', function() {
        if (!document.fullscreenElement) {
            $('.video-player-container')[0].requestFullscreen();
            fullscreenBtn.html('<i class="fas fa-compress"></i>');
        } else {
            document.exitFullscreen();
            fullscreenBtn.html('<i class="fas fa-expand"></i>');
        }
    });

    // Форматирование времени
    function formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';

        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);

        if (hours > 0) {
            return `${hours}:${padZero(minutes)}:${padZero(secs)}`;
        }
        return `${minutes}:${padZero(secs)}`;
    }

    function padZero(num) {
        return num.toString().padStart(2, '0');
    }

    // Лайк/дизлайк
    $('.like-btn').on('click', function() {
        $(this).toggleClass('active');
        $('.dislike-btn').removeClass('active');

        // Отправка на сервер
        $.ajax({
            url: '/api/video/like',
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({
                videoId: getVideoId(),
                liked: $(this).hasClass('active')
            })
        });
    });

    $('.dislike-btn').on('click', function() {
        $(this).toggleClass('active');
        $('.like-btn').removeClass('active');

        $.ajax({
            url: '/api/video/dislike',
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({
                videoId: getVideoId(),
                disliked: $(this).hasClass('active')
            })
        });
    });

    // Подписка на канал
    $('.subscribe-btn').on('click', function() {
        const btn = $(this);
        const isSubscribed = btn.hasClass('subscribed');

        $.ajax({
            url: '/api/channel/subscribe',
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({
                channelId: getChannelId(),
                subscribe: !isSubscribed
            }),
            success: function() {
                if (isSubscribed) {
                    btn.removeClass('subscribed');
                    btn.html('<i class="fas fa-bell"></i>Подписаться');
                } else {
                    btn.addClass('subscribed');
                    btn.html('<i class="fas fa-bell"></i>Вы подписаны');
                }
            }
        });
    });

    // Показать/скрыть описание
    $('.show-more-btn').on('click', function() {
        const description = $('#videoDescription');
        const btn = $(this);

        description.toggleClass('collapsed');
        btn.text(description.hasClass('collapsed') ? 'Показать больше' : 'Показать меньше');
    });

    // Комментарии
    const commentInput = $('#commentInput');

    commentInput.on('input', function() {
        const hasText = $(this).val().trim().length > 0;
        $('.submit-comment').prop('disabled', !hasText);
    });

    commentInput.on('focus', function() {
        $('.comment-actions').slideDown();
    });

    $('.cancel-comment').on('click', function() {
        commentInput.val('');
        $('.comment-actions').slideUp();
        $('.submit-comment').prop('disabled', true);
    });

    $('.submit-comment').on('click', function() {
        const text = commentInput.val().trim();

        if (text) {
            submitComment(text);
        }
    });

    function submitComment(text) {
        $.ajax({
            url: '/api/comments',
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({
                videoId: getVideoId(),
                text: text
            }),
            success: function(comment) {
                addCommentToList(comment);
                commentInput.val('');
                $('.comment-actions').slideUp();
                $('.submit-comment').prop('disabled', true);
            }
        });
    }

    function addCommentToList(comment) {
        const commentHtml = `
            <div class="comment" data-comment-id="${comment.id}">
                <img src="${comment.avatar || '/static/images/default-avatar.png'}" alt="Аватар" class="comment-avatar">
                <div class="comment-content">
                    <div class="comment-header">
                        <span class="comment-author">${comment.author}</span>
                        <span class="comment-time">только что</span>
                    </div>
                    <div class="comment-rating">
                        ${generateStars(comment.rating || 0)}
                    </div>
                    <p class="comment-text">${escapeHtml(comment.text)}</p>
                    <div class="comment-actions-mini">
                        <button class="like-comment">
                            <i class="far fa-thumbs-up"></i>
                            <span>0</span>
                        </button>
                        <button class="reply-comment">Ответить</button>
                    </div>
                </div>
            </div>
        `;

        $('.comments-list').prepend(commentHtml);
        updateCommentsCount(1);
    }

    function generateStars(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) {
                stars += '<i class="fas fa-star"></i>';
            } else if (i - 0.5 <= rating) {
                stars += '<i class="fas fa-star-half-alt"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        stars += `<span class="rating-text">${rating.toFixed(1)}</span>`;
        return stars;
    }

    function updateCommentsCount(delta) {
        const header = $('.comments-header h3');
        const text = header.text();
        const match = text.match(/(\d+)/);

        if (match) {
            const newCount = parseInt(match[0]) + delta;
            header.html(`<i class="fas fa-comments"></i>${newCount} комментариев`);
        }
    }

    // Лайк комментария
    $(document).on('click', '.like-comment', function() {
        const btn = $(this);
        const commentId = btn.closest('.comment').data('comment-id');
        const countSpan = btn.find('span');

        $.ajax({
            url: `/api/comments/${commentId}/like`,
            method: 'POST',
            success: function(response) {
                btn.toggleClass('active');
                countSpan.text(response.likes);
            }
        });
    });

    // Ответ на комментарий
    $(document).on('click', '.reply-comment', function() {
        const comment = $(this).closest('.comment');
        const author = comment.find('.comment-author').text();

        commentInput.val(`@${author} `).focus();
        $('.comment-actions').slideDown();
    });

    // Загрузка дополнительных комментариев
    let commentsPage = 0;
    $('.load-more-comments').on('click', function() {
        commentsPage++;
        loadComments(commentsPage);
    });

    function loadComments(page) {
        $.ajax({
            url: '/api/comments',
            method: 'GET',
            data: {
                videoId: getVideoId(),
                page: page
            },
            success: function(comments) {
                if (comments.length > 0) {
                    appendComments(comments);
                } else {
                    $('.load-more-comments').hide();
                }
            }
        });
    }

    function appendComments(comments) {
        comments.forEach(function(comment) {
            const commentHtml = `
                <div class="comment" data-comment-id="${comment.id}">
                    <img src="${comment.avatar || '/static/images/default-avatar.png'}" alt="Аватар" class="comment-avatar">
                    <div class="comment-content">
                        <div class="comment-header">
                            <span class="comment-author">${comment.author}</span>
                            <span class="comment-time">${formatDate(comment.createdAt)}</span>
                        </div>
                        <div class="comment-rating">
                            ${generateStars(comment.rating || 0)}
                        </div>
                        <p class="comment-text">${escapeHtml(comment.text)}</p>
                        <div class="comment-actions-mini">
                            <button class="like-comment">
                                <i class="far fa-thumbs-up"></i>
                                <span>${comment.likes || 0}</span>
                            </button>
                            <button class="reply-comment">Ответить</button>
                        </div>
                    </div>
                </div>
            `;

            $('.comments-list').append(commentHtml);
        });
    }

    // Добавление в плейлист
    $('.playlist-btn').on('click', function() {
        $('#playlistModal').modal('show');
    });

    $('.create-playlist-btn').on('click', function() {
        // Показать форму создания плейлиста
        const name = prompt('Введите название плейлиста:');

        if (name && name.trim()) {
            $.ajax({
                url: '/api/playlists',
                method: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({ name: name.trim() }),
                success: function(playlist) {
                    addPlaylistToModal(playlist);
                }
            });
        }
    });

    function addPlaylistToModal(playlist) {
        const item = `
            <label class="playlist-item">
                <input type="checkbox" value="${playlist.id}">
                <i class="fas fa-list"></i>
                <span>${playlist.name}</span>
            </label>
        `;

        $('.playlist-list').append(item);
    }

    // Сохранение в выбранные плейлисты
    $('#playlistModal .btn-primary').on('click', function() {
        const selectedPlaylists = [];
        $('.playlist-item input:checked').each(function() {
            selectedPlaylists.push($(this).val());
        });

        if (selectedPlaylists.length > 0) {
            $.ajax({
                url: '/api/playlists/add-video',
                method: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({
                    videoId: getVideoId(),
                    playlistIds: selectedPlaylists
                }),
                success: function() {
                    $('#playlistModal').modal('hide');
                    showNotification('Видео добавлено в плейлист');
                }
            });
        }
    });

    // Поделиться
    $('.share-btn').on('click', function() {
        const url = window.location.href;

        // Создание модального окна для шаринга
        const modal = $(`
            <div class="modal fade" id="shareModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5>Поделиться видео</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="share-url">
                                <input type="text" class="form-control" value="${url}" readonly>
                                <button class="btn btn-primary copy-url">Копировать</button>
                            </div>
                            <div class="share-social">
                                <button class="social-share vk"><i class="fab fa-vk"></i></button>
                                <button class="social-share telegram"><i class="fab fa-telegram"></i></button>
                                <button class="social-share whatsapp"><i class="fab fa-whatsapp"></i></button>
                                <button class="social-share twitter"><i class="fab fa-twitter"></i></button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `);

        $('body').append(modal);
        modal.modal('show');

        modal.on('hidden.bs.modal', function() {
            modal.remove();
        });

        modal.find('.copy-url').on('click', function() {
            const input = modal.find('input')[0];
            input.select();
            document.execCommand('copy');
            $(this).text('Скопировано!');
        });
    });

    // Сохранить
    $('.save-btn').on('click', function() {
        const videoId = getVideoId();

        $.ajax({
            url: '/api/video/save',
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ videoId: videoId }),
            success: function() {
                showNotification('Видео сохранено');
            }
        });
    });

    // Рекомендации
    $('.recommended-video').on('click', function() {
        const videoId = $(this).data('video-id');
        window.location.href = `/video/${videoId}`;
    });

    // Вспомогательные функции
    function getVideoId() {
        return $('.video-page-container').data('video-id') ||
               window.location.pathname.split('/').pop();
    }

    function getChannelId() {
        return $('.channel-info-mini').data('channel-id');
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function showNotification(message) {
        const notification = $(`
            <div class="notification">
                <i class="fas fa-check-circle"></i>
                <span>${message}</span>
            </div>
        `);

        $('body').append(notification);

        setTimeout(() => notification.addClass('show'), 10);
        setTimeout(() => {
            notification.removeClass('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Форматирование даты
    function formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;

        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'только что';
        if (minutes < 60) return `${minutes} минут назад`;
        if (hours < 24) return `${hours} часов назад`;
        if (days < 7) return `${days} дней назад`;
        if (days < 30) return `${Math.floor(days / 7)} недель назад`;
        if (days < 365) return `${Math.floor(days / 30)} месяцев назад`;
        return `${Math.floor(days / 365)} лет назад`;
    }
});

// Добавление стилей для уведомлений
const style = document.createElement('style');
style.textContent = `
    .notification {
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%) translateY(100px);
        background: #333;
        color: white;
        padding: 12px 24px;
        border-radius: 25px;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 5px 20px rgba(0, 0, 0, 0.3);
        transition: transform 0.3s;
        z-index: 9999;
    }

    .notification.show {
        transform: translateX(-50%) translateY(0);
    }

    .notification i {
        color: #48bb78;
    }

    .share-url {
        display: flex;
        gap: 10px;
        margin-bottom: 20px;
    }

    .share-social {
        display: flex;
        gap: 15px;
        justify-content: center;
    }

    .social-share {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        border: none;
        font-size: 24px;
        cursor: pointer;
        transition: transform 0.3s;
    }

    .social-share:hover {
        transform: scale(1.1);
    }

    .social-share.vk {
        background: #4a76a8;
        color: white;
    }

    .social-share.telegram {
        background: #0088cc;
        color: white;
    }

    .social-share.whatsapp {
        background: #25d366;
        color: white;
    }

    .social-share.twitter {
        background: #1da1f2;
        color: white;
    }
`;

document.head.appendChild(style);