package com.salonadmin.repository;

import com.salonadmin.entity.Servicio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServicioRepository extends JpaRepository<Servicio, Long> {
    List<Servicio> findByCategoriaIdAndActivoTrue(Long categoriaId);
    List<Servicio> findByActivoTrue();
}
