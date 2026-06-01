package com.salonadmin.controller;

import com.salonadmin.dto.response.PedidoResponse;
import com.salonadmin.enums.EstadoPedido;
import com.salonadmin.service.interfaces.IPedidoService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/pedidos")
@RequiredArgsConstructor
public class AdminPedidoController {

    private final IPedidoService pedidoService;

    @GetMapping
    public ResponseEntity<Page<PedidoResponse>> listar(@PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(pedidoService.listarTodos(pageable));
    }

    @PutMapping("/{id}/estado")
    public ResponseEntity<PedidoResponse> cambiarEstado(@PathVariable Long id, @RequestParam EstadoPedido estado) {
        return ResponseEntity.ok(pedidoService.cambiarEstado(id, estado));
    }

    @PatchMapping("/{id}/boleta")
    public ResponseEntity<PedidoResponse> actualizarBoleta(
            @PathVariable Long id, @RequestBody BoletaRequest req) {
        return ResponseEntity.ok(
                pedidoService.actualizarBoleta(id, req.getBoletaNumero(), req.getBoletaUrl()));
    }

    @Data
    static class BoletaRequest {
        private String boletaNumero;
        private String boletaUrl;
    }
}
