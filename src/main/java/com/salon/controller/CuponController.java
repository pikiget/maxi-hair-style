package com.salon.controller;

import com.salon.dto.response.ApiResponse;
import com.salon.dto.response.CuponResponse;
import com.salon.entity.Cupon;
import com.salon.enums.TipoCupon;
import com.salon.repository.CuponRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;

@RestController
@RequestMapping("/api/v1/cupones")
@RequiredArgsConstructor
public class CuponController {

    private final CuponRepository cuponRepository;

    /**
     * Valida un cupón y devuelve el descuento calculado para un subtotal dado.
     * GET /api/v1/cupones/validar?codigo=BIENVENIDA10&subtotal=150.00
     */
    @GetMapping("/validar")
    public ResponseEntity<?> validar(
            @RequestParam String codigo,
            @RequestParam(defaultValue = "0") BigDecimal subtotal) {

        Cupon cupon = cuponRepository.findByCodigo(codigo.toUpperCase().trim())
                .orElse(null);

        if (cupon == null || !cupon.isVigente()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Cupón inválido, expirado o sin usos disponibles"));
        }

        if (subtotal.compareTo(cupon.getMinimoCompra()) < 0) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(
                            "Mínimo de compra para este cupón: S/ " + cupon.getMinimoCompra()));
        }

        // Calcular descuento
        BigDecimal descuento;
        if (cupon.getTipo() == TipoCupon.PORCENTAJE) {
            descuento = subtotal.multiply(cupon.getValor())
                    .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
            if (cupon.getMaximoDescuento() != null && descuento.compareTo(cupon.getMaximoDescuento()) > 0) {
                descuento = cupon.getMaximoDescuento();
            }
        } else {
            descuento = cupon.getValor().min(subtotal);
        }

        CuponResponse response = CuponResponse.from(cupon);
        response.setDescuentoCalculado(descuento);
        return ResponseEntity.ok(response);
    }
}
