package com.salon.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.salon.entity.Auditoria;
import com.salon.entity.Usuario;
import com.salon.enums.AccionAuditoria;
import com.salon.repository.AuditoriaRepository;
import com.salon.repository.UsuarioRepository;
import com.salon.service.interfaces.IAuditoriaService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditoriaServiceImpl implements IAuditoriaService {

    private final AuditoriaRepository auditoriaRepository;
    private final UsuarioRepository usuarioRepository;
    private final ObjectMapper objectMapper;

    @Override
    public void registrar(String tabla, AccionAuditoria accion, Long idRegistro,
                          Object valorAnterior, Object valorNuevo) {
        try {
            String email = SecurityContextHolder.getContext().getAuthentication() != null
                    ? SecurityContextHolder.getContext().getAuthentication().getName()
                    : null;

            Usuario usuario = email != null
                    ? usuarioRepository.findByEmail(email).orElse(null)
                    : null;

            Auditoria auditoria = Auditoria.builder()
                    .tablaAfectada(tabla)
                    .accion(accion)
                    .idRegistro(idRegistro)
                    .valorAnterior(valorAnterior != null ? objectMapper.writeValueAsString(valorAnterior) : null)
                    .valorNuevo(valorNuevo != null ? objectMapper.writeValueAsString(valorNuevo) : null)
                    .usuario(usuario)
                    .fecha(LocalDateTime.now())
                    .build();

            auditoriaRepository.save(auditoria);
        } catch (Throwable e) {
            log.error("Error registrando auditoría: {}", e.getMessage());
        }
    }
}
