package com.salonadmin.service.interfaces;

import com.salonadmin.dto.request.CuponRequest;
import com.salonadmin.dto.response.CuponResponse;

import java.util.List;

public interface ICuponService {
    List<CuponResponse> listar();
    CuponResponse obtenerPorId(Long id);
    CuponResponse crear(CuponRequest request);
    CuponResponse actualizar(Long id, CuponRequest request);
    void eliminar(Long id);
    void toggleActivo(Long id);
}
