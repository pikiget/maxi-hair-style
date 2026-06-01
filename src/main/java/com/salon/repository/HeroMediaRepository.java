package com.salon.repository;

import com.salon.entity.HeroMedia;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HeroMediaRepository extends JpaRepository<HeroMedia, Long> {
    List<HeroMedia> findByActivoTrueOrderByOrdenAsc();
}
