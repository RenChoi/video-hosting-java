package com.videohosting.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class VideoDTO {
    private Long id;
    private String title;
    private String description;
    private String videoUrl;
    private String thumbnailUrl;
    private int duration;
    private long views;
    private String channelName;
    private String channelAvatarUrl;
    private Long channelId;
    private int subscribersCount;
    private LocalDateTime createdAt;
    private int likes;
    private int dislikes;
    private long commentsCount;
    private String ownerUsername;
    private String userReaction;
    public VideoDTO withUserReaction(String userReaction) {
        this.userReaction = userReaction;
        return this;
    }
}