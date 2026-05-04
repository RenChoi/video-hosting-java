package com.videohosting.controller;

import com.videohosting.dto.VideoDTO;
import com.videohosting.service.VideoService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/videos")
@RequiredArgsConstructor
public class VideoController {

    private final VideoService videoService;

    @GetMapping
    public Page<VideoDTO> getVideos(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return videoService.getVideos(PageRequest.of(page, size, Sort.by("createdAt").descending()));
    }

    @GetMapping("/{id}")
    public VideoDTO getVideo(@PathVariable Long id) {
        return videoService.getVideoById(id);
    }

    // Заглушка для лайка
    @PostMapping("/{id}/like")
    public ResponseEntity<?> likeVideo(@PathVariable Long id) {
        videoService.toggleLike(id);
        return ResponseEntity.ok().build();
    }

}