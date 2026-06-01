package com.salon.service.interfaces;

import com.salon.dto.request.ResenaRequest;
import com.salon.dto.response.ResenaResponse;

import java.util.List;

public interface IResenaService {
    ResenaResponse crear(ResenaRequest request, String emailUsuario);
    List<ResenaResponse> porProducto(Long productoId);
    List<ResenaResponse> porServicio(Long servicioId);
}
