package com.salon.service.interfaces;

import com.salon.dto.response.UsuarioResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface IUsuarioService {
    Page<UsuarioResponse> listarTodos(Pageable pageable);
    UsuarioResponse obtenerPorId(Long id);
    void desactivar(Long id);
    void activar(Long id);
}
