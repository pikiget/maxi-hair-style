package com.salonadmin.controller;

import com.salonadmin.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/dashboard")
@RequiredArgsConstructor
public class AdminDashboardController {

    private final UsuarioRepository usuarioRepo;
    private final ProductoRepository productoRepo;
    private final ServicioRepository servicioRepo;
    private final CitaRepository citaRepo;
    private final PedidoRepository pedidoRepo;
    private final EspecialistaRepository especialistaRepo;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        return ResponseEntity.ok(Map.of(
            "totalUsuarios", usuarioRepo.count(),
            "totalProductos", productoRepo.count(),
            "totalServicios", servicioRepo.count(),
            "totalCitas", citaRepo.count(),
            "totalPedidos", pedidoRepo.count(),
            "totalEspecialistas", especialistaRepo.count(),
            "productosStockBajo", productoRepo.findProductosConStockBajo().size()
        ));
    }
}
