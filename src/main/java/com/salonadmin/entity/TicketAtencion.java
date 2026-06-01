package com.salonadmin.entity;

import com.salonadmin.enums.EstadoTicket;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "tb_ticket_atencion")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TicketAtencion {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 25, unique = true)
    private String codigo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cita_id", nullable = false)
    private Cita cita;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pedido_id")
    private Pedido pedido;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private EstadoTicket estado = EstadoTicket.ABIERTO;

    @Column(columnDefinition = "TEXT")
    private String notas;

    @Column(name = "monto_cobrado", precision = 10, scale = 2)
    private BigDecimal montoCobrado;

    @Builder.Default
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Builder.Default
    @OneToMany(mappedBy = "ticket", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<TicketServicio> servicios = new ArrayList<>();

    @Transient
    public long getServiciosCompletados() {
        return servicios.stream().filter(TicketServicio::isCompletado).count();
    }
}
