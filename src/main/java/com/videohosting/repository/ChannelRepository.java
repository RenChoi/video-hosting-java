package com.videohosting.repository;

import com.videohosting.model.Channel;
import com.videohosting.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ChannelRepository extends JpaRepository<Channel, Long> {
    Optional<Channel> findByOwner(User owner);
}