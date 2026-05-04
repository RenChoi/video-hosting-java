package com.videohosting.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class CommentDTO {
    private Long id;
    private String text;
    private String authorName;
    private String authorAvatar;
    private int rating;
    private int likesCount;
    private LocalDateTime createdAt;
}