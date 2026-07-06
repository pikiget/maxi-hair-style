package com.salon.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "tb_hero_media")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class HeroMedia {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 10)
    private String tipo; // IMAGE o VIDEO

    @Column(name = "url", nullable = false, length = 500)
    private String url;

    @Column(name = "titulo", length = 200)
    private String titulo;

    @Builder.Default
    @Column(nullable = false)
    private boolean activo = true;

    @Builder.Default
    @Column(nullable = false)
    private int orden = 0;

    @Column(name = "categoria_id")
    private Long categoriaId;

    @Column(name = "categoria_tipo", length = 20)
    private String categoriaTipo;

    @Column(name = "categoria_nombre", length = 200)
    private String categoriaNombre;

    @Column(name = "cta_texto", length = 100)
    private String ctaTexto;

    @Builder.Default
    @Column(name = "imagen_posicion", length = 30)
    private String imagenPosicion = "50% 50%";

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() { createdAt = LocalDateTime.now(); }
}
