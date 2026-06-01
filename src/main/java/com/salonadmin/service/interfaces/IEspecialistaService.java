package com.salonadmin.service.interfaces;

import com.salonadmin.dto.request.EspecialistaRequest;
import com.salonadmin.dto.request.HorarioRequest;
import com.salonadmin.dto.response.EspecialistaResponse;

import java.util.List;

public interface IEspecialistaService {
    List<EspecialistaResponse> listarActivos();
    List<EspecialistaResponse> listarPorServicio(Long servicioId);
    EspecialistaResponse obtenerPorId(Long id);
    EspecialistaResponse crear(EspecialistaRequest request);
    EspecialistaResponse actualizar(Long id, EspecialistaRequest request);
    void agregarHorario(Long especialistaId, HorarioRequest request);
}
