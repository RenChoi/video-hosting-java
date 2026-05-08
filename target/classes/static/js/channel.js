$(function() {
    // === ОПРЕДЕЛЯЕМ, СВОЙ КАНАЛ ИЛИ ЧУЖОЙ ===
    var urlParams = new URLSearchParams(window.location.search);
    var channelId = urlParams.get('id');   // null, если свой
    var isOwnChannel = (channelId === null);
    if (!isOwnChannel) {
        $('.upload-btn').hide();  // или $('#uploadBtn').hide();
    }

    // === ОБРАБОТКА ПАРАМЕТРА tab (для ссылки с главной) ===
    var tabParam = urlParams.get('tab');
    if (tabParam) {
        setTimeout(function() {
            $('.channel-tab').removeClass('active');
            $('.channel-tab[data-tab="' + tabParam + '"]').addClass('active');
            $('#videos-tab, #playlists-tab, #about-tab').hide();
            $('#' + tabParam + '-tab').show();
            if (tabParam === 'playlists' && isOwnChannel) {
                loadPlaylists();
            }
        }, 100);
    }

    // === ИНИЦИАЛИЗАЦИЯ ДАННЫХ КАНАЛА ===
    function loadChannelInfo() {
        var url = isOwnChannel ? '/api/channel/me' : '/api/channel/' + channelId;
        $.getJSON(url, function(channel) {
            $('#channelNameDisplay').text(channel.name);
            $('#channelDescDisplay').text(channel.description || 'Добро пожаловать на мой канал!');
            $('#subsCount').text(channel.subscribersCount);
            $('#totalSubs').text(channel.subscribersCount);
            $('#totalViews').text(channel.totalViews);
            if (channel.createdAt) {
                var d = new Date(channel.createdAt);
                $('#joinDate').text(d.getFullYear());
            }
            if (channel.avatarUrl) {
                $('#channelAvatar').attr('src', channel.avatarUrl);
            } else {
                $('#channelAvatar').attr('src', '/static/images/default-avatar.png');
            }

            // Для чужого канала скрываем кнопку "Настроить" и модальное окно редактирования
            if (!isOwnChannel) {
                $('.btn-edit').hide();          // кнопка "Настроить" в шапке
                $('#editModal').remove();       // удаляем модалку редактирования
                // Скрываем вкладку "Плейлисты"
                $('.channel-tab[data-tab="playlists"]').hide();
                // Если активная вкладка была плейлисты, переключаем на видео
                if ($('.channel-tab.active').data('tab') === 'playlists') {
                    $('.channel-tab[data-tab="videos"]').trigger('click');
                }
            }
        }).fail(function() {
            $('#channelNameDisplay').text('Канал не найден');
            $('#channelDescDisplay').text('');
            $('#subsCount').text('0');
            $('#totalSubs').text('0');
            $('#totalViews').text('0');
            $('#joinDate').text('-');
            $('#channelAvatar').attr('src', '/static/images/default-avatar.png');
        });
    }

    // === ЗАГРУЗКА ВИДЕО КАНАЛА ===
    function loadChannelVideos(page) {
        var url = isOwnChannel
            ? '/api/channel/videos?page=' + (page || 0) + '&size=12'
            : '/api/channel/' + channelId + '/videos?page=' + (page || 0) + '&size=12';
        $.getJSON(url, function(data) {
            var grid = $('#videoGrid');
            if (page === 0) grid.empty();

            data.content.forEach(function(video) {
                grid.append(
                    '<div class="video-card" onclick="window.location.href=\'/video/' + video.id + '\'">' +
                    '<div class="video-thumbnail">' +
                    '<img src="' + (video.thumbnailUrl || 'https://via.placeholder.com/320x180/1a1a2e/ffffff?text=Video') + '" alt="' + video.title + '">' +
                    '<span class="video-duration">' + formatDuration(video.duration) + '</span>' +
                    '</div>' +
                    '<div class="video-info">' +
                    '<div class="video-details">' +
                    '<h3>' + video.title + '</h3>' +
                    '<div class="video-meta">' +
                    '<span>' + video.views.toLocaleString() + ' просмотров</span>' +
                    '<span>' + formatDate(video.createdAt) + '</span>' +
                    '</div>' +
                    '</div>' +
                    '</div>' +
                    '</div>'
                );
            });

            $('#videoCount').text(data.totalElements);
            $('#totalVideos').text(data.totalElements);

            if (data.last) {
                $('#loadMoreVideos').hide();
            } else {
                $('#loadMoreVideos').show();
            }
        }).fail(function() {
            $('#videoGrid').empty().append('<p>Не удалось загрузить видео</p>');
        });
    }

    // Кнопка "Загрузить ещё"
    var currentPage = 0;
    $(document).on('click', '#loadMoreVideos', function() {
        currentPage++;
        loadChannelVideos(currentPage);
    });

    // === ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК ===
    window.switchTab = function(tab, event) {
        $('.channel-tab').removeClass('active');
        $(event.target).addClass('active');
        $('#videos-tab, #playlists-tab, #about-tab').hide();
        $('#' + tab + '-tab').show();

        if (tab === 'playlists' && isOwnChannel) {
            loadPlaylists();
        }
    };

    // === ПЛЕЙЛИСТЫ (только для своего канала) ===
    function loadPlaylists() {
        if (!isOwnChannel) return;
        $.getJSON('/api/playlists', function(playlists) {
            var container = $('#playlistsGrid');
            container.empty();
            if (playlists.length === 0) {
                container.append('<p>У вас пока нет плейлистов</p>');
                return;
            }
            playlists.forEach(function(p) {
                var card = $(
                    '<div class="playlist-card" data-playlist-id="' + p.id + '">' +
                    '<div class="playlist-header">' +
                    '<i class="fas fa-list"></i>' +
                    '<div class="playlist-info">' +
                    '<a href="/playlist/' + p.id + '" style="text-decoration:none;color:inherit;"><strong>' + p.name + '</strong></a>' +
                    '<span>' + (p.videoIds ? p.videoIds.length : 0) + ' видео</span>' +
                    '</div>' +
                    '<i class="fas fa-chevron-down expand-icon"></i>' +
                    '</div>' +
                    '<div class="playlist-videos" style="display:none;"></div>' +
                    '</div>'
                );
                container.append(card);

                card.find('.playlist-header').on('click', function() {
                    var videosContainer = card.find('.playlist-videos');
                    var icon = card.find('.expand-icon');
                    if (videosContainer.is(':visible')) {
                        videosContainer.slideUp();
                        icon.removeClass('fa-chevron-up').addClass('fa-chevron-down');
                    } else {
                        if (videosContainer.is(':empty')) {
                            loadPlaylistVideos(p.videoIds, videosContainer);
                        }
                        videosContainer.slideDown();
                        icon.removeClass('fa-chevron-down').addClass('fa-chevron-up');
                    }
                });
            });
        });
    }

    function loadPlaylistVideos(videoIds, container) {
        if (!videoIds || videoIds.length === 0) {
            container.html('<p>В этом плейлисте пока нет видео</p>');
            return;
        }

        var limit = 20;
        var loadedCount = 0;
        var total = videoIds.length;
        var loadMoreBtn = null;

        function renderNextBatch() {
            var batchIds = videoIds.slice(loadedCount, loadedCount + limit);
            if (batchIds.length === 0) return;

            $.ajax({
                url: '/api/videos/batch',
                method: 'POST',
                contentType: 'application/json',
                data: JSON.stringify(batchIds),
                success: function(videos) {
                    videos.forEach(function(video) {
                        container.append(
                            '<div class="playlist-video-item" onclick="window.location.href=\'/video/' + video.id + '\'">' +
                            '<img src="' + (video.thumbnailUrl || 'https://via.placeholder.com/120x68/1a1a2e/ffffff?text=Video') + '" alt="' + video.title + '">' +
                            '<div class="playlist-video-info">' +
                            '<span class="video-title">' + video.title + '</span>' +
                            '<span class="video-meta">' + video.views.toLocaleString() + ' просмотров</span>' +
                            '</div>' +
                            '</div>'
                        );
                    });

                    loadedCount += videos.length;

                    if (loadedCount < total) {
                        if (!loadMoreBtn) {
                            loadMoreBtn = $('<button class="load-more-in-playlist">Показать ещё (' + (total - loadedCount) + ')</button>');
                            loadMoreBtn.on('click', function(e) {
                                e.stopPropagation();
                                renderNextBatch();
                            });
                            container.append(loadMoreBtn);
                        } else {
                            loadMoreBtn.text('Показать ещё (' + (total - loadedCount) + ')');
                            loadMoreBtn.show();
                        }
                    } else {
                        if (loadMoreBtn) loadMoreBtn.remove();
                    }
                }
            });
        }

        renderNextBatch();
    }

    // === МОДАЛЬНОЕ ОКНО РЕДАКТИРОВАНИЯ (только для своего) ===
    window.openEditModal = function() {
        if (!isOwnChannel) return;
        $('#channelNameInput').val($('#channelNameDisplay').text());
        $('#channelDescInput').val($('#channelDescDisplay').text());
        $('#nameCounter').text($('#channelNameDisplay').text().length);
        $('#descCounter').text($('#channelDescDisplay').text().length);
        $('#editModal').modal('show');
    };

    // Счётчики символов
    $('#channelNameInput').on('input', function() {
        $('#nameCounter').text($(this).val().length);
    });
    $('#channelDescInput').on('input', function() {
        $('#descCounter').text($(this).val().length);
    });

    // Предпросмотр аватара
    $('#avatarInput').on('change', function(e) {
        var file = e.target.files[0];
        if (file) {
            var reader = new FileReader();
            reader.onload = function(e) {
                $('#avatarPreview').attr('src', e.target.result).show();
            };
            reader.readAsDataURL(file);
        }
    });

    // Сохранение изменений профиля
    $('#editChannelForm').on('submit', function(e) {
        e.preventDefault();
        var formData = new FormData();
        formData.append('name', $('#channelNameInput').val().trim());
        formData.append('description', $('#channelDescInput').val().trim());
        var avatarFile = $('#avatarInput')[0].files[0];
        if (avatarFile) {
            formData.append('avatar', avatarFile);
        }

        $.ajax({
            url: '/api/channel/me',
            method: 'PUT',
            data: formData,
            processData: false,
            contentType: false,
            success: function(response) {
                $('#channelNameDisplay').text(response.name);
                $('#channelDescDisplay').text(response.description);
                if (response.avatarUrl) {
                    $('#channelAvatar').attr('src', response.avatarUrl);
                }
                $('#editModal').modal('hide');
            },
            error: function() {
                alert('Ошибка сохранения');
            }
        });
    });

    // === ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ===
    function formatDuration(seconds) {
        var hrs = Math.floor(seconds / 3600);
        var mins = Math.floor((seconds % 3600) / 60);
        var secs = seconds % 60;
        if (hrs > 0) { return hrs + ':' + pad(mins) + ':' + pad(secs); }
        return mins + ':' + pad(secs);
    }

    function pad(num) { return (num < 10 ? '0' : '') + num; }

    function formatDate(dateStr) {
        var now = new Date();
        var then = new Date(dateStr);
        var diffMs = now - then;
        var diffMins = Math.floor(diffMs / 60000);
        if (diffMins < 1) return 'только что';
        if (diffMins < 60) return diffMins + ' минут назад';
        var diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return diffHours + ' часов назад';
        var diffDays = Math.floor(diffHours / 24);
        if (diffDays < 7) return diffDays + ' дней назад';
        return then.toLocaleDateString();
    }

    // === ПЕРВЫЙ ЗАПУСК ===
    loadChannelInfo();
    loadChannelVideos(0);

    // ========== МЕНЮ ПРОФИЛЯ ==========
    // Загружаем аватар текущего пользователя
    $.getJSON('/api/auth/me', function(user) {
        if (user.avatarUrl) {
            $('#channelProfileAvatar').attr('src', user.avatarUrl);
        }
    });

    // Открытие/закрытие меню
    $('#channelProfileBtn').on('click', function(e) {
        e.stopPropagation();
        $('#channelProfileMenu').toggleClass('show');
    });

    // Закрытие меню при клике вне
    $(document).on('click', function(e) {
        if (!$(e.target).closest('#channelProfileMenu, #channelProfileBtn').length) {
            $('#channelProfileMenu').removeClass('show');
        }
    });

    // Выход
    $('#channelLogoutLink').on('click', function(e) {
        e.preventDefault();
        $.post('/logout', function() {
            window.location.href = '/auth';
        });
    });
});