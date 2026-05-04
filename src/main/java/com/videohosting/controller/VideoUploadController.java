package com.videohosting.controller;

import com.videohosting.model.Video;
import com.videohosting.model.Channel;
import com.videohosting.service.VideoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/videos")
@RequiredArgsConstructor
public class VideoUploadController {

    private final VideoService videoService;

    @PostMapping("/upload")
    public ResponseEntity<?> uploadVideo(
            @RequestParam("video") MultipartFile videoFile,
            @RequestParam(value = "title", required = false) String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "tags", required = false) String tags,
            @RequestParam(value = "thumbnail", required = false) MultipartFile thumbnail,
            Principal principal
    ) {
        try {
            Video video = videoService.uploadVideo(
                    principal.getName(), // имя пользователя
                    videoFile,
                    title,
                    description,
                    category,
                    tags,
                    thumbnail
            );
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "videoId", video.getId()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}