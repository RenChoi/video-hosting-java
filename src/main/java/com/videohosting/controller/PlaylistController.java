package com.videohosting.controller;

import com.videohosting.dto.PlaylistDTO;
import com.videohosting.model.Playlist;
import com.videohosting.service.PlaylistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/playlists")
@RequiredArgsConstructor
public class PlaylistController {

    private final PlaylistService playlistService;

    // Получить плейлисты текущего пользователя
    @GetMapping
    public List<PlaylistDTO> getUserPlaylists(Authentication auth) {
        return playlistService.getUserPlaylists(auth.getName());
    }

    // Создать новый плейлист
    @PostMapping
    public ResponseEntity<PlaylistDTO> createPlaylist(@RequestBody Map<String, String> body, Authentication auth) {
        String name = body.get("name");
        Playlist playlist = playlistService.createPlaylist(auth.getName(), name);
        return ResponseEntity.ok(PlaylistDTO.fromEntity(playlist));
    }

    // Добавить видео в плейлист
    @PostMapping("/{playlistId}/videos/{videoId}")
    public ResponseEntity<?> addVideo(@PathVariable Long playlistId, @PathVariable Long videoId) {
        playlistService.addVideoToPlaylist(playlistId, videoId);
        return ResponseEntity.ok().build();
    }

    // Удалить видео из плейлиста
    @DeleteMapping("/{playlistId}/videos/{videoId}")
    public ResponseEntity<?> removeVideo(@PathVariable Long playlistId, @PathVariable Long videoId) {
        playlistService.removeVideoFromPlaylist(playlistId, videoId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{playlistId}")
    public ResponseEntity<PlaylistDTO> getPlaylist(@PathVariable Long playlistId) {
        return ResponseEntity.ok(playlistService.getPlaylistById(playlistId));
    }
}