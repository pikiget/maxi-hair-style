package com.salon.repository;

import com.salon.entity.CategoriaServicio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CategoriaServicioRepository extends JpaRepository<CategoriaServicio, Long> {
    List<CategoriaServicio> findByActivoTrue();
}
