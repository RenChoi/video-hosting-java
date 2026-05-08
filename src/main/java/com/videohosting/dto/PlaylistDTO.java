package com.videohosting.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.util.Set;
import java.util.stream.Collectors;

@Data
@AllArgsConstructor
public class PlaylistDTO {
    private Long id;
    private String name;
    private Set<Long> videoIds; // только ID видео

    public static PlaylistDTO fromEntity(com.videohosting.model.Playlist playlist) {
        return new PlaylistDTO(
                playlist.getId(),
                playlist.getName(),
                playlist.getVideos().stream()
                        .map(v -> v.getId())
                        .collect(Collectors.toSet())
        );
    }
}