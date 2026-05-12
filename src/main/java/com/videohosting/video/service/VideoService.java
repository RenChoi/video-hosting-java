package com.videohosting.video.service;

import com.videohosting.video.model.Video;
import com.videohosting.video.repository.VideoRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class VideoService {

    private final VideoRepository videoRepository;

    public VideoService(VideoRepository videoRepository) {
        this.videoRepository = videoRepository;
    }

    public Video save(Video video) {
        return videoRepository.save(video);
    }

    public Optional<Video> findById(Long id) {
        return videoRepository.findById(id);
    }

    public Page<Video> findAll(int page, int size) {
        return videoRepository.findAll(PageRequest.of(page, size));
    }

    public void delete(Long id) {
        videoRepository.deleteById(id);
    }

    public Video update(Long id, Video updated) {
        Video existing = videoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Видео не найдено"));
        existing.setTitle(updated.getTitle());
        existing.setDescription(updated.getDescription());
        existing.setThumbnailUrl(updated.getThumbnailUrl());
        return videoRepository.save(existing);
    }
}