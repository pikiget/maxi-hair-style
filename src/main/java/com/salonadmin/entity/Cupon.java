package com.salonadmin.entity;

import com.salonadmin.enums.TipoCupon;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "tb_cupon")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Cupon {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50, unique = true)
    private String codigo;

    @Column(length = 200)
    private String descripcion;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TipoCupon tipo;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal valor;

    @Builder.Default
    @Column(name = "minimo_compra", precision = 10, scale = 2)
    private BigDecimal minimoCompra = BigDecimal.ZERO;

    @Column(name = "maximo_descuento", precision = 10, scale = 2)
    private BigDecimal maximoDescuento;

    @Builder.Default
    @Column(name = "uso_limite")
    private Integer usoLimite = 1;

    @Builder.Default
    @Column(name = "uso_actual")
    private Integer usoActual = 0;

    @Builder.Default
    @Column(nullable = false)
    private boolean activo = true;

    @Column(name = "fecha_inicio")
    private LocalDate fechaInicio;

    @Column(name = "fecha_fin")
    private LocalDate fechaFin;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "created_by", length = 100)
    private String createdBy;

    @Transient
    public boolean isVigente() {
        LocalDate hoy = LocalDate.now();
        if (!activo) return false;
        if (usoLimite > 0 && usoActual >= usoLimite) return false;
        if (fechaInicio != null && hoy.isBefore(fechaInicio)) return false;
        if (fechaFin != null && hoy.isAfter(fechaFin)) return false;
        return true;
    }
}
