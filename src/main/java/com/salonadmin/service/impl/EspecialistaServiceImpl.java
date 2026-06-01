package com.salonadmin.service.impl;

import com.salonadmin.dto.request.EspecialistaRequest;
import com.salonadmin.dto.request.HorarioRequest;
import com.salonadmin.dto.response.EspecialistaResponse;
import com.salonadmin.entity.*;
import com.salonadmin.enums.Rol;
import com.salonadmin.exception.ResourceNotFoundException;
import com.salonadmin.repository.*;
import com.salonadmin.service.interfaces.IEspecialistaService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class EspecialistaServiceImpl implements IEspecialistaService {

    private final EspecialistaRepository especialistaRepository;
    private final UsuarioRepository usuarioRepository;
    private final ServicioRepository servicioRepository;
    private final EspecialistaServicioRepository espServRepository;
    private final HorarioDisponibleRepository horarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public List<EspecialistaResponse> listarActivos() {
        return especialistaRepository.findByActivoTrue().stream()
                .map(EspecialistaResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<EspecialistaResponse> listarPorServicio(Long servicioId) {
        return especialistaRepository.findByServicioId(servicioId).stream()
                .map(EspecialistaResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public EspecialistaResponse obtenerPorId(Long id) {
        Especialista esp = especialistaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Especialista no encontrado"));
        return EspecialistaResponse.from(esp);
    }

    @Override
    public EspecialistaResponse crear(EspecialistaRequest request) {
        Usuario usuario;

        if (request.getUsuarioId() != null) {
            // Vincular usuario existente
            usuario = usuarioRepository.findById(request.getUsuarioId())
                    .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
        } else {
            // Crear nuevo usuario inline
            if (request.getNombre() == null || request.getEmail() == null || request.getPassword() == null) {
                throw new IllegalArgumentException("Nombre, email y contraseña son obligatorios para crear un nuevo usuario");
            }
            if (usuarioRepository.findByEmail(request.getEmail()).isPresent()) {
                throw new IllegalArgumentException("Ya existe un usuario con ese email");
            }
            usuario = Usuario.builder()
                    .nombre(request.getNombre())
                    .apellido(request.getApellido() != null ? request.getApellido() : "")
                    .email(request.getEmail())
                    .telefono(request.getTelefono())
                    .password(passwordEncoder.encode(request.getPassword()))
                    .rol(Rol.ESPECIALISTA)
                    .activo(true)
                    .build();
            usuario = usuarioRepository.save(usuario);
        }

        Especialista especialista = Especialista.builder()
                .usuario(usuario)
                .bio(request.getBio())
                .imagenUrl(request.getImagenUrl())
                .experienciaAnios(request.getExperienciaAnios())
                .activo(true)
                .build();

        Especialista guardado = especialistaRepository.save(especialista);

        // Asignar servicios
        if (request.getServicioIds() != null) {
            for (Long servicioId : request.getServicioIds()) {
                Servicio servicio = servicioRepository.findById(servicioId)
                        .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado: " + servicioId));
                EspecialistaServicio es = EspecialistaServicio.builder()
                        .especialista(guardado)
                        .servicio(servicio)
                        .build();
                espServRepository.save(es);
            }
        }

        return EspecialistaResponse.from(especialistaRepository.findById(guardado.getId()).get());
    }

    @Override
    public EspecialistaResponse actualizar(Long id, EspecialistaRequest request) {
        Especialista esp = especialistaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Especialista no encontrado"));

        esp.setBio(request.getBio());
        esp.setImagenUrl(request.getImagenUrl());
        esp.setExperienciaAnios(request.getExperienciaAnios());

        // Guardar cambios base y hacer flush antes del delete para evitar conflictos
        especialistaRepository.save(esp);
        especialistaRepository.flush();

        // Actualizar servicios
        if (request.getServicioIds() != null) {
            espServRepository.deleteByEspecialistaId(id);
            espServRepository.flush();
            for (Long servicioId : request.getServicioIds()) {
                Servicio servicio = servicioRepository.findById(servicioId)
                        .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado: " + servicioId));
                espServRepository.save(EspecialistaServicio.builder()
                        .especialista(esp).servicio(servicio).build());
            }
            espServRepository.flush();
        }

        // Recargar entidad para evitar LazyInitializationException al mapear servicios
        Especialista actualizado = especialistaRepository.findById(id).orElseThrow();
        actualizado.getServicios().size(); // inicializar coleccion lazy dentro de la transaccion
        return EspecialistaResponse.from(actualizado);
    }

    @Override
    public void agregarHorario(Long especialistaId, HorarioRequest request) {
        Especialista esp = especialistaRepository.findById(especialistaId)
                .orElseThrow(() -> new ResourceNotFoundException("Especialista no encontrado"));

        HorarioDisponible horario = HorarioDisponible.builder()
                .especialista(esp)
                .diaSemana(request.getDiaSemana())
                .horaInicio(request.getHoraInicio())
                .horaFin(request.getHoraFin())
                .activo(true)
                .build();
        horarioRepository.save(horario);
    }
}