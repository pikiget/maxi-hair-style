package com.salon.dto.response;

import com.salon.entity.Cupon;
import com.salon.enums.TipoCupon;
import lombok.*;

import java.math.BigDecimal;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CuponResponse {
    private String codigo;
    private String descripcion;
    private TipoCupon tipo;
    private BigDecimal valor;
    private BigDecimal minimoCompra;
    private BigDecimal maximoDescuento;
    // Monto calculado de descuento (se calcula en el servicio según el subtotal)
    private BigDecimal descuentoCalculado;

    public static CuponResponse from(Cupon c) {
        return CuponResponse.builder()
                .codigo(c.getCodigo())
                .descripcion(c.getDescripcion())
                .tipo(c.getTipo())
                .valor(c.getValor())
                .minimoCompra(c.getMinimoCompra())
                .maximoDescuento(c.getMaximoDescuento())
                .build();
    }
}
