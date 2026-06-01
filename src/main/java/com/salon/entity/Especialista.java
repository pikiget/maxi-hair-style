package com.salon.entity;

import com.salon.entity.base.BaseAuditEntity;
import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Table(name = "tb_especialista")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Especialista extends BaseAuditEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id", unique = true, nullable = false)
    private Usuario usuario;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Builder.Default
    @Column(name = "experiencia_anios")
    private Integer experienciaAnios = 0;

    @Builder.Default
    @Column(nullable = false)
    private boolean activo = true;

    @OneToMany(mappedBy = "especialista", cascade = CascadeType.ALL)
    private List<EspecialistaServicio> servicios;

    @OneToMany(mappedBy = "especialista", cascade = CascadeType.ALL)
    private List<HorarioDisponible> horarios;

    @OneToMany(mappedBy = "especialista")
    private List<Cita> citas;

 // Después del campo "bio", agrega:
    @Column(name = "imagen_url", length = 255)
    private String imagenUrl;
}
