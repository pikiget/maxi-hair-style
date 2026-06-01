package com.salon.repository;
import com.salon.entity.Especialista;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface EspecialistaRepository extends JpaRepository<Especialista, Long> {
    Optional<Especialista> findByUsuarioId(Long usuarioId);
    Optional<Especialista> findByUsuarioEmail(String email);

    @Query("SELECT e FROM Especialista e JOIN FETCH e.usuario WHERE e.activo = true")
    List<Especialista> findByActivoTrue();

    @Query("SELECT e FROM Especialista e JOIN FETCH e.usuario JOIN e.servicios es WHERE es.servicio.id = :servicioId AND e.activo = true")
    List<Especialista> findByServicioId(Long servicioId);

    @Query("SELECT e FROM Especialista e JOIN FETCH e.usuario WHERE e.id = :id")
    Optional<Especialista> findByIdWithUsuario(Long id);
}