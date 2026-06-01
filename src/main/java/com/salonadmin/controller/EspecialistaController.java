package com.salonadmin.controller;

import com.salonadmin.dto.request.EspecialistaRequest;
import com.salonadmin.dto.request.HorarioRequest;
import com.salonadmin.dto.response.EspecialistaResponse;
import com.salonadmin.service.interfaces.IEspecialistaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/especialistas")
@RequiredArgsConstructor
public class EspecialistaController {

    private final IEspecialistaService especialistaService;

    @GetMapping
    public ResponseEntity<List<EspecialistaResponse>> listar(
            @RequestParam(required = false) Long servicioId) {
        if (servicioId != null) {
            return ResponseEntity.ok(especialistaService.listarPorServicio(servicioId));
        }
        return ResponseEntity.ok(especialistaService.listarActivos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<EspecialistaResponse> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(especialistaService.obtenerPorId(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EspecialistaResponse> crear(@Valid @RequestBody EspecialistaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(especialistaService.crear(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EspecialistaResponse> actualizar(
            @PathVariable Long id, @Valid @RequestBody EspecialistaRequest request) {
        return ResponseEntity.ok(especialistaService.actualizar(id, request));
    }

    @PostMapping("/{id}/horarios")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> agregarHorario(
            @PathVariable Long id, @Valid @RequestBody HorarioRequest request) {
        especialistaService.agregarHorario(id, request);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }
}
