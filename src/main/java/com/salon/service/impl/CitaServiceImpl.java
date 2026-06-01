package com.salon.service.impl;

import com.salon.dto.request.CitaRequest;
import com.salon.dto.response.CitaResponse;
import com.salon.entity.*;
import com.salon.enums.AccionAuditoria;
import com.salon.enums.DiaSemana;
import com.salon.enums.EstadoCita;
import com.salon.exception.CitaConflictoException;
import com.salon.exception.ResourceNotFoundException;
import com.salon.repository.*;
import com.salon.service.interfaces.IAuditoriaService;
import com.salon.service.interfaces.ICitaService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CitaServiceImpl implements ICitaService {

    private final CitaRepository citaRepository;
    private final UsuarioRepository usuarioRepository;
    private final EspecialistaRepository especialistaRepository;
    private final ServicioRepository servicioRepository;
    private final HorarioDisponibleRepository horarioRepository;
    private final IAuditoriaService auditoriaService;

    @Override
    public CitaResponse crearCita(CitaRequest request, String emailCliente) {
        Usuario cliente = usuarioRepository.findByEmail(emailCliente)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        Servicio servicio = servicioRepository.findById(request.getServicioId())
                .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado"));

        // Si no se especifica especialista, tomar el primero activo (JOIN FETCH usuario cargado)
        Especialista especialista;
        if (request.getEspecialistaId() != null) {
            especialista = especialistaRepository.findByIdWithUsuario(request.getEspecialistaId())
                    .orElseThrow(() -> new ResourceNotFoundException("Especialista no encontrado"));
        } else {
            especialista = especialistaRepository.findByActivoTrue()
                    .stream().findFirst()
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "No hay especialistas disponibles. Crea uno desde el admin."));
        }

        LocalTime horaFin = request.getHoraInicio()
                .plusMinutes(servicio.getDuracionMinutos());

        boolean hayConflicto = citaRepository.existeConflictoHorario(
                especialista.getId(), request.getFechaCita(),
                request.getHoraInicio(), horaFin
        );
        if (hayConflicto) {
            throw new CitaConflictoException("El horario seleccionado no está disponible. Por favor elige otro.");
        }

        Cita cita = Cita.builder()
                .cliente(cliente)
                .especialista(especialista)
                .servicio(servicio)
                .fechaCita(request.getFechaCita())
                .horaInicio(request.getHoraInicio())
                .horaFin(horaFin)
                .estado(EstadoCita.PENDIENTE)
                .precioCobrado(servicio.getPrecio())
                .notas(request.getNotas())
                .build();

        Cita guardada = citaRepository.save(cita);
        auditoriaService.registrar("tb_cita", AccionAuditoria.CREATE, guardada.getId(), null,
                "Cita creada: servicio=" + servicio.getNombre()
                + ", fecha=" + guardada.getFechaCita()
                + ", hora=" + guardada.getHoraInicio());

        return CitaResponse.from(guardada);
    }

    @Override
    public CitaResponse cambiarEstado(Long id, EstadoCita nuevoEstado) {
        Cita cita = citaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cita no encontrada"));

        String valorAnterior = cita.getEstado().name();
        cita.setEstado(nuevoEstado);
        Cita actualizada = citaRepository.save(cita);

        auditoriaService.registrar("tb_cita", AccionAuditoria.UPDATE, id, valorAnterior, nuevoEstado);
        return CitaResponse.from(actualizada);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CitaResponse> obtenerCitasCliente(String email) {
        Usuario cliente = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
        return citaRepository.findByClienteIdOrderByFechaCitaDesc(cliente.getId())
                .stream().map(CitaResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CitaResponse> obtenerCitasEspecialista(Long especialistaId, LocalDate fecha) {
        return citaRepository.findByEspecialistaIdAndFechaCita(especialistaId, fecha)
                .stream().map(CitaResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<LocalTime> obtenerHorasDisponibles(Long especialistaId, LocalDate fecha, Long servicioId) {
        if (!especialistaRepository.existsById(especialistaId)) {
            throw new ResourceNotFoundException("Especialista no encontrado");
        }

        Servicio servicio = servicioRepository.findById(servicioId)
                .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado"));

        // Obtener día de la semana
        DiaSemana diaSemana = DiaSemana.valueOf(
                fecha.getDayOfWeek().name().equals("MONDAY") ? "LUNES" :
                fecha.getDayOfWeek().name().equals("TUESDAY") ? "MARTES" :
                fecha.getDayOfWeek().name().equals("WEDNESDAY") ? "MIERCOLES" :
                fecha.getDayOfWeek().name().equals("THURSDAY") ? "JUEVES" :
                fecha.getDayOfWeek().name().equals("FRIDAY") ? "VIERNES" :
                fecha.getDayOfWeek().name().equals("SATURDAY") ? "SABADO" : "DOMINGO"
        );

        List<HorarioDisponible> horarios = horarioRepository
                .findByEspecialistaIdAndDiaSemanaAndActivoTrue(especialistaId, diaSemana);

        if (horarios.isEmpty()) return List.of();

        int duracion = servicio.getDuracionMinutos();
        List<LocalTime> horasDisponibles = new ArrayList<>();

        for (HorarioDisponible horario : horarios) {
            LocalTime slot = horario.getHoraInicio();
            while (slot.plusMinutes(duracion).compareTo(horario.getHoraFin()) <= 0) {
                LocalTime slotFin = slot.plusMinutes(duracion);
                boolean ocupado = citaRepository.existeConflictoHorario(
                        especialistaId, fecha, slot, slotFin);
                if (!ocupado) {
                    horasDisponibles.add(slot);
                }
                slot = slot.plusMinutes(30); // Intervalos de 30 min
            }
        }

        return horasDisponibles;
    }
}
