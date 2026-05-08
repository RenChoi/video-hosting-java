package com.videohosting.controller;

import com.videohosting.dto.ChannelDTO;
import com.videohosting.model.Channel;
import com.videohosting.repository.ChannelRepository;
import com.videohosting.service.SubscriptionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/subscriptions")
@RequiredArgsConstructor
public class SubscriptionController {

    private final SubscriptionService subscriptionService;
    private final ChannelRepository channelRepository;

    // Переключить подписку (подписаться/отписаться)
    @PostMapping("/{channelId}/toggle")
    public ResponseEntity<?> toggleSubscription(@PathVariable Long channelId, Authentication auth) {
        try {
            boolean subscribed = subscriptionService.toggleSubscription(auth.getName(), channelId);
            Channel channel = channelRepository.findById(channelId).orElseThrow();
            return ResponseEntity.ok(Map.of(
                    "subscribed", subscribed,
                    "subscribersCount", channel.getSubscribersCount()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Проверить статус подписки (для текущего пользователя)
    @GetMapping("/{channelId}/status")
    public ResponseEntity<?> subscriptionStatus(@PathVariable Long channelId, Authentication auth) {
        boolean subscribed = subscriptionService.isSubscribed(auth.getName(), channelId);
        return ResponseEntity.ok(Map.of("subscribed", subscribed));
    }

    @GetMapping("/channels")
    public ResponseEntity<List<ChannelDTO>> getSubscribedChannels(Authentication auth) {
        return ResponseEntity.ok(subscriptionService.getSubscribedChannels(auth.getName()));
    }
}