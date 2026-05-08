$(document).ready(function() {
    $.getJSON('/api/auth/me', function(user) {
        if (user.avatarUrl) {
            $('#videoProfileAvatar').attr('src', user.avatarUrl);
            $('#myCommentAvatar').attr('src', user.avatarUrl);
        }
    });

    const videoId = window.location.pathname.split('/').pop();

    if (!videoId || isNaN(videoId)) {
        console.error('Не удалось определить videoId');
        return;
    }

    let currentChannelId = null;

    // Сначала получаем текущего пользователя
    $.getJSON('/api/auth/me', function(me) {
        // Затем загружаем данные видео
        $.getJSON('/api/videos/' + videoId, function(data) {
            // Плеер
            $('#videoSource').attr('src', data.videoUrl);
            const player = document.getElementById('videoPlayer');
            if (player) player.load();

            // Информация
            $('#videoTitle').text(data.title);
            $('#videoDescriptionText p').text(data.description);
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
            $('#dislikeCount').text(data.dislikes || 0);
            if (data.userReaction === 'LIKE') {
                $('#likeBtn').addClass('active');
            } else if (data.userReaction === 'DISLIKE') {
                $('#dislikeBtn').addClass('active');
            }

            // Комментарии (счётчик)
            $('#commentsCount').text(data.commentsCount + ' комментариев');

            // Показать кнопки владельца
            if (data.ownerUsername === me.username) {
                $('.owner-actions').show();
            }

            // Сохраняем channelId для использования в обработчике подписки
            currentChannelId = data.channelId;

            // Загружаем статус подписки
            if (currentChannelId) {
                $.getJSON('/api/subscriptions/' + currentChannelId + '/status', function(sub) {
                    updateSubscribeButton(sub.subscribed);
                });
            }

            // Загружаем комментарии
            loadComments(0);
        }).fail(function() {
            alert('Не удалось загрузить видео');
        });
    });

    // ========== ПОДПИСКИ ==========
    function updateSubscribeButton(subscribed) {
        var btn = $('#subscribeBtn');
        if (subscribed) {
            btn.html('<i class="fas fa-bell"></i> Вы подписаны');
            btn.addClass('subscribed');
        } else {
            btn.html('<i class="fas fa-bell"></i> Подписаться');
            btn.removeClass('subscribed');
        }
    }

    // Обработчик подписки/отписки
    $('#subscribeBtn').on('click', function() {
        if (!currentChannelId) return;
        $.post('/api/subscriptions/' + currentChannelId + '/toggle', function(response) {
            updateSubscribeButton(response.subscribed);
            if (response.subscribersCount !== undefined) {
                $('#channelSubs').text(response.subscribersCount.toLocaleString() + ' подписчиков');
            }
        });
    });

    // ========== КОММЕНТАРИИ ==========
    function loadComments(page = 0) {
        $.getJSON(`/api/videos/${videoId}/comments?page=${page}&size=5`, function(data) {
            const list = $('#commentsList');
            if (page === 0) list.empty();
            data.content.forEach(c => renderComment(c));
            if (data.last) $('.load-more-comments').hide();
        });
    }

    function renderComment(c) {
        const html = `
            <div class="comment" data-comment-id="${c.id}">
                <img src="${c.authorAvatar || '/static/images/default-avatar.png'}" alt="Аватар" class="comment-avatar">
                <div class="comment-content">
                    <div class="comment-header">
                        <span class="comment-author">${c.authorName}</span>
                        <span class="comment-time">${formatTimeAgo(c.createdAt)}</span>
                    </div>
                    <p class="comment-text">${c.text}</p>
                </div>
            </div>
        `;
        $('#commentsList').append(html);
    }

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
                const current = parseInt($('#commentsCount').text()) || 0;
                $('#commentsCount').text((current + 1) + ' комментариев');
            }
        });
    });

    $('#commentInput').on('input', function() {
        const hasText = $(this).val().trim().length > 0;
        $('#submitComment').prop('disabled', !hasText);
    });

    $('.cancel-comment').on('click', function() {
        $('#commentInput').val('');
        $('#submitComment').prop('disabled', true);
    });

    let commentsPage = 0;
    $('.load-more-comments').on('click', function() {
        loadComments(++commentsPage);
    });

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

    // ========== ЛАЙКИ-ДИЗЛАЙКИ ==========
    $('#likeBtn').on('click', function() {
        $.post('/api/videos/' + videoId + '/like', function(res) {
            $('#likeCount').text(res.likes);
            $('#dislikeCount').text(res.dislikes);
            $('#likeBtn').toggleClass('active', res.userReaction === 'LIKE');
            $('#dislikeBtn').toggleClass('active', res.userReaction === 'DISLIKE');
        });
    });

    $('#dislikeBtn').on('click', function() {
        $.post('/api/videos/' + videoId + '/dislike', function(res) {
            $('#likeCount').text(res.likes);
            $('#dislikeCount').text(res.dislikes);
            $('#likeBtn').toggleClass('active', res.userReaction === 'LIKE');
            $('#dislikeBtn').toggleClass('active', res.userReaction === 'DISLIKE');
        });
    });

    // ========== ПЛЕЙЛИСТЫ ==========
    $(document).on('click', '#addToPlaylistBtn', function() {
        $.getJSON('/api/playlists', function(playlists) {
            const list = $('#playlistModal .playlist-list');
            list.empty();
            playlists.forEach(p => {
                list.append(`
                    <label class="playlist-item">
                        <input type="checkbox" value="${p.id}">
                        <i class="fas fa-list"></i>
                        <span>${p.name}</span>
                    </label>
                `);
            });
            $('#playlistModal').modal('show');
        });
    });

    $(document).on('click', '#saveToPlaylistBtn', function() {
        const checkboxes = $('#playlistModal input[type="checkbox"]:checked');
        if (checkboxes.length === 0) {
            alert('Выберите хотя бы один плейлист');
            return;
        }
        const promises = [];
        checkboxes.each(function() {
            const playlistId = $(this).val();
            promises.push($.post(`/api/playlists/${playlistId}/videos/${videoId}`));
        });
        Promise.all(promises)
            .then(() => {
                $('#playlistModal').modal('hide');
                alert('Видео добавлено в выбранные плейлисты');
            })
            .catch(() => alert('Ошибка при добавлении видео'));
    });

    $(document).on('click', '#createPlaylistBtn', function() {
        const name = $('#newPlaylistName').val().trim();
        if (!name) {
            alert('Введите название плейлиста');
            return;
        }
        $.ajax({
            url: '/api/playlists',
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ name: name }),
            success: function(newPlaylist) {
                $('#playlistModal .playlist-list').append(`
                    <label class="playlist-item">
                        <input type="checkbox" value="${newPlaylist.id}" checked>
                        <i class="fas fa-list"></i>
                        <span>${newPlaylist.name}</span>
                    </label>
                `);
                $('#newPlaylistName').val('');
            },
            error: function() {
                alert('Ошибка создания плейлиста');
            }
        });
    });

    // ========== РЕДАКТИРОВАНИЕ И УДАЛЕНИЕ ==========
    $('#editVideoBtn').on('click', function() {
        $('#editTitle').val($('#videoTitle').text());
        $('#editDescription').val($('#videoDescriptionText p').text());
        $('#editVideoModal').modal('show');
    });

    $('#saveEditBtn').on('click', function() {
        const formData = new FormData();
        formData.append('title', $('#editTitle').val().trim());
        formData.append('description', $('#editDescription').val().trim());
        const thumbFile = $('#editThumbnail')[0].files[0];
        if (thumbFile) {
            formData.append('thumbnail', thumbFile);
        }

        $.ajax({
            url: '/api/videos/' + videoId,
            method: 'PUT',
            data: formData,
            processData: false,
            contentType: false,
            success: function(updated) {
                $('#videoTitle').text(updated.title);
                $('#videoDescriptionText p').text(updated.description);
                $('#editVideoModal').modal('hide');
                location.reload(); // или мягкое обновление данных
            },
            error: function(xhr) {
                alert(xhr.responseJSON?.error || 'Ошибка при сохранении');
            }
        });
    });

    $('#deleteVideoBtn').on('click', function() {
        if (!confirm('Вы уверены, что хотите удалить это видео?')) return;
        $.ajax({
            url: '/api/videos/' + videoId,
            method: 'DELETE',
            success: function() {
                alert('Видео удалено');
                window.location.href = '/channel';
            },
            error: function(xhr) {
                alert(xhr.responseJSON?.error || 'Ошибка при удалении');
            }
        });
    });

    // ========== МЕНЮ ПРОФИЛЯ ==========
    $('#videoProfileBtn').on('click', function(e) {
        e.stopPropagation();
        $('#videoProfileMenu').toggleClass('show');
    });

    $(document).on('click', function(e) {
        if (!$(e.target).closest('#videoProfileMenu, #videoProfileBtn').length) {
            $('#videoProfileMenu').removeClass('show');
        }
    });

    $('#videoProfileMenu').on('click', function(e) {
        e.stopPropagation();
    });

    // ========== ВЫХОД ==========
    $('#videoLogoutLink').on('click', function(e) {
        e.preventDefault();
        $.post('/logout', function() {
            window.location.href = '/auth';
        });
    });
});