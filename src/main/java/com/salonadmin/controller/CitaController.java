package com.salonadmin.controller;

import com.salonadmin.dto.request.CitaRequest;
import com.salonadmin.dto.response.CitaResponse;
import com.salonadmin.enums.EstadoCita;
import com.salonadmin.service.interfaces.ICitaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1/citas")
@RequiredArgsConstructor
public class CitaController {

    private final ICitaService citaService;

    @GetMapping("/mis-citas")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<CitaResponse>> misCitas(Authentication auth) {
        return ResponseEntity.ok(citaService.obtenerCitasCliente(auth.getName()));
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<CitaResponse> reservar(
            @Valid @RequestBody CitaRequest request, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(citaService.crearCita(request, auth.getName()));
    }

    @PutMapping("/{id}/cancelar")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<CitaResponse> cancelar(@PathVariable Long id) {
        return ResponseEntity.ok(citaService.cambiarEstado(id, EstadoCita.CANCELADA));
    }

    @PutMapping("/{id}/estado")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CitaResponse> cambiarEstado(
            @PathVariable Long id, @RequestParam EstadoCita estado) {
        return ResponseEntity.ok(citaService.cambiarEstado(id, estado));
    }

    @GetMapping("/disponibilidad")
    public ResponseEntity<List<LocalTime>> horasDisponibles(
            @RequestParam Long especialistaId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha,
            @RequestParam Long servicioId) {
        return ResponseEntity.ok(citaService.obtenerHorasDisponibles(especialistaId, fecha, servicioId));
    }
}
