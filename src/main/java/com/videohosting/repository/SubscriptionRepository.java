package com.videohosting.repository;

import com.videohosting.model.Subscription;
import com.videohosting.model.User;
import com.videohosting.model.Channel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {
    boolean existsBySubscriberAndChannel(User subscriber, Channel channel);
    Optional<Subscription> findBySubscriberAndChannel(User subscriber, Channel channel);
    long countByChannel(Channel channel);
    List<Subscription> findBySubscriber(User subscriber);
}