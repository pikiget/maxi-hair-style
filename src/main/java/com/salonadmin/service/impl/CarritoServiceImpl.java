package com.salonadmin.service.impl;

import com.salonadmin.dto.request.CarritoItemRequest;
import com.salonadmin.dto.request.CheckoutRequest;
import com.salonadmin.dto.response.CarritoResponse;
import com.salonadmin.dto.response.PedidoResponse;
import com.salonadmin.entity.*;
import com.salonadmin.enums.AccionAuditoria;
import com.salonadmin.enums.EstadoPedido;
import com.salonadmin.enums.TipoMovimientoStock;
import com.salonadmin.exception.ResourceNotFoundException;
import com.salonadmin.exception.StockInsuficienteException;
import com.salonadmin.repository.*;
import com.salonadmin.service.interfaces.IAuditoriaService;
import com.salonadmin.service.interfaces.ICarritoService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
@Transactional
public class CarritoServiceImpl implements ICarritoService {

    private final CarritoRepository carritoRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;
    private final PedidoRepository pedidoRepository;
    private final MovimientoStockRepository movimientoRepository;
    private final IAuditoriaService auditoriaService;

    private static final BigDecimal IGV_RATE = new BigDecimal("0.18");

    @Override
    @Transactional(readOnly = true)
    public CarritoResponse obtenerCarrito(String email) {
        Carrito carrito = obtenerOCrearCarrito(email);
        return CarritoResponse.from(carrito);
    }

    @Override
    public CarritoResponse agregarItem(CarritoItemRequest request, String email) {
        Carrito carrito = obtenerOCrearCarrito(email);
        Producto producto = productoRepository.findById(request.getProductoId())
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado"));

        if (producto.getStockActual() < request.getCantidad()) {
            throw new StockInsuficienteException("Stock insuficiente. Disponible: " + producto.getStockActual());
        }

        // Verificar si ya existe el producto en el carrito
        CarritoItem existente = carrito.getItems().stream()
                .filter(i -> i.getProducto().getId().equals(request.getProductoId()))
                .findFirst().orElse(null);

        if (existente != null) {
            existente.setCantidad(existente.getCantidad() + request.getCantidad());
        } else {
            CarritoItem item = CarritoItem.builder()
                    .carrito(carrito)
                    .producto(producto)
                    .cantidad(request.getCantidad())
                    .precioUnitario(producto.getPrecio())
                    .build();
            carrito.getItems().add(item);
        }

        carritoRepository.save(carrito);
        return CarritoResponse.from(carrito);
    }

    @Override
    public CarritoResponse actualizarCantidad(Long itemId, Integer cantidad, String email) {
        Carrito carrito = obtenerOCrearCarrito(email);

        CarritoItem item = carrito.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Item no encontrado en el carrito"));

        if (cantidad <= 0) {
            carrito.getItems().remove(item);
        } else {
            if (item.getProducto().getStockActual() < cantidad) {
                throw new StockInsuficienteException("Stock insuficiente");
            }
            item.setCantidad(cantidad);
        }

        carritoRepository.save(carrito);
        return CarritoResponse.from(carrito);
    }

    @Override
    public void eliminarItem(Long itemId, String email) {
        Carrito carrito = obtenerOCrearCarrito(email);
        carrito.getItems().removeIf(i -> i.getId().equals(itemId));
        carritoRepository.save(carrito);
    }

    @Override
    public void vaciarCarrito(String email) {
        Carrito carrito = obtenerOCrearCarrito(email);
        carrito.vaciar();
        carritoRepository.save(carrito);
    }

    @Override
    public PedidoResponse checkout(CheckoutRequest request, String email) {
        Carrito carrito = obtenerOCrearCarrito(email);

        if (carrito.getItems().isEmpty()) {
            throw new IllegalArgumentException("El carrito está vacío");
        }

        // Validar stock de todos los items
        for (CarritoItem item : carrito.getItems()) {
            Producto producto = item.getProducto();
            if (producto.getStockActual() < item.getCantidad()) {
                throw new StockInsuficienteException(
                        "Stock insuficiente para " + producto.getNombre() + ". Disponible: " + producto.getStockActual());
            }
        }

        // Calcular totales
        BigDecimal subtotal = carrito.calcularTotal();
        BigDecimal igv = subtotal.multiply(IGV_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = subtotal.add(igv);

        // Crear pedido
        Pedido pedido = Pedido.builder()
                .usuario(carrito.getUsuario())
                .subtotal(subtotal)
                .igv(igv)
                .total(total)
                .estado(EstadoPedido.PENDIENTE)
                .direccionEntrega(request.getDireccionEntrega())
                .metodoPago(request.getMetodoPago())
                .build();

        // Crear detalles y descontar stock
        for (CarritoItem item : carrito.getItems()) {
            PedidoDetalle detalle = PedidoDetalle.builder()
                    .producto(item.getProducto())
                    .cantidad(item.getCantidad())
                    .precioUnitario(item.getPrecioUnitario())
                    .subtotal(item.getSubtotal())
                    .build();
            pedido.addDetalle(detalle);

            // Descontar stock
            Producto producto = item.getProducto();
            int stockAnterior = producto.getStockActual();
            producto.setStockActual(stockAnterior - item.getCantidad());
            productoRepository.save(producto);

            // Registrar movimiento
            MovimientoStock mov = MovimientoStock.builder()
                    .producto(producto)
                    .tipo(TipoMovimientoStock.SALIDA)
                    .cantidad(item.getCantidad())
                    .stockAnterior(stockAnterior)
                    .stockNuevo(producto.getStockActual())
                    .motivo("Venta - Pedido")
                    .build();
            movimientoRepository.save(mov);
        }

        Pedido guardado = pedidoRepository.save(pedido);
        auditoriaService.registrar("tb_pedido", AccionAuditoria.CREATE, guardado.getId(), null, guardado);

        // Vaciar carrito
        carrito.vaciar();
        carritoRepository.save(carrito);

        return PedidoResponse.from(guardado);
    }

    private Carrito obtenerOCrearCarrito(String email) {
        return carritoRepository.findByUsuarioEmailAndActivoTrue(email)
                .orElseGet(() -> {
                    Usuario usuario = usuarioRepository.findByEmail(email)
                            .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
                    Carrito nuevoCarrito = Carrito.builder()
                            .usuario(usuario)
                            .activo(true)
                            .build();
                    return carritoRepository.save(nuevoCarrito);
                });
    }
}
