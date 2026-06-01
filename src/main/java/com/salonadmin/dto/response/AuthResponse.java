package com.salonadmin.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String tipo;
    private String email;
    private String nombreCompleto;
    private String rol;

    public static AuthResponse of(String token, String email, String nombre, String apellido, String rol) {
        return AuthResponse.builder()
                .token(token)
                .tipo("Bearer")
                .email(email)
                .nombreCompleto(nombre + " " + apellido)
                .rol(rol)
                .build();
    }
}
