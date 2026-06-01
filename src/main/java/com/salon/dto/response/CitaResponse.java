package com.salon.dto.response;

import com.salon.entity.Cita;
import com.salon.enums.EstadoCita;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CitaResponse {
    private Long id;
    private String clienteNombre;
    private String especialistaNombre;
    private Long servicioId;
    private String servicioNombre;
    private LocalDate fechaCita;
    private LocalTime horaInicio;
    private LocalTime horaFin;
    private EstadoCita estado;
    private String notas;
    private BigDecimal precioCobrado;

    public static CitaResponse from(Cita c) {
        return CitaResponse.builder()
                .id(c.getId())
                .clienteNombre(c.getCliente().getNombre() + " " + c.getCliente().getApellido())
                .especialistaNombre(c.getEspecialista() != null && c.getEspecialista().getUsuario() != null
                        ? c.getEspecialista().getUsuario().getNombre() + " " + c.getEspecialista().getUsuario().getApellido()
                        : "Por asignar")
                .servicioId(c.getServicio().getId())
                .servicioNombre(c.getServicio().getNombre())
                .fechaCita(c.getFechaCita())
                .horaInicio(c.getHoraInicio())
                .horaFin(c.getHoraFin())
                .estado(c.getEstado())
                .notas(c.getNotas())
                .precioCobrado(c.getPrecioCobrado())
                .build();
    }
}
