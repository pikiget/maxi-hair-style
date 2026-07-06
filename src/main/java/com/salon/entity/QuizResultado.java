package com.salon.entity;

import com.salon.entity.base.BaseAuditEntity;
import com.salon.enums.ParaQuien;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tb_quiz_resultado")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class QuizResultado extends BaseAuditEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(name = "para_quien", nullable = false, length = 10)
    private ParaQuien paraQuien = ParaQuien.MI;

    /** Nombre del destinatario cuando el quiz es para otra persona */
    @Column(name = "nombre_destinatario", length = 100)
    private String nombreDestinatario;

    @Column(length = 30)
    private String textura;

    @Column(length = 30)
    private String cuero;

    @Column(length = 30)
    private String estado;

    /** CSV de soluciones buscadas */
    @Column(length = 200)
    private String soluciones;

    /** CSV de IDs de productos recomendados */
    @Column(name = "productos_recomendados", length = 255)
    private String productosRecomendados;

    @Builder.Default
    @Column(name = "total_recomendados", nullable = false)
    private Integer totalRecomendados = 0;
}
