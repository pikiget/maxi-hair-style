package com.salonadmin.repository;

import com.salonadmin.entity.Especialista;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface EspecialistaRepository extends JpaRepository<Especialista, Long> {
    Optional<Especialista> findByUsuarioId(Long usuarioId);
    Optional<Especialista> findByUsuarioEmail(String email);
    List<Especialista> findByActivoTrue();

    @Query("SELECT e FROM Especialista e JOIN e.servicios es WHERE es.servicio.id = :servicioId AND e.activo = true")
    List<Especialista> findByServicioId(Long servicioId);
}
