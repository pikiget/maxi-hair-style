package com.salonadmin.repository;

import com.salonadmin.entity.Pedido;
import com.salonadmin.enums.EstadoPedido;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    List<Pedido> findByUsuarioIdOrderByCreatedAtDesc(Long usuarioId);
    Page<Pedido> findByUsuarioEmail(String email, Pageable pageable);
    List<Pedido> findByEstado(EstadoPedido estado);

    /** Trae todos los pedidos junto con su usuario en una sola query (evita N+1) */
    @Query("SELECT p FROM Pedido p LEFT JOIN FETCH p.usuario ORDER BY p.createdAt DESC")
    List<Pedido> findAllConUsuario();
}
