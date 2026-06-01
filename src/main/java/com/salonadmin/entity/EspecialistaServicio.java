package com.salonadmin.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tb_especialista_servicio",
       uniqueConstraints = @UniqueConstraint(columnNames = {"especialista_id", "servicio_id"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class EspecialistaServicio {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "especialista_id", nullable = false)
    private Especialista especialista;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "servicio_id", nullable = false)
    private Servicio servicio;
}
