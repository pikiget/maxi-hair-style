package com.salon.service.interfaces;

import com.salon.dto.request.EspecialistaRequest;
import com.salon.dto.request.HorarioRequest;
import com.salon.dto.response.EspecialistaResponse;

import java.util.List;

public interface IEspecialistaService {
    List<EspecialistaResponse> listarActivos();
    List<EspecialistaResponse> listarPorServicio(Long servicioId);
    EspecialistaResponse obtenerPorId(Long id);
    EspecialistaResponse crear(EspecialistaRequest request);
    EspecialistaResponse actualizar(Long id, EspecialistaRequest request);
    void agregarHorario(Long especialistaId, HorarioRequest request);
}
