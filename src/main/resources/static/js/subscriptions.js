$(function() {
    $.getJSON('/api/subscriptions/channels', function(channels) {
        var list = $('#channelsList');
        if (!channels.length) {
            list.html('<p>Вы не подписаны ни на один канал.</p>');
            return;
        }
        channels.forEach(function(ch) {
            list.append(
                '<div class="channel-card" onclick="window.location.href=\'/channel?id=' + ch.id + '\'">' +
                '<img src="' + (ch.avatarUrl || '/static/images/default-avatar.png') + '" alt="' + ch.name + '">' +
                '<div>' +
                '<div class="name">' + ch.name + '</div>' +
                '<div class="subs">' + ch.subscribersCount.toLocaleString() + ' подписчиков</div>' +
                '</div>' +
                '</div>'
            );
        });
    });
});