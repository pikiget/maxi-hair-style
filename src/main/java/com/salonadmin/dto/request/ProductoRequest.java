package com.salonadmin.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ProductoRequest {
    @Size(max = 100)
    private String sku;

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 200)
    private String nombre;

    @Size(max = 100)
    private String marca;

    private String descripcion;

    @NotNull(message = "El precio es obligatorio")
    @DecimalMin(value = "0.01", message = "El precio debe ser mayor a 0")
    private BigDecimal precio;

    @Min(value = 0)
    private Integer stockActual = 0;

    @Min(value = 0)
    private Integer stockMinimo = 5;

    private String imagenUrl;
    private String imagenPosicion;
    private String fichaTecnica;

    private Long categoriaId;

    private boolean esCombo = false;
    private boolean esNuevo = false;
    private boolean esPromocion = false;
    private BigDecimal precioPromocion;
    private LocalDate promoHasta;
}
