package com.videohosting.service;

import com.videohosting.dto.VideoDTO;
import com.videohosting.model.Video;
import com.videohosting.model.User;
import com.videohosting.model.Channel;
import com.videohosting.repository.ChannelRepository;
import com.videohosting.repository.UserRepository;
import com.videohosting.repository.VideoRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class VideoService {

    private final VideoRepository videoRepository;
    private final UserRepository userRepository;
    private final ChannelRepository channelRepository;
    private final CommentService commentService;

    public Page<VideoDTO> getVideos(Pageable pageable) {
        return videoRepository.findAll(pageable)
                .map(video -> {
                    Channel channel = video.getChannel();
                    return new VideoDTO(
                            video.getId(),
                            video.getTitle(),
                            video.getDescription(),          // добавили
                            video.getVideoUrl(),             // добавили
                            video.getThumbnailUrl(),
                            video.getDuration(),
                            video.getViewsCount(),
                            channel.getName(),
                            channel.getAvatarUrl(),
                            channel.getId(),                 // добавили
                            channel.getSubscribersCount(),   // добавили
                            video.getCreatedAt(),
                            video.getLikesCount(),
                            commentService.countByVideoId(video.getId())
                    );
                });
    }

    public VideoDTO getVideoById(Long id) {
        Video video = videoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Видео не найдено"));

        // Увеличиваем счётчик просмотров
        video.setViewsCount(video.getViewsCount() + 1);
        videoRepository.save(video);

        Channel channel = video.getChannel();
        return new VideoDTO(
                video.getId(),
                video.getTitle(),
                video.getDescription(),
                video.getVideoUrl(),
                video.getThumbnailUrl(),
                video.getDuration(),
                video.getViewsCount(),
                channel.getName(),
                channel.getAvatarUrl(),
                channel.getId(),
                channel.getSubscribersCount(),
                video.getCreatedAt(),
                video.getLikesCount(),
                commentService.countByVideoId(video.getId())
        );
    }

    public void toggleLike(Long videoId) {
        // пока ничего
    }

    @Transactional
    public Video uploadVideo(String username, MultipartFile videoFile, String title,
                             String description, String category, String tags,
                             MultipartFile thumbnailFile) throws IOException {
        // Найти пользователя и его канал
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Channel channel = channelRepository.findByOwner(user)
                .orElseThrow(() -> new RuntimeException("Channel not found"));

        // Сохраняем видео-файл на диск
        String videoDir = "uploads/videos";
        Files.createDirectories(Paths.get(videoDir));
        String videoFilename = UUID.randomUUID() + "_" + videoFile.getOriginalFilename();
        Path videoPath = Paths.get(videoDir, videoFilename);
        Files.copy(videoFile.getInputStream(), videoPath, StandardCopyOption.REPLACE_EXISTING);

        // Сохраняем обложку, если есть
        String thumbnailUrl = null;
        if (thumbnailFile != null && !thumbnailFile.isEmpty()) {
            String thumbDir = "uploads/thumbnails";
            Files.createDirectories(Paths.get(thumbDir));
            String thumbFilename = UUID.randomUUID() + "_" + thumbnailFile.getOriginalFilename();
            Path thumbPath = Paths.get(thumbDir, thumbFilename);
            Files.copy(thumbnailFile.getInputStream(), thumbPath, StandardCopyOption.REPLACE_EXISTING);
            thumbnailUrl = "/uploads/thumbnails/" + thumbFilename;
        }

        // Извлекаем длительность (в реальном проекте использовали бы медиа-инструменты)
        int duration = 0; // заглушка

        Video video = Video.builder()
                .title(title)
                .description(description)
                .videoUrl("/uploads/videos/" + videoFilename)
                .thumbnailUrl(thumbnailUrl)
                .duration(duration)
                .category(category)
                .tags(tags)
                .channel(channel)
                .build();

        return videoRepository.save(video);
    }

    // Другие методы добавятся позже
}