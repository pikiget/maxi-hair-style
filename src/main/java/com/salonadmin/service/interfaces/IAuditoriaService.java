package com.salonadmin.service.interfaces;

import com.salonadmin.enums.AccionAuditoria;

public interface IAuditoriaService {
    void registrar(String tabla, AccionAuditoria accion, Long idRegistro, Object valorAnterior, Object valorNuevo);
}
