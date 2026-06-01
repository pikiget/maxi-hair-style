package com.salonadmin.service.interfaces;

import com.salonadmin.dto.response.PedidoResponse;
import com.salonadmin.enums.EstadoPedido;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface IPedidoService {
    List<PedidoResponse> obtenerMisPedidos(String email);
    PedidoResponse obtenerPorId(Long id);
    PedidoResponse cambiarEstado(Long id, EstadoPedido estado);
    PedidoResponse actualizarBoleta(Long id, String boletaNumero, String boletaUrl);
    Page<PedidoResponse> listarTodos(Pageable pageable);
}
