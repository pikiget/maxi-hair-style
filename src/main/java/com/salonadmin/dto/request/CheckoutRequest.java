package com.salonadmin.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CheckoutRequest {
    private String direccionEntrega;

    @NotBlank(message = "El método de pago es obligatorio")
    private String metodoPago;
}
