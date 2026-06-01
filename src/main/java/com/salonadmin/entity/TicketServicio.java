package com.salonadmin.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tb_ticket_servicio")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TicketServicio {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ticket_id", nullable = false)
    private TicketAtencion ticket;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "servicio_id", nullable = false)
    private Servicio servicio;

    @Builder.Default
    @Column(nullable = false)
    private boolean completado = false;

    @Column(length = 255)
    private String notas;
}
