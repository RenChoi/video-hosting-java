$(document).ready(function() {
    // Аватар
    $.getJSON('/api/auth/me', function(user) {
        if (user.avatarUrl) {
            $('#profileAvatar').attr('src', user.avatarUrl);
        }
    });

    // Кнопка выхода
    $(document).ready(function() {
        $('#logoutLink').on('click', function(e) {
            e.preventDefault();
            e.stopPropagation();

            console.log('CLICK');

            $.post('/logout')
                .done(() => window.location.href = '/auth')
                .fail(err => console.error(err));
        });
    });

    // Кнопка загрузки видео
    $('.upload-btn').on('click', function() {
        window.location.href = '/upload';
    });

    // Переключение бокового меню
    $('#menuToggle').on('click', function() {
        $('#sidebar').toggleClass('collapsed');
        $('.main-content').toggleClass('expanded');
    });

    // Выпадающее меню профиля
    $('#profileBtn').on('click', function(e) {
        e.stopPropagation();
        $('#profileMenu').toggleClass('show');
    });

    // Закрытие меню при клике вне
    $(document).on('click', function(e) {
        if (!$(e.target).closest('#profileMenu, #profileBtn').length) {
            $('#profileMenu').removeClass('show');
        }
        $('.search-suggestions').removeClass('show');
    });

    $('#profileMenu').on('click', function(e) {
        e.stopPropagation();
    });

    // Поиск с подсказками
    let searchTimeout;
    $('#searchInput').on('input', function() {
        const query = $(this).val().trim();

        clearTimeout(searchTimeout);

        if (query.length >= 2) {
            searchTimeout = setTimeout(function() {
                $.ajax({
                    url: '/api/search/suggestions',
                    method: 'GET',
                    data: { query: query },
                    success: function(suggestions) {
                        displaySearchSuggestions(suggestions);
                    }
                });
            }, 300);
        } else {
            $('.search-suggestions').removeClass('show');
        }
    });

    function displaySearchSuggestions(suggestions) {
        const container = $('.search-suggestions');
        container.empty();

        if (suggestions && suggestions.length > 0) {
            suggestions.forEach(function(item) {
                container.append(`
                    <div class="suggestion-item" data-query="${item}">
                        <i class="fas fa-search"></i>
                        <span>${item}</span>
                    </div>
                `);
            });

            container.addClass('show');

            $('.suggestion-item').on('click', function() {
                const query = $(this).data('query');
                $('#searchInput').val(query);
                performSearch(query);
                container.removeClass('show');
            });
        } else {
            container.removeClass('show');
        }
    }

    $('#searchBtn').on('click', function() {
        const query = $('#searchInput').val().trim();
        if (query) {
            performSearch(query);
        }
    });

    $('#searchInput').on('keypress', function(e) {
        if (e.which === 13) {
            const query = $(this).val().trim();
            if (query) {
                performSearch(query);
            }
        }
    });

    function performSearch(query) {
        window.location.href = `/search?q=${encodeURIComponent(query)}`;
    }

    // Обновление сетки видео
    function updateVideoGrid(videos) {
        const grid = $('#videoGrid');
        grid.empty();

        videos.forEach(function(video) {
            grid.append(createVideoCard(video));
        });

        // Перепривязка обработчиков
        bindVideoCardEvents();
    }

    function createVideoCard(video) {
        return `
            <div class="video-card" data-video-id="${video.id}">
                <div class="video-thumbnail">
                    <img src="${video.thumbnailUrl || 'https://via.placeholder.com/320x180/1a1a2e/ffffff?text=Video'}" alt="${video.title}">
                    <span class="video-duration">${formatDuration(video.duration)}</span>
                    <div class="video-overlay">
                        <button class="watch-later" data-video-id="${video.id}">
                            <i class="far fa-clock"></i>
                        </button>
                        <button class="add-to-playlist" data-video-id="${video.id}">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
                <div class="video-info">
                    <div class="channel-avatar">
                        <img src="${video.channelAvatarUrl || '/static/images/default-avatar.png'}" alt="${video.channelName}">
                    </div>
                    <div class="video-details">
                        <h3 class="video-title">${video.title}</h3>
                        <p class="channel-name">${video.channelName}</p>
                        <div class="video-stats">
                            <span class="views">${formatViews(video.views)} просмотров</span>
                            <span class="separator">•</span>
                            <span class="upload-date">${formatDate(video.createdAt)}</span>
                        </div>
                        <div class="video-meta">
                            <span class="likes">
                                <i class="fas fa-thumbs-up"></i> ${formatNumber(video.likes)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function bindVideoCardEvents() {
        // Переход на страницу видео
        $('.video-card').on('click', function(e) {
            if (!$(e.target).closest('button').length) {
                const videoId = $(this).data('video-id');
                window.location.href = `/video/${videoId}`;
            }
        });

        // Добавить в "Смотреть позже"
        $('.watch-later').on('click', function(e) {
            e.stopPropagation();
            const videoId = $(this).data('video-id');
            addToWatchLater(videoId);
        });

        // Добавить в плейлист
        $('.add-to-playlist').on('click', function(e) {
            e.stopPropagation();
            const videoId = $(this).data('video-id');
            openPlaylistModal(videoId);
        });
    }

    function addToWatchLater(videoId) {
        $.ajax({
            url: '/api/playlist/watch-later',
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ videoId: videoId }),
            success: function() {
                showNotification('Видео добавлено в "Смотреть позже"');
            }
        });
    }

    function openPlaylistModal(videoId) {
        // Здесь можно открыть модальное окно для выбора плейлиста
        $('#playlistModal').modal('show');
    }

    // Бесконечная прокрутка
    let isLoading = false;
    let currentPage = 0;

    $(window).on('scroll.infinite', function() {
        if ($(window).scrollTop() + $(window).height() >= $(document).height() - 500) {
            if (!isLoading) {
                loadMoreVideos();
            }
        }
    });

    function loadMoreVideos() {
        if (isLoading) return;
        isLoading = true;
        showLoading();

        $.ajax({
            url: '/api/videos',
            method: 'GET',
            data: { page: currentPage, size: 12 },
            success: function(data) {
                // data – объект Page (поля: content, last, totalElements и т.д.)
                if (data.content && data.content.length > 0) {
                    appendVideos(data.content);
                    currentPage++;
                }
                if (data.last) {
                    // Если это последняя страница, отключаем бесконечную прокрутку
                    $(window).off('scroll.infinite');
                }
            },
            error: function() {
                showError('Не удалось загрузить видео');
            },
            complete: function() {
                isLoading = false;
                hideLoading();
            }
        });
    }

    function appendVideos(videos) {
        const grid = $('#videoGrid');

        videos.forEach(function(video) {
            grid.append(createVideoCard(video));
        });

        bindVideoCardEvents();
    }

    // Вспомогательные функции форматирования
    function formatDuration(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        if (hours > 0) {
            return `${hours}:${padZero(minutes)}:${padZero(secs)}`;
        }
        return `${minutes}:${padZero(secs)}`;
    }

    function formatViews(views) {
        if (views >= 1000000) {
            return (views / 1000000).toFixed(1) + 'M';
        }
        if (views >= 1000) {
            return (views / 1000).toFixed(1) + 'K';
        }
        return views.toString();
    }

    function formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        }
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;

        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 60) {
            return `${minutes} минут назад`;
        }
        if (hours < 24) {
            return `${hours} часов назад`;
        }
        if (days < 7) {
            return `${days} дней назад`;
        }
        if (days < 30) {
            return `${Math.floor(days / 7)} недель назад`;
        }
        if (days < 365) {
            return `${Math.floor(days / 30)} месяцев назад`;
        }
        return `${Math.floor(days / 365)} лет назад`;
    }

    function padZero(num) {
        return num.toString().padStart(2, '0');
    }

    function showLoading() {
        $('.loading-spinner').show();
    }

    function hideLoading() {
        $('.loading-spinner').hide();
    }

    function showNotification(message) {
        // Создание и показ уведомления
        const notification = $(`
            <div class="notification">
                <i class="fas fa-check-circle"></i>
                <span>${message}</span>
            </div>
        `);

        $('body').append(notification);

        setTimeout(function() {
            notification.addClass('show');
        }, 10);

        setTimeout(function() {
            notification.removeClass('show');
            setTimeout(function() {
                notification.remove();
            }, 300);
        }, 3000);
    }

    function showError(message) {
        alert(message); // Временное решение
    }

    loadMoreVideos();
});