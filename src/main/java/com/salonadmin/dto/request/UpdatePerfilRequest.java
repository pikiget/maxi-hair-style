package com.salonadmin.dto.request;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdatePerfilRequest {
    @Size(max = 100)
    private String nombre;

    @Size(max = 100)
    private String apellido;

    @Size(max = 20)
    private String telefono;

    private String fotoPerfil;
}
