package com.salonadmin.service.interfaces;

import com.salonadmin.dto.request.CarritoItemRequest;
import com.salonadmin.dto.request.CheckoutRequest;
import com.salonadmin.dto.response.CarritoResponse;
import com.salonadmin.dto.response.PedidoResponse;

public interface ICarritoService {
    CarritoResponse obtenerCarrito(String email);
    CarritoResponse agregarItem(CarritoItemRequest request, String email);
    CarritoResponse actualizarCantidad(Long itemId, Integer cantidad, String email);
    void eliminarItem(Long itemId, String email);
    void vaciarCarrito(String email);
    PedidoResponse checkout(CheckoutRequest request, String email);
}
