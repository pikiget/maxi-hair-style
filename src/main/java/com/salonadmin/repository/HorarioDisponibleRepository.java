package com.salonadmin.repository;

import com.salonadmin.entity.HorarioDisponible;
import com.salonadmin.enums.DiaSemana;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HorarioDisponibleRepository extends JpaRepository<HorarioDisponible, Long> {
    List<HorarioDisponible> findByEspecialistaIdAndActivoTrue(Long especialistaId);
    List<HorarioDisponible> findByEspecialistaIdAndDiaSemanaAndActivoTrue(Long especialistaId, DiaSemana dia);
}
