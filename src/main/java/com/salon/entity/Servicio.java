package com.salon.entity;

import com.salon.entity.base.BaseAuditEntity;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "tb_servicio")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Servicio extends BaseAuditEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String nombre;

    @Column(columnDefinition = "TEXT")
    private String descripcion;

    @Column(name = "duracion_minutos", nullable = false)
    private Integer duracionMinutos;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal precio;

    @Column(name = "imagen_url", length = 500)
    private String imagenUrl;

    /** Posición focal CSS para object-position (ej: "50% 30%"). Nulo = center */
    @Column(name = "imagen_posicion", length = 30)
    private String imagenPosicion;

    @Column(name = "icono", length = 100)
    private String icono;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categoria_id")
    private CategoriaServicio categoria;

    @Builder.Default
    @Column(nullable = false)
    private boolean activo = true;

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

    @OneToMany(mappedBy = "servicio")
    private List<EspecialistaServicio> especialistas;

    @OneToMany(mappedBy = "servicio")
    private List<Cita> citas;
}
