package com.salon.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import com.salon.entity.base.BaseAuditEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tb_producto")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Producto extends BaseAuditEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, length = 100)
    private String sku;

    @Column(nullable = false, length = 200)
    private String nombre;

    @Column(length = 100)
    private String marca;

    @Column(columnDefinition = "TEXT")
    private String descripcion;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal precio;

    @Builder.Default
    @Column(name = "stock_actual", nullable = false)
    private Integer stockActual = 0;

    @Builder.Default
    @Column(name = "stock_minimo", nullable = false)
    private Integer stockMinimo = 5;

    @Column(name = "imagen_url")
    private String imagenUrl;

    /** Posición focal CSS para object-position (ej: "50% 30%"). Nulo = center */
    @Column(name = "imagen_posicion", length = 20)
    private String imagenPosicion;

    /** Ficha técnica en formato JSON: [{"clave":"...","valor":"..."}] */
    @Column(name = "ficha_tecnica", columnDefinition = "TEXT")
    private String fichaTecnica;

    @Builder.Default
    @Column(nullable = false)
    private boolean deleted = false;
    
    @Builder.Default
    @Column(nullable = false)
    private boolean activo = true;

    @Builder.Default
    @Column(name = "es_combo", nullable = false)
    private boolean esCombo = false;

    @Builder.Default
    @Column(name = "es_nuevo", nullable = false)
    private boolean esNuevo = false;

    @Builder.Default
    @Column(name = "es_promocion", nullable = false)
    private boolean esPromocion = false;

    @Column(name = "precio_promocion", precision = 10, scale = 2)
    private BigDecimal precioPromocion;

    @Column(name = "promo_hasta")
    private LocalDate promoHasta;

    /** Quiz capilar — CSV de valores aplicables */
    @Column(name = "quiz_texturas", length = 150)
    private String quizTexturas;

    @Column(name = "quiz_cueros", length = 150)
    private String quizCueros;

    @Column(name = "quiz_estados", length = 150)
    private String quizEstados;

    @Column(name = "quiz_soluciones", length = 200)
    private String quizSoluciones;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categoria_id")
    private CategoriaProducto categoria;

    @OneToMany(mappedBy = "producto")
    private List<MovimientoStock> movimientos;

    @Transient
    public boolean isStockBajo() {
        return stockActual <= stockMinimo;
    }
}
