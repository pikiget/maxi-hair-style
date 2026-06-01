package com.salonadmin.service.interfaces;

import com.salonadmin.dto.response.UsuarioResponse;
import com.salonadmin.enums.Rol;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface IUsuarioService {
    Page<UsuarioResponse> listarTodos(Pageable pageable);
    UsuarioResponse obtenerPorId(Long id);
    void desactivar(Long id);
    void activar(Long id);
    UsuarioResponse cambiarRol(Long id, Rol rol);
}
