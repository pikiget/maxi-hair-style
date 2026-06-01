package com.salonadmin.service.interfaces;

import com.salonadmin.dto.request.CitaRequest;
import com.salonadmin.dto.response.CitaResponse;
import com.salonadmin.enums.EstadoCita;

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
