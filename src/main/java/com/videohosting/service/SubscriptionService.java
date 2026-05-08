package com.videohosting.service;

import com.videohosting.dto.ChannelDTO;
import com.videohosting.model.*;
import com.videohosting.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;
    private final ChannelRepository channelRepository;
    private final ChannelService channelService;

    @Transactional
    public boolean toggleSubscription(String username, Long channelId) {
        User subscriber = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Channel channel = channelRepository.findById(channelId)
                .orElseThrow(() -> new RuntimeException("Channel not found"));

        // Нельзя подписываться на собственный канал
        if (subscriber.getId().equals(channel.getOwner().getId())) {
            throw new RuntimeException("Cannot subscribe to your own channel");
        }

        Optional<Subscription> existing = subscriptionRepository.findBySubscriberAndChannel(subscriber, channel);
        if (existing.isPresent()) {
            subscriptionRepository.delete(existing.get());
            channel.setSubscribersCount(channel.getSubscribersCount() - 1);
            channelRepository.save(channel);
            return false; // отписались
        } else {
            Subscription sub = Subscription.builder()
                    .subscriber(subscriber)
                    .channel(channel)
                    .build();
            subscriptionRepository.save(sub);
            channel.setSubscribersCount(channel.getSubscribersCount() + 1);
            channelRepository.save(channel);
            return true; // подписались
        }
    }

    public boolean isSubscribed(String username, Long channelId) {
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) return false;
        Channel channel = channelRepository.findById(channelId).orElse(null);
        if (channel == null) return false;
        return subscriptionRepository.existsBySubscriberAndChannel(user, channel);
    }

    public List<ChannelDTO> getSubscribedChannels(String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        List<Subscription> subs = subscriptionRepository.findBySubscriber(user);
        return subs.stream()
                .map(s -> channelService.getChannelById(s.getChannel().getId()))
                .collect(Collectors.toList());
    }

}