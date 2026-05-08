$(function() {
    var playlistId = window.location.pathname.split('/').pop();
    if (!playlistId || isNaN(playlistId)) return;

    var currentPage = 0;
    var isLoading = false;
    var totalVideos = 0;
    var videosPerPage = 20;

    function loadPlaylistInfo() {
        $.getJSON('/api/playlists/' + playlistId, function(playlist) {
            $('#playlistName').text(playlist.name);
            var count = playlist.videoIds ? playlist.videoIds.length : 0;
            $('#playlistCount').text(count + ' видео');
            totalVideos = count;
            if (count > 0) {
                loadVideosBatch(0);
            } else {
                $('#playlistVideos').html('<p>В этом плейлисте пока нет видео</p>');
            }
        });
    }

    function loadVideosBatch(page) {
        if (isLoading) return;
        isLoading = true;

        var start = page * videosPerPage;
        $.getJSON('/api/playlists/' + playlistId, function(playlist) {
            var ids = playlist.videoIds;
            if (!ids || ids.length === 0) {
                isLoading = false;
                return;
            }
            var batchIds = ids.slice(start, start + videosPerPage);
            if (batchIds.length === 0) {
                $('#loadMoreVideos').hide();
                isLoading = false;
                return;
            }

            $.ajax({
                url: '/api/videos/batch',
                method: 'POST',
                contentType: 'application/json',
                data: JSON.stringify(batchIds),
                success: function(videos) {
                    videos.forEach(function(video) {
                        $('#playlistVideos').append(
                            '<div class="playlist-video-item" onclick="window.location.href=\'/video/' + video.id + '\'">' +
                            '<img src="' + (video.thumbnailUrl || 'https://via.placeholder.com/160x90/1a1a2e/ffffff?text=Video') + '" alt="' + video.title + '">' +
                            '<div class="playlist-video-info">' +
                            '<div class="video-title">' + video.title + '</div>' +
                            '<div class="video-meta">' + video.views.toLocaleString() + ' просмотров</div>' +
                            '</div>' +
                            '<button class="remove-video-btn" title="Удалить из плейлиста" onclick="event.stopPropagation(); removeVideo(' + video.id + ')"><i class="fas fa-trash"></i></button>' +
                            '</div>'
                        );
                    });

                    currentPage++;
                    if (start + videos.length < ids.length) {
                        $('#loadMoreVideos').show();
                    } else {
                        $('#loadMoreVideos').hide();
                    }
                    isLoading = false;
                }
            });
        });
    }

    window.removeVideo = function(videoId) {
        if (!confirm('Удалить видео из этого плейлиста?')) return;
        $.ajax({
            url: '/api/playlists/' + playlistId + '/videos/' + videoId,
            method: 'DELETE',
            success: function() {
                // Просто перезагружаем страницу, чтобы обновить список
                location.reload();
            },
            error: function() {
                alert('Ошибка при удалении видео');
            }
        });
    };

    $('#loadMoreVideos').on('click', function() {
        loadVideosBatch(currentPage);
    });

    loadPlaylistInfo();
});