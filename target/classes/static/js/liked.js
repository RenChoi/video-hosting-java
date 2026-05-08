$(function() {
    var currentPage = 0;
    var isLoading = false;

    function loadVideos(page) {
        if (isLoading) return;
        isLoading = true;
        $('.loading-spinner').show();

        $.getJSON('/api/videos/liked?page=' + page + '&size=12', function(data) {
            var grid = $('#likedVideos');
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
                    '<span>' + video.channelName + '</span>' +
                    '<span>' + video.views.toLocaleString() + ' просмотров</span>' +
                    '</div>' +
                    '</div>' +
                    '</div>' +
                    '</div>'
                );
            });
            if (data.last) {
                $('#loadMoreVideos').hide();
            } else {
                $('#loadMoreVideos').show();
            }
            isLoading = false;
            $('.loading-spinner').hide();
        });
    }

    $('#loadMoreVideos').on('click', function() {
        currentPage++;
        loadVideos(currentPage);
    });

    loadVideos(0);

    function formatDuration(seconds) {
        var hrs = Math.floor(seconds / 3600);
        var mins = Math.floor((seconds % 3600) / 60);
        var secs = seconds % 60;
        if (hrs > 0) return hrs + ':' + pad(mins) + ':' + pad(secs);
        return mins + ':' + pad(secs);
    }
    function pad(num) { return (num < 10 ? '0' : '') + num; }
});