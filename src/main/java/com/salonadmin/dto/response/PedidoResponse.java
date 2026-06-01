package com.salonadmin.dto.response;

import com.salonadmin.entity.Pedido;
import com.salonadmin.entity.PedidoDetalle;
import com.salonadmin.enums.EstadoPedido;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PedidoResponse {
    private Long id;
    private String clienteNombre;
    private String clienteEmail;
    private BigDecimal subtotal;
    private BigDecimal igv;
    private BigDecimal total;
    private EstadoPedido estado;
    private String tipoEntrega;
    private String direccionEntrega;
    private String metodoPago;
    private String cuponCodigo;
    private BigDecimal descuento;
    private LocalDateTime createdAt;
    private String boletaNumero;
    private String boletaUrl;
    private List<DetalleResponse> detalles;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DetalleResponse {
        private Long productoId;
        private String productoSku;
        private String productoNombre;
        private Integer cantidad;
        private BigDecimal precioUnitario;
        private BigDecimal subtotal;

        public static DetalleResponse from(PedidoDetalle d) {
            return DetalleResponse.builder()
                    .productoId(d.getProducto().getId())
                    .productoSku(d.getProducto().getSku())
                    .productoNombre(d.getProducto().getNombre())
                    .cantidad(d.getCantidad())
                    .precioUnitario(d.getPrecioUnitario())
                    .subtotal(d.getSubtotal())
                    .build();
        }
    }

    public static PedidoResponse from(Pedido p) {
        String nombre = null;
        String email  = null;
        if (p.getUsuario() != null) {
            nombre = p.getUsuario().getNombre() + " " + p.getUsuario().getApellido();
            email  = p.getUsuario().getEmail();
        }
        return PedidoResponse.builder()
                .id(p.getId())
                .clienteNombre(nombre)
                .clienteEmail(email)
                .subtotal(p.getSubtotal())
                .igv(p.getIgv())
                .total(p.getTotal())
                .estado(p.getEstado())
                .tipoEntrega(p.getTipoEntrega())
                .direccionEntrega(p.getDireccionEntrega())
                .metodoPago(p.getMetodoPago())
                .cuponCodigo(p.getCuponCodigo())
                .descuento(p.getDescuento())
                .createdAt(p.getCreatedAt())
                .boletaNumero(p.getBoletaNumero())
                .boletaUrl(p.getBoletaUrl())
                .detalles(p.getDetalles().stream().map(DetalleResponse::from).toList())
                .build();
    }
}
