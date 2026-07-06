package com.salon.dto.response;

import com.salon.entity.QuizResultado;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class QuizResponse {
    private Long id;
    private String paraQuien;
    private String nombreDestinatario;
    private String textura;
    private String cuero;
    private String estado;
    private String soluciones;
    private Integer totalRecomendados;
    private LocalDateTime createdAt;

    public static QuizResponse from(QuizResultado q) {
        return QuizResponse.builder()
                .id(q.getId())
                .paraQuien(q.getParaQuien() != null ? q.getParaQuien().name() : null)
                .nombreDestinatario(q.getNombreDestinatario())
                .textura(q.getTextura())
                .cuero(q.getCuero())
                .estado(q.getEstado())
                .soluciones(q.getSoluciones())
                .totalRecomendados(q.getTotalRecomendados())
                .createdAt(q.getCreatedAt())
                .build();
    }
}
