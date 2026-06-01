package com.salonadmin.service.impl;

import com.salonadmin.dto.response.TicketResponse;
import com.salonadmin.entity.*;
import com.salonadmin.enums.EstadoTicket;
import com.salonadmin.exception.ResourceNotFoundException;
import com.salonadmin.repository.*;
import com.salonadmin.service.interfaces.ITicketService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
@Transactional
public class TicketServiceImpl implements ITicketService {

    private final TicketAtencionRepository ticketRepository;
    private final CitaRepository citaRepository;
    private final ServicioRepository servicioRepository;
    private final PedidoRepository pedidoRepository;

    @Override
    @Transactional(readOnly = true)
    public List<TicketResponse> listar() {
        return ticketRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(TicketResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<TicketResponse> listarPorEstado(EstadoTicket estado) {
        return ticketRepository.findByEstadoOrderByCreatedAtDesc(estado)
                .stream().map(TicketResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public TicketResponse obtenerPorId(Long id) {
        return TicketResponse.from(buscar(id));
    }

    @Override
    @Transactional(readOnly = true)
    public TicketResponse obtenerPorCodigo(String codigo) {
        return TicketResponse.from(ticketRepository.findByCodigo(codigo)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket no encontrado")));
    }

    @Override
    public TicketResponse crearDesdeCita(Long citaId) {
        // Verificar que no exista ya un ticket para esta cita
        if (ticketRepository.findByCitaId(citaId).isPresent()) {
            throw new IllegalArgumentException("Ya existe un ticket para esta cita");
        }
        Cita cita = citaRepository.findById(citaId)
                .orElseThrow(() -> new ResourceNotFoundException("Cita no encontrada"));

        TicketAtencion ticket = TicketAtencion.builder()
                .codigo(generarCodigo())
                .cita(cita)
                .estado(EstadoTicket.ABIERTO)
                .build();

        // Agregar el servicio de la cita como primer ítem del ticket
        TicketServicio ts = TicketServicio.builder()
                .ticket(ticket)
                .servicio(cita.getServicio())
                .completado(false)
                .build();
        ticket.getServicios().add(ts);

        return TicketResponse.from(ticketRepository.save(ticket));
    }

    @Override
    public TicketResponse cambiarEstado(Long id, EstadoTicket estado) {
        TicketAtencion ticket = buscar(id);
        ticket.setEstado(estado);
        ticket.setUpdatedAt(LocalDateTime.now());
        return TicketResponse.from(ticketRepository.save(ticket));
    }

    @Override
    public TicketResponse toggleServicio(Long ticketId, Long ticketServicioId, boolean completado) {
        TicketAtencion ticket = buscar(ticketId);
        ticket.getServicios().stream()
                .filter(ts -> ts.getId().equals(ticketServicioId))
                .findFirst()
                .ifPresent(ts -> ts.setCompletado(completado));
        ticket.setUpdatedAt(LocalDateTime.now());
        return TicketResponse.from(ticketRepository.save(ticket));
    }

    @Override
    public TicketResponse agregarServicio(Long ticketId, Long servicioId) {
        TicketAtencion ticket = buscar(ticketId);
        Servicio servicio = servicioRepository.findById(servicioId)
                .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado"));
        // No duplicar
        boolean existe = ticket.getServicios().stream()
                .anyMatch(ts -> ts.getServicio().getId().equals(servicioId));
        if (existe) throw new IllegalArgumentException("El servicio ya está en el ticket");

        TicketServicio ts = TicketServicio.builder()
                .ticket(ticket)
                .servicio(servicio)
                .completado(false)
                .build();
        ticket.getServicios().add(ts);
        ticket.setUpdatedAt(LocalDateTime.now());
        return TicketResponse.from(ticketRepository.save(ticket));
    }

    @Override
    public TicketResponse vincularPedido(Long ticketId, Long pedidoId) {
        TicketAtencion ticket = buscar(ticketId);
        Pedido pedido = pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido no encontrado"));
        ticket.setPedido(pedido);
        ticket.setUpdatedAt(LocalDateTime.now());
        return TicketResponse.from(ticketRepository.save(ticket));
    }

    @Override
    public TicketResponse actualizarMonto(Long id, BigDecimal monto, String notas) {
        TicketAtencion ticket = buscar(id);
        ticket.setMontoCobrado(monto);
        if (notas != null) ticket.setNotas(notas);
        ticket.setUpdatedAt(LocalDateTime.now());
        return TicketResponse.from(ticketRepository.save(ticket));
    }

    // ── helpers ──────────────────────────────────────────────────────────
    private TicketAtencion buscar(Long id) {
        return ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket no encontrado"));
    }

    private String generarCodigo() {
        String fecha = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        int rand = ThreadLocalRandom.current().nextInt(1000, 9999);
        String candidato = "TICK-" + fecha + "-" + rand;
        // Garantizar unicidad (muy improbable colisión)
        while (ticketRepository.findByCodigo(candidato).isPresent()) {
            rand = ThreadLocalRandom.current().nextInt(1000, 9999);
            candidato = "TICK-" + fecha + "-" + rand;
        }
        return candidato;
    }
}
