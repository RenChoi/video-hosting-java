package com.videohosting.config;

import com.videohosting.model.Channel;
import com.videohosting.model.User;
import com.videohosting.model.Video;
import com.videohosting.repository.ChannelRepository;
import com.videohosting.repository.UserRepository;
import com.videohosting.repository.VideoRepository;
import com.videohosting.service.VideoService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private final UserRepository userRepository;
    private final ChannelRepository channelRepository;
    private final VideoRepository videoRepository;
    private final PasswordEncoder passwordEncoder;
    private final VideoService videoService;

    @Bean
    CommandLineRunner init() {
        return args -> {
            if (videoRepository.count() == 0) {
                // ищем первого попавшегося пользователя и его канал, или создаём, если нет
                User user = userRepository.findAll().stream().findFirst()
                        .orElseGet(() -> {
                            User newUser = User.builder()
                                    .username("default_user")
                                    .email("default@example.com")
                                    .password(passwordEncoder.encode("default123"))
                                    .avatarUrl("/static/images/default-avatar.png")
                                    .build();
                            return userRepository.save(newUser);
                        });

                Channel channel = channelRepository.findByOwner(user).orElseGet(() -> {
                    Channel newChannel = Channel.builder()
                            .name("Default Channel")
                            .avatarUrl("/static/images/default-avatar.png")
                            .owner(user)
                            .build();
                    return channelRepository.save(newChannel);
                });

                for (int i = 1; i <= 15; i++) {
                    Video video = Video.builder()
                            .title("Тестовое видео " + i)
                            .description("Описание видео " + i)
                            .videoUrl("https://example.com/video" + i + ".mp4")
                            .thumbnailUrl("/static/images/video-placeholder.png")
                            .duration(120 + i * 30)
                            .channel(channel)
                            .build();
                    videoRepository.save(video);
                }
            }
        };
    }

    @Bean
    CommandLineRunner fixDurations() {
        return args -> {
            videoService.updateMissingDurations();
        };
    }
}