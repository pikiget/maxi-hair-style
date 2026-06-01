package com.salon.dto.request;

import lombok.Data;

import java.util.List;

@Data
public class EspecialistaRequest {
    private Long usuarioId;
    private String bio;
    private Integer experienciaAnios;
    private List<Long> servicioIds;
    private String fotoPerfil;
}
