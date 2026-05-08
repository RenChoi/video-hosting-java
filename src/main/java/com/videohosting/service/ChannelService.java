package com.videohosting.service;

import com.videohosting.dto.ChannelDTO;
import com.videohosting.model.Channel;
import com.videohosting.model.User;
import com.videohosting.repository.ChannelRepository;
import com.videohosting.repository.UserRepository;
import com.videohosting.repository.VideoRepository;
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
    private final UserRepository userRepository;
    private final VideoRepository videoRepository;

    public Optional<Channel> findByOwner(User owner) {
        return channelRepository.findByOwner(owner);
    }

    private ChannelDTO mapToDTO(Channel channel) {
        return new ChannelDTO(
                channel.getId(),
                channel.getName(),
                channel.getDescription(),
                channel.getAvatarUrl(),
                channel.getSubscribersCount(),
                channel.getTotalViews(),
                channel.getCreatedAt()
        );
    }

    public ChannelDTO getChannelById(Long channelId) {
        Channel channel = channelRepository.findById(channelId)
                .orElseThrow(() -> new RuntimeException("Channel not found"));
        return mapToDTO(channel);
    }

    public ChannelDTO getChannelByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Channel channel = channelRepository.findByOwner(user)
                .orElseThrow(() -> new RuntimeException("Channel not found"));
        long totalViews = videoRepository.sumViewsByChannel(channel);
        channel.setTotalViews((int)totalViews); // временно обновим поле
        return new ChannelDTO(
                channel.getId(),
                channel.getName(),
                channel.getDescription(),
                channel.getAvatarUrl(),
                channel.getSubscribersCount(),
                channel.getTotalViews(),
                channel.getCreatedAt()
        );
    }

    @Transactional
    public ChannelDTO updateChannel(String username, String name, String description, MultipartFile avatar) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Channel channel = channelRepository.findByOwner(user)
                .orElseThrow(() -> new RuntimeException("Channel not found"));

        if (name != null && !name.isBlank()) {
            channel.setName(name);
        }
        if (description != null) {
            channel.setDescription(description);
        }
        if (avatar != null && !avatar.isEmpty()) {
            String avatarUrl = saveAvatar(avatar); // тот же метод, что и раньше
            channel.setAvatarUrl(avatarUrl);
            user.setAvatarUrl(avatarUrl);
            userRepository.save(user);
        }

        channelRepository.save(channel);
        return mapToDTO(channel);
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