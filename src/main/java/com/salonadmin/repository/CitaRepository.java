package com.salonadmin.repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.salonadmin.entity.Cita;

public interface CitaRepository extends JpaRepository<Cita, Long> {

    // Verificar conflictos de horario del especialista
    @Query("""
        SELECT COUNT(c) > 0 FROM Cita c
        WHERE c.especialista.id = :especialistaId
        AND c.fechaCita = :fecha
        AND c.estado NOT IN ('CANCELADA')
        AND (c.horaInicio < :horaFin AND c.horaFin > :horaInicio)
        """)
    boolean existeConflictoHorario(Long especialistaId, LocalDate fecha,
                                    LocalTime horaInicio, LocalTime horaFin);

    List<Cita> findByClienteIdOrderByFechaCitaDesc(Long clienteId);
    List<Cita> findByEspecialistaIdAndFechaCita(Long especialistaId, LocalDate fecha);
}

