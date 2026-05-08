package com.videohosting.repository;

import com.videohosting.model.Channel;
import com.videohosting.model.Video;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface VideoRepository extends JpaRepository<Video, Long> {
    Page<Video> findByChannelId(Long channelId, Pageable pageable);
    Page<Video> findByChannel(Channel channel, Pageable pageable);

    @Query("SELECT COALESCE(SUM(v.viewsCount), 0) FROM Video v WHERE v.channel = :channel")
    long sumViewsByChannel(@Param("channel") Channel channel);
    Page<Video> findByTitleContainingIgnoreCase(String title, Pageable pageable);
    List<Video> findTop5ByTitleContainingIgnoreCase(String title);
}