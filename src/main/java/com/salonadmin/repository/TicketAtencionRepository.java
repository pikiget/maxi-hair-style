package com.salonadmin.repository;

import com.salonadmin.entity.TicketAtencion;
import com.salonadmin.enums.EstadoTicket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface TicketAtencionRepository extends JpaRepository<TicketAtencion, Long> {

    Optional<TicketAtencion> findByCodigo(String codigo);

    Optional<TicketAtencion> findByCitaId(Long citaId);

    List<TicketAtencion> findAllByOrderByCreatedAtDesc();

    List<TicketAtencion> findByEstadoOrderByCreatedAtDesc(EstadoTicket estado);

    @Query("SELECT COUNT(t) FROM TicketAtencion t WHERE t.estado = 'ABIERTO' OR t.estado = 'EN_PROCESO'")
    long countAbiertos();
}
