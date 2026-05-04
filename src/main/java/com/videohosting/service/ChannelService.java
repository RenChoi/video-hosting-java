package com.videohosting.service;

import com.videohosting.model.Channel;
import com.videohosting.model.User;
import com.videohosting.repository.ChannelRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ChannelService {

    private final ChannelRepository channelRepository;

    public Optional<Channel> findByOwner(User owner) {
        return channelRepository.findByOwner(owner);
    }

    @Transactional
    public Channel updateChannel(Channel channel, String name, String description, MultipartFile avatar) {
        if (name != null && !name.isBlank()) {
            channel.setName(name);
        }
        if (description != null) {
            channel.setDescription(description);
        }
        if (avatar != null && !avatar.isEmpty()) {
            String avatarUrl = saveAvatar(avatar);
            channel.setAvatarUrl(avatarUrl);
        }
        return channelRepository.save(channel);
    }

    private String saveAvatar(MultipartFile file) {
        try {
            String uploadDir = "uploads/avatars";
            Files.createDirectories(Path.of(uploadDir));
            String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
            Path filePath = Paths.get(uploadDir, filename);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
            return "/uploads/avatars/" + filename;
        } catch (IOException e) {
            throw new RuntimeException("Failed to save avatar", e);
        }
    }

    @Transactional
    public void deleteChannel(Channel channel) {
        channelRepository.delete(channel);
    }
}