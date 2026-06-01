package com.salon.dto.response;

import com.salon.entity.Especialista;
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
    private String bio;
    private Integer experienciaAnios;
    private List<String> servicios;

    public static EspecialistaResponse from(Especialista e) {
        return EspecialistaResponse.builder()
                .id(e.getId())
                .nombre(e.getUsuario().getNombre())
                .apellido(e.getUsuario().getApellido())
                .email(e.getUsuario().getEmail())
                .fotoPerfil(resolverUrl(e.getImagenUrl()))
                .bio(e.getBio())
                .experienciaAnios(e.getExperienciaAnios())
                .servicios(e.getServicios() != null
                    ? e.getServicios().stream().map(es -> es.getServicio().getNombre()).toList()
                    : List.of())
                .build();
    }

    private static String resolverUrl(String raw) {
        if (raw == null || raw.isBlank()) return null;
        if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
        if (raw.startsWith("/uploads/")) return raw;
        String nombre = raw.replace("\\", "/");
        int idx = nombre.lastIndexOf("/");
        if (idx >= 0) nombre = nombre.substring(idx + 1);
        return "/uploads/" + nombre;
    }
}
