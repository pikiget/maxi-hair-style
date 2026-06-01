package com.salonadmin.dto.request;

import com.salonadmin.enums.TipoCupon;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class CuponRequest {

    @NotBlank(message = "El código es obligatorio")
    @Size(min = 3, max = 50)
    private String codigo;

    @Size(max = 200)
    private String descripcion;

    @NotNull(message = "El tipo es obligatorio")
    private TipoCupon tipo;

    @NotNull(message = "El valor es obligatorio")
    @DecimalMin(value = "0.01")
    private BigDecimal valor;

    private BigDecimal minimoCompra = BigDecimal.ZERO;
    private BigDecimal maximoDescuento;

    @Min(0)
    private Integer usoLimite = 1;

    private boolean activo = true;
    private LocalDate fechaInicio;
    private LocalDate fechaFin;
}
