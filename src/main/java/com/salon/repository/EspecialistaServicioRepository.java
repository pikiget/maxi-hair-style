package com.salon.repository;

import com.salon.entity.EspecialistaServicio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EspecialistaServicioRepository extends JpaRepository<EspecialistaServicio, Long> {
    List<EspecialistaServicio> findByEspecialistaId(Long especialistaId);
    void deleteByEspecialistaId(Long especialistaId);
}
