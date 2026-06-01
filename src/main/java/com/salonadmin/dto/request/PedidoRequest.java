package com.salonadmin.dto.request;

import lombok.Data;

@Data
public class PedidoRequest {
    private String direccionEntrega;
    private String metodoPago;
}
