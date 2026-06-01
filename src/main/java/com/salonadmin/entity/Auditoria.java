package com.salonadmin.entity;

import java.time.LocalDateTime;

import com.salonadmin.enums.AccionAuditoria;

import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name = "tb_auditoria")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Auditoria {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tabla_afectada", nullable = false, length = 100)
    private String tablaAfectada;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AccionAuditoria accion;

    @Column(name = "id_registro")
    private Long idRegistro;

    @Column(name = "valor_anterior", columnDefinition = "JSON")
    private String valorAnterior;

    @Column(name = "valor_nuevo", columnDefinition = "JSON")
    private String valorNuevo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @Column(name = "ip_address", length = 45)
    private String ipAddress;

    @Builder.Default
    @Column(nullable = false)
    private LocalDateTime fecha = LocalDateTime.now();
}
