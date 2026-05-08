package com.videohosting.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class ChannelDTO {
    private Long id;
    private String name;
    private String description;
    private String avatarUrl;
    private int subscribersCount;
    private long totalViews;
    private LocalDateTime createdAt;
}