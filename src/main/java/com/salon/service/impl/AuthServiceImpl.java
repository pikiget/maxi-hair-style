package com.salon.service.impl;

import com.salon.dto.request.*;
import com.salon.dto.response.ApiResponse;
import com.salon.dto.response.AuthResponse;
import com.salon.dto.response.UsuarioResponse;
import com.salon.entity.PasswordResetToken;
import com.salon.entity.Usuario;
import com.salon.enums.AccionAuditoria;
import com.salon.enums.Rol;
import com.salon.exception.ResourceNotFoundException;
import com.salon.repository.PasswordResetTokenRepository;
import com.salon.repository.UsuarioRepository;
import com.salon.security.JwtTokenProvider;
import com.salon.service.email.EmailService;
import com.salon.service.interfaces.IAuditoriaService;
import com.salon.service.interfaces.IAuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class AuthServiceImpl implements IAuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordResetTokenRepository resetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final IAuditoriaService auditoriaService;
    private final EmailService emailService;

    private static final SecureRandom RANDOM = new SecureRandom();

    @Override
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        String token = jwtTokenProvider.generarToken(authentication);
        Usuario usuario = usuarioRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
        auditoriaService.registrar("tb_usuario", AccionAuditoria.LOGIN, usuario.getId(), null, null);
        return AuthResponse.of(token, usuario.getEmail(), usuario.getNombre(),
                usuario.getApellido(), usuario.getRol().name());
    }

    @Override
    public AuthResponse register(RegisterRequest request) {
        if (usuarioRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("El email ya está registrado");
        }
        Usuario usuario = Usuario.builder()
                .nombre(request.getNombre())
                .apellido(request.getApellido())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .telefono(request.getTelefono())
                .rol(Rol.CLIENTE)
                .activo(true)
                .build();
        Usuario guardado = usuarioRepository.save(usuario);
        String token = jwtTokenProvider.generarToken(guardado.getEmail());
        auditoriaService.registrar("tb_usuario", AccionAuditoria.CREATE, guardado.getId(), null, guardado);
        return AuthResponse.of(token, guardado.getEmail(), guardado.getNombre(),
                guardado.getApellido(), guardado.getRol().name());
    }

    @Override
    @Transactional(readOnly = true)
    public UsuarioResponse obtenerPerfil(String email) {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
        return UsuarioResponse.from(usuario);
    }

    @Override
    public UsuarioResponse actualizarPerfil(UpdatePerfilRequest request, String email) {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
        if (request.getNombre() != null) usuario.setNombre(request.getNombre());
        if (request.getApellido() != null) usuario.setApellido(request.getApellido());
        if (request.getTelefono() != null) usuario.setTelefono(request.getTelefono());
        if (request.getFotoPerfil() != null) usuario.setFotoPerfil(request.getFotoPerfil());
        return UsuarioResponse.from(usuarioRepository.save(usuario));
    }

    // ════════════════════════════════════════
    //  PASSWORD RESET
    // ════════════════════════════════════════

    @Override
    public ApiResponse<Void> solicitarRecuperacion(ForgotPasswordRequest request) {
        String email = request.getEmail().toLowerCase().trim();

        // Anti-spam: máximo 3 solicitudes por hora
        long recientes = resetTokenRepository.countRecentByEmail(email, LocalDateTime.now().minusHours(1));
        if (recientes >= 3) {
            return ApiResponse.error("Demasiadas solicitudes. Intenta en 1 hora.");
        }

        // Verificar que el usuario existe (pero no revelar si no existe)
        Usuario usuario = usuarioRepository.findByEmail(email).orElse(null);
        if (usuario == null) {
            // Responder igual para no revelar si el email existe
            return ApiResponse.success("Si el email está registrado, recibirás un código de recuperación.");
        }

        // Generar código de 6 dígitos
        String codigo = String.format("%06d", RANDOM.nextInt(1000000));

        // Guardar token
        PasswordResetToken token = PasswordResetToken.builder()
                .email(email)
                .codigo(codigo)
                .expiracion(LocalDateTime.now().plusMinutes(10))
                .usado(false)
                .intentos(0)
                .build();
        resetTokenRepository.save(token);

        // Enviar email
        emailService.enviarCodigoRecuperacion(email, usuario.getNombre(), codigo);

        log.info("Código de recuperación generado para: {}", email);
        return ApiResponse.success("Si el email está registrado, recibirás un código de recuperación.");
    }

    @Override
    public ApiResponse<Void> verificarCodigo(VerifyCodeRequest request) {
        String email = request.getEmail().toLowerCase().trim();

        PasswordResetToken token = resetTokenRepository
                .findByEmailAndCodigoAndUsadoFalse(email, request.getCodigo())
                .orElse(null);

        if (token == null) {
            return ApiResponse.error("Código inválido o expirado.");
        }

        if (token.isExpirado()) {
            return ApiResponse.error("El código ha expirado. Solicita uno nuevo.");
        }

        // Incrementar intentos
        token.setIntentos(token.getIntentos() + 1);
        if (token.getIntentos() > 5) {
            token.setUsado(true); // Bloquear después de 5 intentos
            resetTokenRepository.save(token);
            return ApiResponse.error("Demasiados intentos. Solicita un nuevo código.");
        }

        resetTokenRepository.save(token);
        return ApiResponse.success("Código válido.");
    }

    @Override
    public ApiResponse<Void> resetearPassword(ResetPasswordRequest request) {
        String email = request.getEmail().toLowerCase().trim();

        PasswordResetToken token = resetTokenRepository
                .findByEmailAndCodigoAndUsadoFalse(email, request.getCodigo())
                .orElse(null);

        if (token == null || token.isExpirado()) {
            return ApiResponse.error("Código inválido o expirado.");
        }

        // Buscar usuario
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        // Cambiar contraseña
        usuario.setPassword(passwordEncoder.encode(request.getNuevaPassword()));
        usuarioRepository.save(usuario);

        // Marcar token como usado
        token.setUsado(true);
        resetTokenRepository.save(token);

        // Auditoría
        auditoriaService.registrar("tb_usuario", AccionAuditoria.UPDATE, usuario.getId(),
                "password_reset", "Password changed via email code");

        log.info("Contraseña restablecida para: {}", email);
        return ApiResponse.success("Contraseña actualizada correctamente.");
    }
}
