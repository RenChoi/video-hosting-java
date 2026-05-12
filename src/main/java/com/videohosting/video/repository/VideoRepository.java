package com.videohosting.video.repository;

import com.videohosting.video.model.Video;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface VideoRepository extends JpaRepository<Video, Long> {

    List<Video> findByTitleContainingIgnoreCase(String title);
    Page<Video> findByAuthorId(Long authorId, Pageable pageable);
    List<Video> findTop10ByOrderByViewsCountDesc();

    @Query("SELECT v FROM Video v JOIN v.tags t WHERE t.name = :tagName")
    Page<Video> findByTagName(@Param("tagName") String tagName, Pageable pageable);
}