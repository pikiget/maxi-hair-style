package com.salon.dto.response;

import com.salon.entity.Producto;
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
public class ProductoResponse {
    private Long id;
    private String sku;
    private String nombre;
    private String marca;
    private String descripcion;
    private BigDecimal precio;
    private Integer stockActual;
    private Integer stockMinimo;
    private String imagenUrl;
    private String imagenPosicion;
    private String fichaTecnica;
    private String categoriaNombre;
    private Long categoriaId;
    private boolean activo;
    private boolean stockBajo;
    private boolean esCombo;
    private boolean esNuevo;
    private boolean esPromocion;
    private BigDecimal precioPromocion;
    private LocalDate promoHasta;
    private String quizTexturas;
    private String quizCueros;
    private String quizEstados;
    private String quizSoluciones;

    public static ProductoResponse from(Producto p) {
        return ProductoResponse.builder()
                .id(p.getId())
                .sku(p.getSku())
                .nombre(p.getNombre())
                .marca(p.getMarca())
                .descripcion(p.getDescripcion())
                .precio(p.getPrecio())
                .stockActual(p.getStockActual())
                .stockMinimo(p.getStockMinimo())
                .imagenUrl(resolverUrl(p.getImagenUrl()))
                .imagenPosicion(p.getImagenPosicion())
                .fichaTecnica(p.getFichaTecnica())
                .categoriaId(p.getCategoria() != null ? p.getCategoria().getId() : null)
                .categoriaNombre(p.getCategoria() != null ? p.getCategoria().getNombre() : null)
                .activo(p.isActivo())
                .stockBajo(p.isStockBajo())
                .esCombo(p.isEsCombo())
                .esNuevo(p.isEsNuevo())
                .esPromocion(p.isEsPromocion())
                .precioPromocion(p.getPrecioPromocion())
                .promoHasta(p.getPromoHasta())
                .quizTexturas(p.getQuizTexturas())
                .quizCueros(p.getQuizCueros())
                .quizEstados(p.getQuizEstados())
                .quizSoluciones(p.getQuizSoluciones())
                .build();
    }

    /**
     * Convierte cualquier forma de ruta guardada en la BD
     * a una URL web accesible desde el navegador.
     *
     * Casos que maneja:
     *   null                          → null
     *   "producto-1.jpg"              → "/uploads/producto-1.jpg"
     *   "/uploads/producto-1.jpg"     → "/uploads/producto-1.jpg"  (ya ok)
     *   "C:/Salon/uploads/img.jpg"    → "/uploads/img.jpg"
     *   "/root/Salon/uploads/img.jpg" → "/uploads/img.jpg"
     *   "https://..."                 → "https://..."  (URL externa, sin tocar)
     */
    private static String resolverUrl(String raw) {
        if (raw == null || raw.isBlank()) return null;

        // URL externa — no tocar
        if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;

        // Ya es una ruta web correcta
        if (raw.startsWith("/uploads/")) return raw;

        // Ruta absoluta del disco (Windows o Linux) — extraer solo el nombre
        // Ejemplos: C:/Salon/uploads/img.jpg  o  /root/Salon/uploads/img.jpg
        String nombreArchivo = raw.replace("\\", "/");
        int idx = nombreArchivo.lastIndexOf("/");
        if (idx >= 0) {
            nombreArchivo = nombreArchivo.substring(idx + 1);
        }

        return "/uploads/" + nombreArchivo;
    }
}
