package com.salonadmin.repository;

import com.salonadmin.entity.Cupon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface CuponRepository extends JpaRepository<Cupon, Long> {

    Optional<Cupon> findByCodigo(String codigo);

    List<Cupon> findAllByOrderByCreatedAtDesc();

    @Query("SELECT c FROM Cupon c WHERE c.activo = true ORDER BY c.createdAt DESC")
    List<Cupon> findActivos();
}
