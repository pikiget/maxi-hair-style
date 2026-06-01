package com.salonadmin.repository;

import com.salonadmin.entity.Resena;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResenaRepository extends JpaRepository<Resena, Long> {
    Page<Resena> findByActivoTrueOrderByCreatedAtDesc(Pageable pageable);
    Page<Resena> findByTipoAndActivoTrueOrderByCreatedAtDesc(String tipo, Pageable pageable);
}
