package com.salon.repository;

import com.salon.entity.Resena;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ResenaRepository extends JpaRepository<Resena, Long> {
    List<Resena> findByProductoIdAndActivoTrueOrderByCreatedAtDesc(Long productoId);
    List<Resena> findByServicioIdAndActivoTrueOrderByCreatedAtDesc(Long servicioId);
}
