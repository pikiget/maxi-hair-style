package com.salon.service.interfaces;

import com.salon.dto.response.PedidoResponse;
import com.salon.enums.EstadoPedido;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface IPedidoService {
    List<PedidoResponse> obtenerMisPedidos(String email);
    PedidoResponse obtenerPorId(Long id);
    PedidoResponse cambiarEstado(Long id, EstadoPedido estado);
    Page<PedidoResponse> listarTodos(Pageable pageable);
}
