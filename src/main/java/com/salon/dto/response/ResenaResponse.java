package com.salon.dto.response;

import com.salon.entity.Resena;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResenaResponse {
    private Long id;
    private String usuarioNombre;
    private Integer calificacion;
    private String comentario;
    private LocalDateTime createdAt;

    public static ResenaResponse from(Resena r) {
        return ResenaResponse.builder()
                .id(r.getId())
                .usuarioNombre(r.getUsuario().getNombre())
                .calificacion(r.getCalificacion())
                .comentario(r.getComentario())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
