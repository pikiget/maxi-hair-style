package com.salonadmin.dto.response;

import com.salonadmin.entity.Cupon;
import com.salonadmin.enums.TipoCupon;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CuponResponse {
    private Long id;
    private String codigo;
    private String descripcion;
    private TipoCupon tipo;
    private BigDecimal valor;
    private BigDecimal minimoCompra;
    private BigDecimal maximoDescuento;
    private Integer usoLimite;
    private Integer usoActual;
    private boolean activo;
    private boolean vigente;
    private LocalDate fechaInicio;
    private LocalDate fechaFin;

    public static CuponResponse from(Cupon c) {
        return CuponResponse.builder()
                .id(c.getId())
                .codigo(c.getCodigo())
                .descripcion(c.getDescripcion())
                .tipo(c.getTipo())
                .valor(c.getValor())
                .minimoCompra(c.getMinimoCompra())
                .maximoDescuento(c.getMaximoDescuento())
                .usoLimite(c.getUsoLimite())
                .usoActual(c.getUsoActual())
                .activo(c.isActivo())
                .vigente(c.isVigente())
                .fechaInicio(c.getFechaInicio())
                .fechaFin(c.getFechaFin())
                .build();
    }
}
