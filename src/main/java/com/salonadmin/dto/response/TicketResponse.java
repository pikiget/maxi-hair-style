package com.salonadmin.dto.response;

import com.salonadmin.entity.TicketAtencion;
import com.salonadmin.entity.TicketServicio;
import com.salonadmin.enums.EstadoTicket;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TicketResponse {
    private Long id;
    private String codigo;
    private EstadoTicket estado;
    private String notas;
    private BigDecimal montoCobrado;
    private LocalDateTime createdAt;

    // Datos de la cita
    private Long citaId;
    private String clienteNombre;
    private String especialistaNombre;
    private LocalDate fechaCita;
    private LocalTime horaInicio;
    private LocalTime horaFin;

    // Pedido vinculado
    private Long pedidoId;

    // Servicios
    private List<TicketServicioDTO> servicios;
    private long serviciosCompletados;
    private int totalServicios;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class TicketServicioDTO {
        private Long id;
        private Long servicioId;
        private String servicioNombre;
        private boolean completado;
        private String notas;

        public static TicketServicioDTO from(TicketServicio ts) {
            return TicketServicioDTO.builder()
                    .id(ts.getId())
                    .servicioId(ts.getServicio().getId())
                    .servicioNombre(ts.getServicio().getNombre())
                    .completado(ts.isCompletado())
                    .notas(ts.getNotas())
                    .build();
        }
    }

    public static TicketResponse from(TicketAtencion t) {
        List<TicketServicioDTO> serviciosDTO = t.getServicios()
                .stream().map(TicketServicioDTO::from).toList();
        return TicketResponse.builder()
                .id(t.getId())
                .codigo(t.getCodigo())
                .estado(t.getEstado())
                .notas(t.getNotas())
                .montoCobrado(t.getMontoCobrado())
                .createdAt(t.getCreatedAt())
                .citaId(t.getCita().getId())
                .clienteNombre(t.getCita().getCliente().getNombre() + " " + t.getCita().getCliente().getApellido())
                .especialistaNombre(t.getCita().getEspecialista().getUsuario().getNombre()
                        + " " + t.getCita().getEspecialista().getUsuario().getApellido())
                .fechaCita(t.getCita().getFechaCita())
                .horaInicio(t.getCita().getHoraInicio())
                .horaFin(t.getCita().getHoraFin())
                .pedidoId(t.getPedido() != null ? t.getPedido().getId() : null)
                .servicios(serviciosDTO)
                .serviciosCompletados(t.getServiciosCompletados())
                .totalServicios(serviciosDTO.size())
                .build();
    }
}
