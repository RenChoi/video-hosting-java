package com.videohosting.service;

import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class MockDataService {

    // ВРЕМЕННАЯ ЗАГЛУШКА - ПОТОМ ЗАМЕНИТЕ НА РЕАЛЬНЫЙ СЕРВИС
    public Map<String, Object> getMockChannel() {
        Map<String, Object> channel = new HashMap<>();
        channel.put("id", 1L);
        channel.put("name", "Тестовый канал");
        channel.put("description", "Это тестовый канал для разработки");
        channel.put("avatarUrl", null);
        channel.put("subscribersCount", 0);
        channel.put("createdAt", new Date());
        channel.put("totalViews", 0L);
        return channel;
    }

    public List<Map<String, Object>> getMockVideos() {
        List<Map<String, Object>> videos = new ArrayList<>();

        for (int i = 1; i <= 5; i++) {
            Map<String, Object> video = new HashMap<>();
            video.put("id", i);
            video.put("title", "Тестовое видео " + i);
            video.put("thumbnail", "https://via.placeholder.com/320x180/1a1a2e/ffffff?text=Video+" + i);
            video.put("duration", 120 + i * 30);
            video.put("views", 1000 * i);
            video.put("channelName", "Тестовый канал");
            video.put("channelAvatar", "https://via.placeholder.com/36/16213e/ffffff?text=C");
            video.put("uploadDate", new Date());
            video.put("likes", 100 * i);
            videos.add(video);
        }

        return videos;
    }
}