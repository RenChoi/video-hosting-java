package com.videohosting.service;

import com.videohosting.dto.CommentDTO;
import com.videohosting.model.Channel;
import com.videohosting.model.Comment;
import com.videohosting.model.User;
import com.videohosting.model.Video;
import com.videohosting.repository.CommentRepository;
import com.videohosting.repository.UserRepository;
import com.videohosting.repository.VideoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;
    private final UserRepository userRepository;
    private final VideoRepository videoRepository;

    public Page<CommentDTO> getComments(Long videoId, Pageable pageable) {
        return commentRepository.findByVideoIdAndParentIsNullOrderByCreatedAtDesc(videoId, pageable)
                .map(comment -> new CommentDTO(
                        comment.getId(),
                        comment.getText(),
                        comment.getAuthor().getUsername(),
                        getAvatarUrl(comment.getAuthor()),
                        comment.getRating(),
                        comment.getLikesCount(),
                        comment.getCreatedAt()
                ));
    }

    @Transactional
    public CommentDTO addComment(Long videoId, String username, String text, Integer rating) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new RuntimeException("Video not found"));

        Comment comment = Comment.builder()
                .text(text)
                .author(user)
                .video(video)
                .rating(rating != null ? rating : 5)
                .build();

        comment = commentRepository.save(comment);
        return new CommentDTO(
                comment.getId(),
                comment.getText(),
                comment.getAuthor().getUsername(),
                getAvatarUrl(comment.getAuthor()),   // ← вместо comment.getAuthor().getAvatarUrl()
                comment.getRating(),
                comment.getLikesCount(),
                comment.getCreatedAt()
        );
    }

    @Transactional
    public void likeComment(Long commentId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));
        comment.setLikesCount(comment.getLikesCount() + 1);
    }

    public long countByVideoId(Long videoId) {
        return commentRepository.countByVideoId(videoId);
    }

    private String getAvatarUrl(User author) {
        if (author.getAvatarUrl() != null) {
            return author.getAvatarUrl();
        }
        // Загружаем канал автора (ленивая загрузка)
        Channel channel = author.getChannel();
        if (channel != null) {
            return channel.getAvatarUrl();
        }
        return null; // fallback к заглушке на фронте
    }
}