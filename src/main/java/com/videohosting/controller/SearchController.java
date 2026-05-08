package com.videohosting.controller;

import com.videohosting.dto.VideoDTO;
import com.videohosting.service.VideoService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class SearchController {

    private final VideoService videoService;

    @GetMapping("/suggestions")
    public ResponseEntity<List<String>> suggestions(@RequestParam String query) {
        return ResponseEntity.ok(videoService.searchSuggestions(query));
    }

    @GetMapping
    public ResponseEntity<Page<VideoDTO>> search(
            @RequestParam String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(videoService.searchVideos(q, PageRequest.of(page, size)));
    }
}