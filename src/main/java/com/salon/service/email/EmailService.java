package com.salon.service.email;

public interface EmailService {
    void enviarCodigoRecuperacion(String destinatario, String nombre, String codigo);
}
