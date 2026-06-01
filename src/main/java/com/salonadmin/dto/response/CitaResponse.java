package com.salonadmin.dto.response;

import com.salonadmin.entity.Cita;
import com.salonadmin.enums.EstadoCita;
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
                .especialistaNombre(c.getEspecialista().getUsuario().getNombre() + " " + c.getEspecialista().getUsuario().getApellido())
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
