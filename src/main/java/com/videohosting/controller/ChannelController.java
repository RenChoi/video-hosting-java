package com.videohosting.controller;

import com.videohosting.dto.ChannelDTO;
import com.videohosting.dto.VideoDTO;
import com.videohosting.service.ChannelService;
import com.videohosting.service.VideoService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/channel")
@RequiredArgsConstructor
public class ChannelController {

    private final ChannelService channelService;
    private final VideoService videoService;

    @GetMapping("/{channelId}")  // после /api/channel
    public ResponseEntity<ChannelDTO> getChannel(@PathVariable Long channelId) {
        return ResponseEntity.ok(channelService.getChannelById(channelId));
    }

    @GetMapping("/me")
    public ChannelDTO getMyChannel(Authentication auth) {
        return channelService.getChannelByUsername(auth.getName());
    }

    @GetMapping("/videos")
    public Page<VideoDTO> getMyVideos(
            Authentication auth,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return videoService.getVideosByChannelUsername(auth.getName(), PageRequest.of(page, size, Sort.by("createdAt").descending()));
    }

    @PutMapping("/me")
    public ResponseEntity<ChannelDTO> updateMyChannel(
            Authentication auth,
            @RequestParam String name,
            @RequestParam String description,
            @RequestParam(required = false) MultipartFile avatar
    ) {
        return ResponseEntity.ok(channelService.updateChannel(auth.getName(), name, description, avatar));
    }

    @GetMapping("/{channelId}/videos")
    public ResponseEntity<Page<VideoDTO>> getChannelVideos(
            @PathVariable Long channelId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(videoService.getVideosByChannelId(channelId,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"))));
    }
}