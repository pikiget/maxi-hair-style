package com.salonadmin.service.interfaces;

import com.salonadmin.dto.request.LoginRequest;
import com.salonadmin.dto.request.RegisterRequest;
import com.salonadmin.dto.request.UpdatePerfilRequest;
import com.salonadmin.dto.response.AuthResponse;
import com.salonadmin.dto.response.UsuarioResponse;

public interface IAuthService {
    AuthResponse login(LoginRequest request);
    AuthResponse register(RegisterRequest request);
    UsuarioResponse obtenerPerfil(String email);
    UsuarioResponse actualizarPerfil(UpdatePerfilRequest request, String email);
}
