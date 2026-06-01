package com.salonadmin.dto.request;

import com.salonadmin.enums.TipoMovimientoStock;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AjusteStockRequest {
    @NotNull(message = "La cantidad es obligatoria")
    @Min(value = 1, message = "La cantidad debe ser al menos 1")
    private Integer cantidad;

    @NotNull(message = "El tipo de movimiento es obligatorio")
    private TipoMovimientoStock tipo;

    private String motivo;
}
