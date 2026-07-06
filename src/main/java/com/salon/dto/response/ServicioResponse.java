package com.salon.dto.response;

import com.salon.entity.Servicio;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServicioResponse {
    private Long id;
    private String nombre;
    private String descripcion;
    private Integer duracionMinutos;
    private BigDecimal precio;
    private String imagenUrl;
    private String imagenPosicion;
    private String icono;
    private String categoriaNombre;
    private Long categoriaId;
    private boolean esNuevo;
    private boolean esPromocion;
    private BigDecimal precioPromocion;
    private LocalDate promoHasta;

    public static ServicioResponse from(Servicio s) {
        return ServicioResponse.builder()
                .id(s.getId())
                .nombre(s.getNombre())
                .descripcion(s.getDescripcion())
                .duracionMinutos(s.getDuracionMinutos())
                .precio(s.getPrecio())
                .imagenUrl(s.getImagenUrl())
                .imagenPosicion(s.getImagenPosicion())
                .icono(s.getIcono())
                .categoriaId(s.getCategoria() != null ? s.getCategoria().getId() : null)
                .categoriaNombre(s.getCategoria() != null ? s.getCategoria().getNombre() : null)
                .esNuevo(s.isEsNuevo())
                .esPromocion(s.isEsPromocion())
                .precioPromocion(s.getPrecioPromocion())
                .promoHasta(s.getPromoHasta())
                .build();
    }
}
