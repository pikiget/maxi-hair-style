package com.salonadmin.repository;

import com.salonadmin.entity.HeroMedia;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HeroMediaRepository extends JpaRepository<HeroMedia, Long> {
    List<HeroMedia> findAllByOrderByOrdenAsc();
}
