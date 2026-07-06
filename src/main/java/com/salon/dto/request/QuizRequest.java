package com.salon.dto.request;

import com.salon.enums.ParaQuien;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class QuizRequest {

    @NotNull(message = "Debes indicar para quién es el diagnóstico")
    private ParaQuien paraQuien;

    @Size(max = 100, message = "El nombre es demasiado largo")
    private String nombreDestinatario;

    private String textura;
    private String cuero;
    private String estado;

    /** Soluciones buscadas (multi-selección) */
    private List<String> soluciones;

    /** IDs de productos recomendados al usuario */
    private List<Long> productosRecomendados;
}
