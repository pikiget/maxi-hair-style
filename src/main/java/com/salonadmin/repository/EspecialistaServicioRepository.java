package com.salonadmin.repository;

import com.salonadmin.entity.EspecialistaServicio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface EspecialistaServicioRepository extends JpaRepository<EspecialistaServicio, Long> {
    List<EspecialistaServicio> findByEspecialistaId(Long especialistaId);

    @Modifying
    @Transactional
    void deleteByEspecialistaId(Long especialistaId);
}