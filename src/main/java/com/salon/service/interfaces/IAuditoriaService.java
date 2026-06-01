package com.salon.service.interfaces;

import com.salon.enums.AccionAuditoria;

public interface IAuditoriaService {
    void registrar(String tabla, AccionAuditoria accion, Long idRegistro, Object valorAnterior, Object valorNuevo);
}
