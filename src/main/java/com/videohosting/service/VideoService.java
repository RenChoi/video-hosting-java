package com.videohosting.service;

import com.videohosting.dto.VideoDTO;
import com.videohosting.model.*;
import com.videohosting.repository.*;
import com.videohosting.util.VideoUtils;
import jakarta.persistence.EntityManager;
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
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VideoService {

    private final VideoRepository videoRepository;
    private final UserRepository userRepository;
    private final ChannelRepository channelRepository;
    private final CommentService commentService;
    private final CommentRepository commentRepository;
    private final VideoReactionRepository reactionRepository;
    private final EntityManager entityManager;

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
                            video.getDislikesCount(),
                            0,
                            channel.getOwner().getUsername(),
                            null
                    );
                });
    }

    public List<VideoDTO> getVideosByIds(List<Long> ids) {
        List<Video> videos = videoRepository.findAllById(ids);
        return videos.stream().map(video -> {
            Channel channel = video.getChannel();
            return new VideoDTO(
                    video.getId(), video.getTitle(), video.getDescription(),
                    video.getVideoUrl(), video.getThumbnailUrl(), video.getDuration(),
                    video.getViewsCount(),
                    channel.getName(), channel.getAvatarUrl(), channel.getId(),
                    channel.getSubscribersCount(), video.getCreatedAt(),
                    video.getLikesCount(), video.getDislikesCount(), 0, channel.getOwner().getUsername(), null
            );
        }).collect(Collectors.toList());
    }

    public Page<VideoDTO> getVideosByChannelUsername(String username, Pageable pageable) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Channel channel = channelRepository.findByOwner(user)
                .orElseThrow(() -> new RuntimeException("Channel not found"));
        return videoRepository.findByChannel(channel, pageable)
                .map(video -> {
                    Channel ch = video.getChannel();
                    return new VideoDTO(
                            video.getId(), video.getTitle(), video.getDescription(),
                            video.getVideoUrl(), video.getThumbnailUrl(), video.getDuration(),
                            video.getViewsCount(),
                            ch.getName(), ch.getAvatarUrl(), ch.getId(),
                            ch.getSubscribersCount(), video.getCreatedAt(),
                            video.getLikesCount(), video.getDislikesCount(), 0, // commentsCount – можно позже добавить
                            ch.getOwner().getUsername(), null
                    );
                });
    }

    public Page<VideoDTO> getVideosByChannelId(Long channelId, Pageable pageable) {
        return videoRepository.findByChannelId(channelId, pageable)
                .map(video -> {
                    Channel channel = video.getChannel();
                    return new VideoDTO(
                            video.getId(), video.getTitle(), video.getDescription(),
                            video.getVideoUrl(), video.getThumbnailUrl(), video.getDuration(),
                            video.getViewsCount(),
                            channel.getName(), channel.getAvatarUrl(), channel.getId(),
                            channel.getSubscribersCount(), video.getCreatedAt(),
                            video.getLikesCount(), video.getDislikesCount(), 0, // commentsCount пока захардкожено
                            channel.getOwner().getUsername(), null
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
                video.getLikesCount(), video.getDislikesCount(),
                commentService.countByVideoId(video.getId()),
                channel.getOwner().getUsername(), null
        );
    }

    public Page<VideoDTO> getLikedVideos(String username, Pageable pageable) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Page<VideoReaction> reactions = reactionRepository.findByUserAndType(user, ReactionType.LIKE, pageable);
        return reactions.map(reaction -> {
            Video video = reaction.getVideo();
            Channel channel = video.getChannel();
            return new VideoDTO(
                    video.getId(), video.getTitle(), video.getDescription(),
                    video.getVideoUrl(), video.getThumbnailUrl(), video.getDuration(),
                    video.getViewsCount(),
                    channel.getName(), channel.getAvatarUrl(), channel.getId(),
                    channel.getSubscribersCount(), video.getCreatedAt(),
                    video.getLikesCount(), video.getDislikesCount(),
                    0, // commentsCount
                    channel.getOwner().getUsername(),
                    null // userReaction – будет подставляться на странице видео, здесь не нужно
            );
        });
    }

    public Page<VideoDTO> searchVideos(String query, Pageable pageable) {
        return videoRepository.findByTitleContainingIgnoreCase(query, pageable)
                .map(video -> {
                    Channel channel = video.getChannel();
                    return new VideoDTO(
                            video.getId(), video.getTitle(), video.getDescription(),
                            video.getVideoUrl(), video.getThumbnailUrl(), video.getDuration(),
                            video.getViewsCount(),
                            channel.getName(), channel.getAvatarUrl(), channel.getId(),
                            channel.getSubscribersCount(), video.getCreatedAt(),
                            video.getLikesCount(), video.getDislikesCount(),
                            0, // commentsCount
                            channel.getOwner().getUsername(),
                            null // userReaction – будет подставляться на странице видео, здесь не нужно
                    );
                });
    }

    public List<String> searchSuggestions(String query) {
        return videoRepository.findTop5ByTitleContainingIgnoreCase(query)
                .stream()
                .map(Video::getTitle)
                .collect(Collectors.toList());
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

        int duration = VideoUtils.getDuration(videoPath);; // заглушка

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

    @Transactional
    public VideoDTO updateVideo(Long videoId, String title, String description, MultipartFile thumbnailFile) throws IOException {
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new RuntimeException("Видео не найдено"));

        if (title != null && !title.isBlank()) {
            video.setTitle(title);
        }
        if (description != null) {
            video.setDescription(description);
        }

        // Обновляем обложку, если загружена
        if (thumbnailFile != null && !thumbnailFile.isEmpty()) {
            String thumbDir = "uploads/thumbnails";
            Files.createDirectories(Paths.get(thumbDir));
            String thumbFilename = UUID.randomUUID() + "_" + thumbnailFile.getOriginalFilename();
            Path thumbPath = Paths.get(thumbDir, thumbFilename);
            Files.copy(thumbnailFile.getInputStream(), thumbPath, StandardCopyOption.REPLACE_EXISTING);
            video.setThumbnailUrl("/uploads/thumbnails/" + thumbFilename);
        }

        video = videoRepository.save(video);
        Channel channel = video.getChannel();
        return new VideoDTO(
                video.getId(), video.getTitle(), video.getDescription(),
                video.getVideoUrl(), video.getThumbnailUrl(), video.getDuration(),
                video.getViewsCount(),
                channel.getName(), channel.getAvatarUrl(), channel.getId(),
                channel.getSubscribersCount(), video.getCreatedAt(),
                video.getLikesCount(), video.getDislikesCount(), 0, // комментарии пока 0 или пересчитать
                channel.getOwner().getUsername(), null
        );
    }

    @Transactional
    public void updateMissingDurations() {
        List<Video> videos = videoRepository.findAll();
        for (Video video : videos) {
            if (video.getDuration() <= 0) {
                // videoUrl хранится как "/uploads/videos/имя_файла"
                Path videoPath = Path.of(video.getVideoUrl().substring(1)); // убираем первый слеш
                if (Files.exists(videoPath)) {
                    int duration = VideoUtils.getDuration(videoPath);
                    video.setDuration(duration);
                    videoRepository.save(video);
                }
            }
        }
    }

    @Transactional
    public void deleteVideo(Long videoId) {
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new RuntimeException("Видео не найдено"));

        // Удаляем комментарии этого видео
        commentRepository.deleteByVideoId(videoId);

        // Удаляем связи с плейлистами
        entityManager.createNativeQuery("DELETE FROM playlist_videos WHERE video_id = ?1")
                .setParameter(1, videoId)
                .executeUpdate();

        // Сначала удаляем запись из базы
        videoRepository.delete(video);

        // Удаляем файлы с диска
        try {
            Files.deleteIfExists(Paths.get(video.getVideoUrl().substring(1))); // убираем ведущий /
            if (video.getThumbnailUrl() != null) {
                Files.deleteIfExists(Paths.get(video.getThumbnailUrl().substring(1)));
            }
        } catch (IOException e) {
            e.printStackTrace();
        }

    }

    // Другие методы добавятся позже
}