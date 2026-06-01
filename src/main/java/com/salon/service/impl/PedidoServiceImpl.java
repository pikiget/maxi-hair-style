package com.salon.service.impl;

import com.salon.dto.response.PedidoResponse;
import com.salon.entity.Pedido;
import com.salon.entity.Usuario;
import com.salon.enums.AccionAuditoria;
import com.salon.enums.EstadoPedido;
import com.salon.exception.ResourceNotFoundException;
import com.salon.repository.PedidoRepository;
import com.salon.repository.UsuarioRepository;
import com.salon.service.interfaces.IAuditoriaService;
import com.salon.service.interfaces.IPedidoService;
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
    @Transactional(readOnly = true)
    public Page<PedidoResponse> listarTodos(Pageable pageable) {
        return pedidoRepository.findAll(pageable).map(PedidoResponse::from);
    }
}
