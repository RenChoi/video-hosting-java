package com.videohosting.controller;

import com.videohosting.dto.CommentDTO;
import com.videohosting.service.CommentService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @GetMapping("/videos/{videoId}/comments")
    public Page<CommentDTO> getComments(
            @PathVariable Long videoId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return commentService.getComments(videoId, PageRequest.of(page, size, Sort.by("createdAt").descending()));
    }

    @PostMapping("/comments")
    public ResponseEntity<?> addComment(
            @RequestBody Map<String, Object> body,
            Authentication auth
    ) {
        String text = (String) body.get("text");
        Long videoId = Long.valueOf(body.get("videoId").toString());
        Integer rating = body.containsKey("rating") ? (Integer) body.get("rating") : 5;
        String username = auth.getName();

        try {
            CommentDTO comment = commentService.addComment(videoId, username, text, rating);
            return ResponseEntity.ok(comment);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/comments/{id}/like")
    public ResponseEntity<?> likeComment(@PathVariable Long id) {
        commentService.likeComment(id);
        return ResponseEntity.ok().build();
    }
}