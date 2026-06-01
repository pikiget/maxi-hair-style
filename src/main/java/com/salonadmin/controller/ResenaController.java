package com.salonadmin.controller;

import com.salonadmin.dto.response.ResenaResponse;
import com.salonadmin.entity.Resena;
import com.salonadmin.repository.ResenaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/resenas")
@RequiredArgsConstructor
public class ResenaController {

    private final ResenaRepository resenaRepository;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<ResenaResponse>> listar(
            @RequestParam(required = false) String tipo,
            @PageableDefault(size = 20) Pageable pageable) {
        Page<Resena> page = tipo != null
                ? resenaRepository.findByTipoAndActivoTrueOrderByCreatedAtDesc(tipo, pageable)
                : resenaRepository.findByActivoTrueOrderByCreatedAtDesc(pageable);
        return ResponseEntity.ok(page.map(ResenaResponse::from));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> desactivar(@PathVariable Long id) {
        resenaRepository.findById(id).ifPresent(r -> {
            r.setActivo(false);
            resenaRepository.save(r);
        });
        return ResponseEntity.noContent().build();
    }
}
