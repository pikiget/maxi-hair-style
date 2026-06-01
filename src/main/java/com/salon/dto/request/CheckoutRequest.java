package com.salon.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CheckoutRequest {
    // DELIVERY | RECOJO_TIENDA (default: DELIVERY)
    private String tipoEntrega;

    private String direccionEntrega;

    @NotBlank(message = "El método de pago es obligatorio")
    private String metodoPago;

    // Opcional — código de cupón a aplicar
    private String cuponCodigo;
}
