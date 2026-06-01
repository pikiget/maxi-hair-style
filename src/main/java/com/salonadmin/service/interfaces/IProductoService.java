package com.salonadmin.service.interfaces;

import com.salonadmin.dto.request.ProductoRequest;
import com.salonadmin.dto.response.ProductoResponse;
import com.salonadmin.enums.TipoMovimientoStock;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface IProductoService {
    Page<ProductoResponse> listar(String nombre, Long categoriaId, Pageable pageable);
    ProductoResponse obtenerPorId(Long id);
    ProductoResponse crear(ProductoRequest request);
    ProductoResponse actualizar(Long id, ProductoRequest request);
    void eliminar(Long id);
    List<ProductoResponse> obtenerStockBajo();
    void ajustarStock(Long productoId, int cantidad, TipoMovimientoStock tipo, String motivo);
    String generarSkuUnico();
}
