package com.salon.service.interfaces;

import com.salon.dto.request.CarritoItemRequest;
import com.salon.dto.request.CheckoutRequest;
import com.salon.dto.response.CarritoResponse;
import com.salon.dto.response.PedidoResponse;

public interface ICarritoService {
    CarritoResponse obtenerCarrito(String email);
    CarritoResponse agregarItem(CarritoItemRequest request, String email);
    CarritoResponse actualizarCantidad(Long itemId, Integer cantidad, String email);
    void eliminarItem(Long itemId, String email);
    void vaciarCarrito(String email);
    PedidoResponse checkout(CheckoutRequest request, String email);
}
