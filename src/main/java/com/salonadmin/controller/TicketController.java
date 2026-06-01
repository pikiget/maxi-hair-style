package com.salonadmin.controller;

import com.salonadmin.dto.response.ApiResponse;
import com.salonadmin.dto.response.TicketResponse;
import com.salonadmin.enums.EstadoTicket;
import com.salonadmin.service.interfaces.ITicketService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/tickets")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class TicketController {

    private final ITicketService ticketService;

    @GetMapping
    public ResponseEntity<List<TicketResponse>> listar(
            @RequestParam(required = false) EstadoTicket estado) {
        if (estado != null) return ResponseEntity.ok(ticketService.listarPorEstado(estado));
        return ResponseEntity.ok(ticketService.listar());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TicketResponse> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(ticketService.obtenerPorId(id));
    }

    @GetMapping("/codigo/{codigo}")
    public ResponseEntity<TicketResponse> obtenerPorCodigo(@PathVariable String codigo) {
        return ResponseEntity.ok(ticketService.obtenerPorCodigo(codigo));
    }

    @PostMapping("/cita/{citaId}")
    public ResponseEntity<TicketResponse> crearDesdeCita(@PathVariable Long citaId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ticketService.crearDesdeCita(citaId));
    }

    @PatchMapping("/{id}/estado")
    public ResponseEntity<TicketResponse> cambiarEstado(
            @PathVariable Long id, @RequestParam EstadoTicket estado) {
        return ResponseEntity.ok(ticketService.cambiarEstado(id, estado));
    }

    @PatchMapping("/{ticketId}/servicio/{tsId}/toggle")
    public ResponseEntity<TicketResponse> toggleServicio(
            @PathVariable Long ticketId,
            @PathVariable Long tsId,
            @RequestParam boolean completado) {
        return ResponseEntity.ok(ticketService.toggleServicio(ticketId, tsId, completado));
    }

    @PostMapping("/{ticketId}/servicio/{servicioId}")
    public ResponseEntity<TicketResponse> agregarServicio(
            @PathVariable Long ticketId, @PathVariable Long servicioId) {
        return ResponseEntity.ok(ticketService.agregarServicio(ticketId, servicioId));
    }

    @PatchMapping("/{ticketId}/pedido/{pedidoId}")
    public ResponseEntity<TicketResponse> vincularPedido(
            @PathVariable Long ticketId, @PathVariable Long pedidoId) {
        return ResponseEntity.ok(ticketService.vincularPedido(ticketId, pedidoId));
    }

    @PatchMapping("/{id}/monto")
    public ResponseEntity<TicketResponse> actualizarMonto(
            @PathVariable Long id, @RequestBody Map<String, Object> body) {
        BigDecimal monto = new BigDecimal(body.get("monto").toString());
        String notas = body.containsKey("notas") ? body.get("notas").toString() : null;
        return ResponseEntity.ok(ticketService.actualizarMonto(id, monto, notas));
    }
}
