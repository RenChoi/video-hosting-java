package com.videohosting.controller;

import com.videohosting.model.ReactionType;
import com.videohosting.service.VideoReactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/videos/{id}")
@RequiredArgsConstructor
public class VideoReactionController {

    private final VideoReactionService reactionService;

    @PostMapping("/like")
    public ResponseEntity<?> like(@PathVariable Long id, Authentication auth) {
        try {
            Map<String, Object> result = reactionService.toggleReaction(id, auth.getName(), ReactionType.LIKE);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            e.printStackTrace();   // напечатает в консоль сервера
            // Безопасное создание ответа, даже если e.getMessage() == null
            String msg = e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
            return ResponseEntity.internalServerError().body(Map.of("error", msg));
        }
    }

    @PostMapping("/dislike")
    public ResponseEntity<?> dislike(@PathVariable Long id, Authentication auth) {
        try {
            Map<String, Object> result = reactionService.toggleReaction(id, auth.getName(), ReactionType.DISLIKE);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            e.printStackTrace();
            String msg = e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
            return ResponseEntity.internalServerError().body(Map.of("error", msg));
        }
    }
}