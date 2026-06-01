package com.salon.service.interfaces;

import com.salon.dto.request.*;
import com.salon.dto.response.ApiResponse;
import com.salon.dto.response.AuthResponse;
import com.salon.dto.response.UsuarioResponse;

public interface IAuthService {
    AuthResponse login(LoginRequest request);
    AuthResponse register(RegisterRequest request);
    UsuarioResponse obtenerPerfil(String email);
    UsuarioResponse actualizarPerfil(UpdatePerfilRequest request, String email);

    // Password reset
    ApiResponse<Void> solicitarRecuperacion(ForgotPasswordRequest request);
    ApiResponse<Void> verificarCodigo(VerifyCodeRequest request);
    ApiResponse<Void> resetearPassword(ResetPasswordRequest request);
}
