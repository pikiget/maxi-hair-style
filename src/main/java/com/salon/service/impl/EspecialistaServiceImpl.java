package com.salon.service.impl;

import com.salon.dto.request.EspecialistaRequest;
import com.salon.dto.request.HorarioRequest;
import com.salon.dto.response.EspecialistaResponse;
import com.salon.entity.*;
import com.salon.exception.ResourceNotFoundException;
import com.salon.repository.*;
import com.salon.service.interfaces.IEspecialistaService;
import lombok.RequiredArgsConstructor;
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
    	Especialista esp = especialistaRepository.findByIdWithUsuario(id)
    	        .orElseThrow(() -> new ResourceNotFoundException("Especialista no encontrado"));
        return EspecialistaResponse.from(esp);
    }

    @Override
    public EspecialistaResponse crear(EspecialistaRequest request) {
        Usuario usuario = usuarioRepository.findById(request.getUsuarioId())
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        // Guardar foto de perfil si viene en el request
        if (request.getFotoPerfil() != null && !request.getFotoPerfil().isBlank()) {
            usuario.setFotoPerfil(request.getFotoPerfil());
            usuarioRepository.save(usuario);
        }

        Especialista especialista = Especialista.builder()
                .usuario(usuario)
                .bio(request.getBio())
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
        esp.setExperienciaAnios(request.getExperienciaAnios());

        // Actualizar foto de perfil si viene en el request
        if (request.getFotoPerfil() != null && !request.getFotoPerfil().isBlank()) {
            esp.getUsuario().setFotoPerfil(request.getFotoPerfil());
            usuarioRepository.save(esp.getUsuario());
        }

        // Actualizar servicios
        if (request.getServicioIds() != null) {
            espServRepository.deleteByEspecialistaId(id);
            for (Long servicioId : request.getServicioIds()) {
                Servicio servicio = servicioRepository.findById(servicioId)
                        .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado: " + servicioId));
                espServRepository.save(EspecialistaServicio.builder()
                        .especialista(esp).servicio(servicio).build());
            }
        }

        return EspecialistaResponse.from(especialistaRepository.save(esp));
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
