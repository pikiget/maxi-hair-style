package com.salon.repository;

import com.salon.entity.HorarioDisponible;
import com.salon.enums.DiaSemana;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HorarioDisponibleRepository extends JpaRepository<HorarioDisponible, Long> {
    List<HorarioDisponible> findByEspecialistaIdAndActivoTrue(Long especialistaId);
    List<HorarioDisponible> findByEspecialistaIdAndDiaSemanaAndActivoTrue(Long especialistaId, DiaSemana dia);
}
