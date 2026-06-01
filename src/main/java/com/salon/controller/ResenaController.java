package com.salon.controller;

import com.salon.dto.request.ResenaRequest;
import com.salon.dto.response.ResenaResponse;
import com.salon.service.interfaces.IResenaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/resenas")
@RequiredArgsConstructor
public class ResenaController {

    private final IResenaService resenaService;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ResenaResponse> crear(
            @Valid @RequestBody ResenaRequest request,
            Authentication auth) {
        return ResponseEntity.ok(resenaService.crear(request, auth.getName()));
    }

    @GetMapping("/producto/{id}")
    public ResponseEntity<List<ResenaResponse>> porProducto(@PathVariable Long id) {
        return ResponseEntity.ok(resenaService.porProducto(id));
    }

    @GetMapping("/servicio/{id}")
    public ResponseEntity<List<ResenaResponse>> porServicio(@PathVariable Long id) {
        return ResponseEntity.ok(resenaService.porServicio(id));
    }
}
