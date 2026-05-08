package com.videohosting.repository;

import com.videohosting.model.ReactionType;
import com.videohosting.model.VideoReaction;
import com.videohosting.model.User;
import com.videohosting.model.Video;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface VideoReactionRepository extends JpaRepository<VideoReaction, Long> {
    Optional<VideoReaction> findByUserAndVideo(User user, Video video);
    boolean existsByUserAndVideo(User user, Video video);
    long countByVideoAndType(Video video, ReactionType type);
    Page<VideoReaction> findByUserAndType(User user, ReactionType type, Pageable pageable);
}