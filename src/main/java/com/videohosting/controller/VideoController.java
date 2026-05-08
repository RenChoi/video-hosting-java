package com.videohosting.controller;

import com.videohosting.dto.VideoDTO;
import com.videohosting.service.VideoReactionService;
import com.videohosting.service.VideoService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/videos")
@RequiredArgsConstructor
public class VideoController {

    private final VideoService videoService;
    private final VideoReactionService reactionService;

    @GetMapping
    public Page<VideoDTO> getVideos(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return videoService.getVideos(PageRequest.of(page, size, Sort.by("createdAt").descending()));
    }

    @PostMapping("/batch")
    public List<VideoDTO> getVideosByIds(@RequestBody List<Long> ids) {
        return videoService.getVideosByIds(ids);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getVideo(@PathVariable Long id, Authentication auth) {
        VideoDTO video = videoService.getVideoById(id);
        if (video != null && auth != null) {
            String reaction = reactionService.getUserReaction(id, auth.getName());
            video.setUserReaction(reaction);
        }
        return ResponseEntity.ok(video);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateVideo(
            @PathVariable Long id,
            @RequestParam(value = "title", required = false) String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "thumbnail", required = false) MultipartFile thumbnail,
            Authentication auth
    ) {
        try {
            VideoDTO videoDto = videoService.getVideoById(id);
            if (!videoDto.getOwnerUsername().equals(auth.getName())) {
                return ResponseEntity.status(403).body(Map.of("error", "Нет прав на редактирование"));
            }
            VideoDTO updated = videoService.updateVideo(id, title, description, thumbnail);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(Map.of("error", e.getMessage()));
        } catch (IOException e) {
            return ResponseEntity.status(500).body(Map.of("error", "Ошибка сохранения обложки"));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteVideo(@PathVariable Long id, Authentication auth) {
        try {
            VideoDTO videoDto = videoService.getVideoById(id);
            if (!videoDto.getOwnerUsername().equals(auth.getName())) {
                return ResponseEntity.status(403).body(Map.of("error", "Нет прав на удаление"));
            }
            videoService.deleteVideo(id);
            return ResponseEntity.ok().body(Map.of("success", true));
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/liked")
    public ResponseEntity<Page<VideoDTO>> getLikedVideos(
            Authentication auth,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(videoService.getLikedVideos(auth.getName(), PageRequest.of(page, size)));
    }
}