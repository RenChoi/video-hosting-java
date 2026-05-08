$(function() {
    var urlParams = new URLSearchParams(window.location.search);
    var query = urlParams.get('q') || '';
    $('#searchTitle').text('Результаты поиска: «' + query + '»');
    document.title = 'Поиск: ' + query + ' - VideoHost';

    var currentPage = 0;
    var isLoading = false;

    function loadResults(page) {
        if (isLoading) return;
        isLoading = true;
        $('#loadingSpinner').show();

        $.getJSON('/api/search?q=' + encodeURIComponent(query) + '&page=' + page + '&size=12')
            .done(function(data) {
                var grid = $('#searchResults');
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
                    $('#loadMoreResults').hide();
                } else {
                    $('#loadMoreResults').show();
                }
                isLoading = false;
                $('#loadingSpinner').hide();
            })
            .fail(function() {
                $('#searchResults').html('<p>Ничего не найдено</p>');
                isLoading = false;
                $('#loadingSpinner').hide();
            });
    }

    $('#loadMoreResults').on('click', function() {
        currentPage++;
        loadResults(currentPage);
    });

    loadResults(0);

    function formatDuration(seconds) {
        var hrs = Math.floor(seconds / 3600);
        var mins = Math.floor((seconds % 3600) / 60);
        var secs = seconds % 60;
        if (hrs > 0) return hrs + ':' + pad(mins) + ':' + pad(secs);
        return mins + ':' + pad(secs);
    }
    function pad(num) { return (num < 10 ? '0' : '') + num; }
});