package com.salonadmin.controller;

import com.salonadmin.dto.response.CitaResponse;
import com.salonadmin.entity.Cita;
import com.salonadmin.enums.EstadoCita;
import com.salonadmin.repository.CitaRepository;
import com.salonadmin.service.interfaces.ICitaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/citas")
@RequiredArgsConstructor
public class AdminCitaController {

    private final CitaRepository citaRepo;
    private final ICitaService citaService;

    @GetMapping
    public ResponseEntity<List<CitaResponse>> listarTodas() {
        return ResponseEntity.ok(citaRepo.findAll().stream()
            .filter(c -> !c.isDeleted())
            .map(CitaResponse::from).toList());
    }

    @PutMapping("/{id}/estado")
    public ResponseEntity<CitaResponse> cambiarEstado(@PathVariable Long id, @RequestParam EstadoCita estado) {
        return ResponseEntity.ok(citaService.cambiarEstado(id, estado));
    }
}
