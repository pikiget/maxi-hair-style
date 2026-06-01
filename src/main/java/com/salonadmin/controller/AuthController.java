package com.salonadmin.controller;

import com.salonadmin.dto.request.LoginRequest;
import com.salonadmin.dto.request.RegisterRequest;
import com.salonadmin.dto.request.UpdatePerfilRequest;
import com.salonadmin.dto.response.AuthResponse;
import com.salonadmin.dto.response.UsuarioResponse;
import com.salonadmin.service.interfaces.IAuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final IAuthService authService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<UsuarioResponse> miPerfil(Authentication auth) {
        return ResponseEntity.ok(authService.obtenerPerfil(auth.getName()));
    }

    @PutMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<UsuarioResponse> actualizarPerfil(
            @Valid @RequestBody UpdatePerfilRequest request, Authentication auth) {
        return ResponseEntity.ok(authService.actualizarPerfil(request, auth.getName()));
    }
}
