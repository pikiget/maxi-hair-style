package com.salonadmin.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.salonadmin.entity.MovimientoStock;

public interface MovimientoStockRepository extends JpaRepository<MovimientoStock, Long> {
    List<MovimientoStock> findByProductoIdOrderByFechaDesc(Long productoId);
}
