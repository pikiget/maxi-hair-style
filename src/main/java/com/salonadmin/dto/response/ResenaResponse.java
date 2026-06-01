package com.salonadmin.dto.response;

import com.salonadmin.entity.Resena;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResenaResponse {
    private Long id;
    private String usuarioNombre;
    private String usuarioEmail;
    private String tipo;
    private String productoNombre;
    private String servicioNombre;
    private Integer calificacion;
    private String comentario;
    private boolean activo;
    private LocalDateTime createdAt;

    public static ResenaResponse from(Resena r) {
        return ResenaResponse.builder()
                .id(r.getId())
                .usuarioNombre(r.getUsuario() != null ? r.getUsuario().getNombre() : "—")
                .usuarioEmail(r.getUsuario() != null ? r.getUsuario().getEmail() : "—")
                .tipo(r.getTipo())
                .productoNombre(r.getProducto() != null ? r.getProducto().getNombre() : null)
                .servicioNombre(r.getServicio() != null ? r.getServicio().getNombre() : null)
                .calificacion(r.getCalificacion())
                .comentario(r.getComentario())
                .activo(r.isActivo())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
