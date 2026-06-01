package com.salon.repository;

import com.salon.entity.Pedido;
import com.salon.enums.EstadoPedido;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    List<Pedido> findByUsuarioIdOrderByCreatedAtDesc(Long usuarioId);
    Page<Pedido> findByUsuarioEmail(String email, Pageable pageable);
    List<Pedido> findByEstado(EstadoPedido estado);
}
