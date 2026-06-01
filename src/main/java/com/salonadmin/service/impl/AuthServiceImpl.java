package com.salonadmin.service.impl;

import com.salonadmin.dto.request.LoginRequest;
import com.salonadmin.dto.request.RegisterRequest;
import com.salonadmin.dto.request.UpdatePerfilRequest;
import com.salonadmin.dto.response.AuthResponse;
import com.salonadmin.dto.response.UsuarioResponse;
import com.salonadmin.entity.Usuario;
import com.salonadmin.enums.AccionAuditoria;
import com.salonadmin.enums.Rol;
import com.salonadmin.exception.ResourceNotFoundException;
import com.salonadmin.repository.UsuarioRepository;
import com.salonadmin.security.JwtTokenProvider;
import com.salonadmin.service.interfaces.IAuditoriaService;
import com.salonadmin.service.interfaces.IAuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthServiceImpl implements IAuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final IAuditoriaService auditoriaService;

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
}
