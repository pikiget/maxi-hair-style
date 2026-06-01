package com.salon.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ResenaRequest {

    @NotBlank(message = "El tipo es obligatorio")
    private String tipo; // PRODUCTO | SERVICIO

    private Long productoId;
    private Long servicioId;
    private Long pedidoId;
    private Long citaId;

    @NotNull(message = "La calificación es obligatoria")
    @Min(value = 1, message = "Mínimo 1 estrella")
    @Max(value = 5, message = "Máximo 5 estrellas")
    private Integer calificacion;

    @NotBlank(message = "El comentario es obligatorio")
    @Size(max = 1000, message = "Máximo 1000 caracteres")
    private String comentario;
}
