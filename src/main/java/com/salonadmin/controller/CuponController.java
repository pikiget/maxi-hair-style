package com.salonadmin.controller;

import com.salonadmin.dto.request.CuponRequest;
import com.salonadmin.dto.response.ApiResponse;
import com.salonadmin.dto.response.CuponResponse;
import com.salonadmin.service.interfaces.ICuponService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/cupones")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class CuponController {

    private final ICuponService cuponService;

    @GetMapping
    public ResponseEntity<List<CuponResponse>> listar() {
        return ResponseEntity.ok(cuponService.listar());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CuponResponse> obtener(@PathVariable Long id) {
        return ResponseEntity.ok(cuponService.obtenerPorId(id));
    }

    @PostMapping
    public ResponseEntity<CuponResponse> crear(@Valid @RequestBody CuponRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(cuponService.crear(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CuponResponse> actualizar(
            @PathVariable Long id, @Valid @RequestBody CuponRequest request) {
        return ResponseEntity.ok(cuponService.actualizar(id, request));
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<ApiResponse<String>> toggle(@PathVariable Long id) {
        cuponService.toggleActivo(id);
        return ResponseEntity.ok(ApiResponse.success("Estado actualizado"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        cuponService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
