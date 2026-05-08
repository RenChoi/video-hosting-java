package com.videohosting.service;

import com.videohosting.dto.PlaylistDTO;
import com.videohosting.dto.VideoDTO;
import com.videohosting.model.Playlist;
import com.videohosting.model.User;
import com.videohosting.model.Video;
import com.videohosting.repository.PlaylistRepository;
import com.videohosting.repository.UserRepository;
import com.videohosting.repository.VideoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PlaylistService {

    private final PlaylistRepository playlistRepository;
    private final UserRepository userRepository;
    private final VideoRepository videoRepository;

    @Transactional(readOnly = true)
    public List<PlaylistDTO> getUserPlaylists(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return playlistRepository.findByOwnerId(user.getId())
                .stream()
                .map(PlaylistDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public Playlist createPlaylist(String username, String name) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Playlist playlist = Playlist.builder()
                .name(name)
                .owner(user)
                .build();
        return playlistRepository.save(playlist);
    }

    @Transactional
    public void addVideoToPlaylist(Long playlistId, Long videoId) {
        Playlist playlist = playlistRepository.findById(playlistId)
                .orElseThrow(() -> new RuntimeException("Playlist not found"));
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new RuntimeException("Video not found"));
        playlist.getVideos().add(video);
        // благодаря каскаду изменения сохранятся
    }

    @Transactional
    public void removeVideoFromPlaylist(Long playlistId, Long videoId) {
        Playlist playlist = playlistRepository.findById(playlistId)
                .orElseThrow(() -> new RuntimeException("Playlist not found"));
        Video video = videoRepository.findById(videoId)
                .orElseThrow(() -> new RuntimeException("Video not found"));
        playlist.getVideos().remove(video);
    }

    public PlaylistDTO getPlaylistById(Long playlistId) {
        Playlist playlist = playlistRepository.findById(playlistId)
                .orElseThrow(() -> new RuntimeException("Playlist not found"));
        return PlaylistDTO.fromEntity(playlist);
    }
}