package com.salon.service.interfaces;

import com.salon.dto.request.ServicioRequest;
import com.salon.dto.response.ServicioResponse;

import java.util.List;

public interface IServicioService {
    List<ServicioResponse> listarActivos();
    List<ServicioResponse> listarPorCategoria(Long categoriaId);
    ServicioResponse obtenerPorId(Long id);
    ServicioResponse crear(ServicioRequest request);
    ServicioResponse actualizar(Long id, ServicioRequest request);
    void eliminar(Long id);
}
