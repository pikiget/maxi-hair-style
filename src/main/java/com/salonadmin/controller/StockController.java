package com.salonadmin.controller;

import com.salonadmin.dto.response.ProductoResponse;
import com.salonadmin.entity.MovimientoStock;
import com.salonadmin.repository.MovimientoStockRepository;
import com.salonadmin.service.interfaces.IProductoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/stock")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class StockController {

    private final IProductoService productoService;
    private final MovimientoStockRepository movimientoRepository;

    @GetMapping("/bajo")
    public ResponseEntity<List<ProductoResponse>> stockBajo() {
        return ResponseEntity.ok(productoService.obtenerStockBajo());
    }

    @GetMapping("/movimientos/{productoId}")
    public ResponseEntity<List<MovimientoStock>> movimientos(@PathVariable Long productoId) {
        return ResponseEntity.ok(movimientoRepository.findByProductoIdOrderByFechaDesc(productoId));
    }
}
