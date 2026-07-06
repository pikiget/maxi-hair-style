package com.salon.dto.response;

import com.salon.entity.Carrito;
import com.salon.entity.CarritoItem;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CarritoResponse {
    private Long id;
    private List<ItemResponse> items;
    private BigDecimal total;
    private int totalItems;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ItemResponse {
        private Long itemId;
        private Long productoId;
        private String productoSku;
        private String productoNombre;
        private String productoImagen;
        private Integer cantidad;
        private BigDecimal precioUnitario;
        private BigDecimal subtotal;
        private boolean esNuevo;
        private boolean esPromocion;
        private BigDecimal precioOriginal;

        public static ItemResponse from(CarritoItem item) {
            return ItemResponse.builder()
                    .itemId(item.getId())
                    .productoId(item.getProducto().getId())
                    .productoSku(item.getProducto().getSku())
                    .productoNombre(item.getProducto().getNombre())
                    .productoImagen(item.getProducto().getImagenUrl())
                    .cantidad(item.getCantidad())
                    .precioUnitario(item.getPrecioUnitario())
                    .subtotal(item.getSubtotal())
                    .esNuevo(item.getProducto().isEsNuevo())
                    .esPromocion(item.getProducto().isEsPromocion())
                    .precioOriginal(item.getProducto().getPrecio())
                    .build();
        }
    }

    public static CarritoResponse from(Carrito carrito) {
        List<ItemResponse> items = carrito.getItems().stream()
                .map(ItemResponse::from).toList();
        return CarritoResponse.builder()
                .id(carrito.getId())
                .items(items)
                .total(carrito.calcularTotal())
                .totalItems(items.size())
                .build();
    }
}
