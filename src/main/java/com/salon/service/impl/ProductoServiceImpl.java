package com.salon.service.impl;

import com.salon.dto.request.ProductoRequest;
import com.salon.dto.response.ProductoResponse;
import com.salon.entity.CategoriaProducto;
import com.salon.entity.MovimientoStock;
import com.salon.entity.Producto;
import com.salon.enums.AccionAuditoria;
import com.salon.enums.TipoMovimientoStock;
import com.salon.exception.ResourceNotFoundException;
import com.salon.exception.StockInsuficienteException;
import com.salon.repository.CategoriaProductoRepository;
import com.salon.repository.MovimientoStockRepository;
import com.salon.repository.ProductoRepository;
import com.salon.service.interfaces.IAuditoriaService;
import com.salon.service.interfaces.IProductoService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductoServiceImpl implements IProductoService {

    private final ProductoRepository productoRepository;
    private final CategoriaProductoRepository categoriaRepository;
    private final MovimientoStockRepository stockRepository;
    private final IAuditoriaService auditoriaService;

    @Override
    @Transactional(readOnly = true)
    public Page<ProductoResponse> listar(String nombre, Long categoriaId, Pageable pageable) {
        if (nombre != null && !nombre.isBlank()) {
            return productoRepository.findByNombreContainingIgnoreCaseAndActivoTrue(nombre, pageable)
                    .map(ProductoResponse::from);
        }
        if (categoriaId != null) {
            return productoRepository.findByCategoriaIdAndActivoTrue(categoriaId, pageable)
                    .map(ProductoResponse::from);
        }
        return productoRepository.findByActivoTrue(pageable).map(ProductoResponse::from);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductoResponse obtenerPorId(Long id) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado"));
        return ProductoResponse.from(producto);
    }

    @Override
    public ProductoResponse crear(ProductoRequest request) {
        Producto producto = Producto.builder()
                .nombre(request.getNombre())
                .marca(request.getMarca())
                .descripcion(request.getDescripcion())
                .precio(request.getPrecio())
                .stockActual(request.getStockActual())
                .stockMinimo(request.getStockMinimo())
                .imagenUrl(request.getImagenUrl())
                .imagenPosicion(request.getImagenPosicion())
                .fichaTecnica(request.getFichaTecnica())
                .activo(true)
                .build();

        if (request.getCategoriaId() != null) {
            CategoriaProducto cat = categoriaRepository.findById(request.getCategoriaId())
                    .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada"));
            producto.setCategoria(cat);
        }

        Producto guardado = productoRepository.save(producto);
        auditoriaService.registrar("tb_producto", AccionAuditoria.CREATE, guardado.getId(), null, guardado);
        return ProductoResponse.from(guardado);
    }

    @Override
    public ProductoResponse actualizar(Long id, ProductoRequest request) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado"));

        producto.setNombre(request.getNombre());
        producto.setMarca(request.getMarca());
        producto.setDescripcion(request.getDescripcion());
        producto.setPrecio(request.getPrecio());
        producto.setStockMinimo(request.getStockMinimo());
        producto.setImagenUrl(request.getImagenUrl());
        producto.setImagenPosicion(request.getImagenPosicion());
        producto.setFichaTecnica(request.getFichaTecnica());

        if (request.getCategoriaId() != null) {
            CategoriaProducto cat = categoriaRepository.findById(request.getCategoriaId())
                    .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada"));
            producto.setCategoria(cat);
        }

        Producto actualizado = productoRepository.save(producto);
        auditoriaService.registrar("tb_producto", AccionAuditoria.UPDATE, id, null, actualizado);
        return ProductoResponse.from(actualizado);
    }

    @Override
    public void eliminar(Long id) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado"));
        producto.setDeleted(true);
        producto.setActivo(false);
        productoRepository.save(producto);
        auditoriaService.registrar("tb_producto", AccionAuditoria.DELETE, id, null, null);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductoResponse> obtenerStockBajo() {
        return productoRepository.findProductosConStockBajo()
                .stream().map(ProductoResponse::from).toList();
    }

    @Override
    public void ajustarStock(Long productoId, int cantidad, TipoMovimientoStock tipo, String motivo) {
        Producto producto = productoRepository.findById(productoId)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado"));

        int stockAnterior = producto.getStockActual();
        int stockNuevo;

        switch (tipo) {
            case ENTRADA -> stockNuevo = stockAnterior + cantidad;
            case SALIDA -> {
                if (stockAnterior < cantidad)
                    throw new StockInsuficienteException("Stock insuficiente: disponible " + stockAnterior);
                stockNuevo = stockAnterior - cantidad;
            }
            case AJUSTE -> stockNuevo = cantidad;
            default -> throw new IllegalArgumentException("Tipo de movimiento inválido");
        }

        producto.setStockActual(stockNuevo);
        productoRepository.save(producto);

        MovimientoStock mov = MovimientoStock.builder()
                .producto(producto)
                .tipo(tipo)
                .cantidad(cantidad)
                .stockAnterior(stockAnterior)
                .stockNuevo(stockNuevo)
                .motivo(motivo)
                .fecha(LocalDateTime.now())
                .build();
        stockRepository.save(mov);
    }
}
