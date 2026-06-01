package com.salon.controller;

import com.salon.dto.request.CarritoItemRequest;
import com.salon.dto.request.CheckoutRequest;
import com.salon.dto.response.CarritoResponse;
import com.salon.dto.response.PedidoResponse;
import com.salon.service.interfaces.ICarritoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/carrito")
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class CarritoController {

    private final ICarritoService carritoService;

    @GetMapping
    public ResponseEntity<CarritoResponse> obtener(Authentication auth) {
        return ResponseEntity.ok(carritoService.obtenerCarrito(auth.getName()));
    }

    @PostMapping("/agregar")
    public ResponseEntity<CarritoResponse> agregar(
            @Valid @RequestBody CarritoItemRequest request, Authentication auth) {
        return ResponseEntity.ok(carritoService.agregarItem(request, auth.getName()));
    }

    @PutMapping("/items/{itemId}")
    public ResponseEntity<CarritoResponse> actualizarCantidad(
            @PathVariable Long itemId, @RequestParam Integer cantidad, Authentication auth) {
        return ResponseEntity.ok(carritoService.actualizarCantidad(itemId, cantidad, auth.getName()));
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<Void> eliminarItem(@PathVariable Long itemId, Authentication auth) {
        carritoService.eliminarItem(itemId, auth.getName());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/vaciar")
    public ResponseEntity<Void> vaciar(Authentication auth) {
        carritoService.vaciarCarrito(auth.getName());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/checkout")
    public ResponseEntity<PedidoResponse> checkout(
            @Valid @RequestBody CheckoutRequest request, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(carritoService.checkout(request, auth.getName()));
    }
}
