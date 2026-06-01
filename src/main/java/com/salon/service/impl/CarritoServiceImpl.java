package com.salon.service.impl;

import com.salon.dto.request.CarritoItemRequest;
import com.salon.dto.request.CheckoutRequest;
import com.salon.dto.response.CarritoResponse;
import com.salon.dto.response.PedidoResponse;
import com.salon.entity.*;
import com.salon.enums.AccionAuditoria;
import com.salon.enums.EstadoPedido;
import com.salon.enums.TipoMovimientoStock;
import com.salon.exception.ResourceNotFoundException;
import com.salon.exception.StockInsuficienteException;
import com.salon.repository.*;
import com.salon.service.interfaces.IAuditoriaService;
import com.salon.service.interfaces.ICarritoService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;

@Service
@RequiredArgsConstructor
@Transactional
public class CarritoServiceImpl implements ICarritoService {

    private final CarritoRepository carritoRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;
    private final PedidoRepository pedidoRepository;
    private final MovimientoStockRepository movimientoRepository;
    private final CuponRepository cuponRepository;
    private final IAuditoriaService auditoriaService;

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
                    .precioUnitario(getPrecioEfectivo(producto))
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

        // Aplicar cupón si se envió uno
        BigDecimal descuento = BigDecimal.ZERO;
        String cuponAplicado = null;
        if (request.getCuponCodigo() != null && !request.getCuponCodigo().isBlank()) {
            Cupon cupon = cuponRepository.findByCodigo(request.getCuponCodigo().toUpperCase().trim())
                    .orElseThrow(() -> new IllegalArgumentException("Cupón inválido o no existe"));
            if (!cupon.isVigente()) {
                throw new IllegalArgumentException("El cupón está expirado o ya alcanzó su límite de usos");
            }
            if (subtotal.compareTo(cupon.getMinimoCompra()) < 0) {
                throw new IllegalArgumentException(
                        "El monto mínimo para este cupón es S/ " + cupon.getMinimoCompra());
            }
            if (cupon.getTipo() == com.salon.enums.TipoCupon.PORCENTAJE) {
                descuento = subtotal.multiply(cupon.getValor())
                        .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
                if (cupon.getMaximoDescuento() != null && descuento.compareTo(cupon.getMaximoDescuento()) > 0) {
                    descuento = cupon.getMaximoDescuento();
                }
            } else {
                descuento = cupon.getValor().min(subtotal);
            }
            // Incrementar uso del cupón
            cupon.setUsoActual(cupon.getUsoActual() + 1);
            cuponRepository.save(cupon);
            cuponAplicado = cupon.getCodigo();
        }

        BigDecimal subtotalConDescuento = subtotal.subtract(descuento).max(BigDecimal.ZERO);
        BigDecimal igv   = BigDecimal.ZERO;   // Sin IGV
        BigDecimal total = subtotalConDescuento;

        // Crear pedido
        String tipoEntrega = (request.getTipoEntrega() != null && !request.getTipoEntrega().isBlank())
                ? request.getTipoEntrega().toUpperCase()
                : "DELIVERY";

        Pedido pedido = Pedido.builder()
                .usuario(carrito.getUsuario())
                .subtotal(subtotal)
                .igv(igv)
                .total(total)
                .descuento(descuento)
                .cuponCodigo(cuponAplicado)
                .estado(EstadoPedido.PENDIENTE)
                .tipoEntrega(tipoEntrega)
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

    /** Retorna el precio de promoción si está vigente; si no, el precio normal */
    private BigDecimal getPrecioEfectivo(Producto producto) {
        if (producto.isEsPromocion() && producto.getPrecioPromocion() != null) {
            LocalDate hoy = LocalDate.now();
            if (producto.getPromoHasta() == null || !hoy.isAfter(producto.getPromoHasta())) {
                return producto.getPrecioPromocion();
            }
        }
        return producto.getPrecio();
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
