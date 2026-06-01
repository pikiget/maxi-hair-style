package com.salon.service.interfaces;

import com.salon.dto.request.CitaRequest;
import com.salon.dto.response.CitaResponse;
import com.salon.enums.EstadoCita;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface ICitaService {
    CitaResponse crearCita(CitaRequest request, String emailCliente);
    CitaResponse cambiarEstado(Long id, EstadoCita nuevoEstado);
    List<CitaResponse> obtenerCitasCliente(String email);
    List<CitaResponse> obtenerCitasEspecialista(Long especialistaId, LocalDate fecha);
    List<LocalTime> obtenerHorasDisponibles(Long especialistaId, LocalDate fecha, Long servicioId);
}
