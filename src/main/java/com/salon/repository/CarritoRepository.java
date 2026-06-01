package com.salon.repository;

import com.salon.entity.Carrito;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CarritoRepository extends JpaRepository<Carrito, Long> {
    Optional<Carrito> findByUsuarioEmailAndActivoTrue(String email);
    Optional<Carrito> findByUsuarioId(Long usuarioId);
}
