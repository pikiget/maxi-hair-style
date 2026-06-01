package com.salonadmin.dto.response;

import com.salonadmin.entity.Especialista;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EspecialistaResponse {
    private Long id;
    private String nombre;
    private String apellido;
    private String email;
    private String fotoPerfil;
    private String imagenUrl;
    private String bio;
    private Integer experienciaAnios;
    private List<String> servicios;

    public static EspecialistaResponse from(Especialista e) {
        return EspecialistaResponse.builder()
                .id(e.getId())
                .nombre(e.getUsuario().getNombre())
                .apellido(e.getUsuario().getApellido())
                .email(e.getUsuario().getEmail())
                .fotoPerfil(e.getUsuario().getFotoPerfil())
                .imagenUrl(e.getImagenUrl())
                .bio(e.getBio())
                .experienciaAnios(e.getExperienciaAnios())
                .servicios(e.getServicios() != null
                    ? e.getServicios().stream().map(es -> es.getServicio().getNombre()).toList()
                    : List.of())
                .build();
    }
}
