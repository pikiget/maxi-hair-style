package com.salonadmin.service.impl;

import com.salonadmin.dto.response.PedidoResponse;
import com.salonadmin.entity.Pedido;
import com.salonadmin.entity.Usuario;
import com.salonadmin.enums.AccionAuditoria;
import com.salonadmin.enums.EstadoPedido;
import com.salonadmin.exception.ResourceNotFoundException;
import com.salonadmin.repository.PedidoRepository;
import com.salonadmin.repository.UsuarioRepository;
import com.salonadmin.service.interfaces.IAuditoriaService;
import com.salonadmin.service.interfaces.IPedidoService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class PedidoServiceImpl implements IPedidoService {

    private final PedidoRepository pedidoRepository;
    private final UsuarioRepository usuarioRepository;
    private final IAuditoriaService auditoriaService;

    @Override
    @Transactional(readOnly = true)
    public List<PedidoResponse> obtenerMisPedidos(String email) {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
        return pedidoRepository.findByUsuarioIdOrderByCreatedAtDesc(usuario.getId())
                .stream().map(PedidoResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PedidoResponse obtenerPorId(Long id) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido no encontrado"));
        return PedidoResponse.from(pedido);
    }

    @Override
    public PedidoResponse cambiarEstado(Long id, EstadoPedido estado) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido no encontrado"));

        String anterior = pedido.getEstado().name();
        pedido.setEstado(estado);
        Pedido actualizado = pedidoRepository.save(pedido);

        auditoriaService.registrar("tb_pedido", AccionAuditoria.UPDATE, id, anterior, estado);
        return PedidoResponse.from(actualizado);
    }

    @Override
    public PedidoResponse actualizarBoleta(Long id, String boletaNumero, String boletaUrl) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido no encontrado"));
        if (boletaNumero != null) pedido.setBoletaNumero(boletaNumero);
        if (boletaUrl    != null) pedido.setBoletaUrl(boletaUrl);
        Pedido actualizado = pedidoRepository.save(pedido);
        auditoriaService.registrar("tb_pedido", AccionAuditoria.UPDATE, id, null, "boleta actualizada");
        return PedidoResponse.from(actualizado);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<PedidoResponse> listarTodos(Pageable pageable) {
        // Usamos findAllConUsuario para cargar el usuario en la misma query (sin N+1)
        // y lo envolvemos en una Page manual para respetar la firma de la interfaz
        List<PedidoResponse> todos = pedidoRepository.findAllConUsuario()
                .stream().map(PedidoResponse::from).toList();
        int start  = (int) pageable.getOffset();
        int end    = Math.min(start + pageable.getPageSize(), todos.size());
        List<PedidoResponse> sub = start >= todos.size()
                ? List.of() : todos.subList(start, end);
        return new org.springframework.data.domain.PageImpl<>(sub, pageable, todos.size());
    }
}
