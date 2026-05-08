package com.videohosting.controller;

import com.videohosting.model.Channel;
import com.videohosting.model.User;
import com.videohosting.repository.ChannelRepository;
import com.videohosting.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;
    private final ChannelRepository channelRepository;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String email = request.get("email");
        String password = request.get("password");

        if (username == null || email == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Все поля обязательны"));
        }

        try {
            userService.register(username, email, password);
            return ResponseEntity.ok().body(Map.of("message", "Регистрация успешна"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> currentUser(Authentication auth) {
        User user = userService.findByUsername(auth.getName()).orElse(null);
        if (user == null) return ResponseEntity.status(401).build();

        String avatarUrl = user.getAvatarUrl();
        if (avatarUrl == null) {
            // пытаемся получить аватар из канала
            Channel channel = channelRepository.findByOwner(user).orElse(null);
            if (channel != null) {
                avatarUrl = channel.getAvatarUrl();
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("username", user.getUsername());
        result.put("avatarUrl", avatarUrl);
        return ResponseEntity.ok(result);
    }
}