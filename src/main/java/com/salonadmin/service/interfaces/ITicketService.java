package com.salonadmin.service.interfaces;

import com.salonadmin.dto.response.TicketResponse;
import com.salonadmin.enums.EstadoTicket;

import java.math.BigDecimal;
import java.util.List;

public interface ITicketService {
    List<TicketResponse> listar();
    List<TicketResponse> listarPorEstado(EstadoTicket estado);
    TicketResponse obtenerPorId(Long id);
    TicketResponse obtenerPorCodigo(String codigo);
    TicketResponse crearDesdeCita(Long citaId);
    TicketResponse cambiarEstado(Long id, EstadoTicket estado);
    TicketResponse toggleServicio(Long ticketId, Long ticketServicioId, boolean completado);
    TicketResponse agregarServicio(Long ticketId, Long servicioId);
    TicketResponse vincularPedido(Long ticketId, Long pedidoId);
    TicketResponse actualizarMonto(Long id, BigDecimal monto, String notas);
}
