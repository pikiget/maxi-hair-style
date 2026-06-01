package com.salon.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Table(name = "tb_categoria_servicio")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CategoriaServicio {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(columnDefinition = "TEXT")
    private String descripcion;

    @Builder.Default
    @Column(nullable = false)
    private boolean activo = true;

    @OneToMany(mappedBy = "categoria")
    private List<Servicio> servicios;
}
