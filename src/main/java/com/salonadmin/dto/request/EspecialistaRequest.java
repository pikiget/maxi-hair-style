package com.salonadmin.dto.request;

import lombok.Data;

import java.util.List;

@Data
public class EspecialistaRequest {

    // --- Vinculación: usar uno u otro ---
    /** ID de usuario existente (si se vincula uno ya creado) */
    private Long usuarioId;

    // --- Creación inline de nuevo usuario ---
    private String nombre;
    private String apellido;
    private String email;
    private String telefono;
    private String password;

    // --- Datos del especialista ---
    private String bio;
    private String imagenUrl;
    private Integer experienciaAnios;
    private List<Long> servicioIds;
}
