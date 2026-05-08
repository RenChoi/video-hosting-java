package com.videohosting.service;

import com.videohosting.model.*;
import com.videohosting.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class VideoReactionService {

    private final VideoReactionRepository reactionRepository;
    private final UserRepository userRepository;
    private final VideoRepository videoRepository;

    @Transactional
    public Map<String, Object> toggleReaction(Long videoId, String username, ReactionType type) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new RuntimeException("Video not found"));

        Optional<VideoReaction> existing = reactionRepository.findByUserAndVideo(user, video);

        if (existing.isPresent()) {
            VideoReaction reaction = existing.get();
            if (reaction.getType() == type) {
                // повторный клик – убираем реакцию
                reactionRepository.delete(reaction);
                if (type == ReactionType.LIKE) {
                    video.setLikesCount(video.getLikesCount() - 1);
                } else {
                    video.setDislikesCount(video.getDislikesCount() - 1);
                }
                videoRepository.save(video);
                Map<String, Object> result = new HashMap<>();
                result.put("likes", video.getLikesCount());
                result.put("dislikes", video.getDislikesCount());
                result.put("userReaction", null);   // реакция удалена – null
                return result;
            } else {
                // меняем тип реакции
                if (reaction.getType() == ReactionType.LIKE) {
                    video.setLikesCount(video.getLikesCount() - 1);
                } else {
                    video.setDislikesCount(video.getDislikesCount() - 1);
                }
                reaction.setType(type);
                if (type == ReactionType.LIKE) {
                    video.setLikesCount(video.getLikesCount() + 1);
                } else {
                    video.setDislikesCount(video.getDislikesCount() + 1);
                }
                reactionRepository.save(reaction);
                videoRepository.save(video);
                Map<String, Object> result = new HashMap<>();
                result.put("likes", video.getLikesCount());
                result.put("dislikes", video.getDislikesCount());
                result.put("userReaction", type.name());   // новый тип – LIKE или DISLIKE
                return result;
            }
        } else {
            // новая реакция
            VideoReaction newReaction = VideoReaction.builder()
                    .user(user)
                    .video(video)
                    .type(type)
                    .build();
            reactionRepository.save(newReaction);
            if (type == ReactionType.LIKE) {
                video.setLikesCount(video.getLikesCount() + 1);
            } else {
                video.setDislikesCount(video.getDislikesCount() + 1);
            }
            videoRepository.save(video);
            Map<String, Object> result = new HashMap<>();
            result.put("likes", video.getLikesCount());
            result.put("dislikes", video.getDislikesCount());
            result.put("userReaction", type.name());   // новый тип – LIKE или DISLIKE
            return result;
        }
    }

    @Transactional(readOnly = true)
    public String getUserReaction(Long videoId, String username) {
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) return null;
        Video video = videoRepository.findById(videoId).orElse(null);
        if (video == null) return null;
        Optional<VideoReaction> reaction = reactionRepository.findByUserAndVideo(user, video);
        return reaction.map(r -> r.getType().name()).orElse(null);
    }
}