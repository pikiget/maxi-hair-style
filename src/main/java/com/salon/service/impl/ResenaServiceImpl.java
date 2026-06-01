package com.salon.service.impl;

import com.salon.dto.request.ResenaRequest;
import com.salon.dto.response.ResenaResponse;
import com.salon.entity.Resena;
import com.salon.entity.Usuario;
import com.salon.exception.ResourceNotFoundException;
import com.salon.repository.*;
import com.salon.service.interfaces.IResenaService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ResenaServiceImpl implements IResenaService {

    private final ResenaRepository resenaRepository;
    private final UsuarioRepository usuarioRepository;
    private final ProductoRepository productoRepository;
    private final ServicioRepository servicioRepository;
    private final PedidoRepository pedidoRepository;
    private final CitaRepository citaRepository;

    @Override
    public ResenaResponse crear(ResenaRequest req, String email) {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        Resena.ResenaBuilder builder = Resena.builder()
                .usuario(usuario)
                .tipo(req.getTipo())
                .calificacion(req.getCalificacion())
                .comentario(req.getComentario());

        if (req.getProductoId() != null) {
            builder.producto(productoRepository.findById(req.getProductoId())
                    .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado")));
        }
        if (req.getServicioId() != null) {
            builder.servicio(servicioRepository.findById(req.getServicioId())
                    .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado")));
        }
        if (req.getPedidoId() != null) {
            pedidoRepository.findById(req.getPedidoId()).ifPresent(builder::pedido);
        }
        if (req.getCitaId() != null) {
            citaRepository.findById(req.getCitaId()).ifPresent(builder::cita);
        }

        return ResenaResponse.from(resenaRepository.save(builder.build()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ResenaResponse> porProducto(Long productoId) {
        return resenaRepository
                .findByProductoIdAndActivoTrueOrderByCreatedAtDesc(productoId)
                .stream().map(ResenaResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ResenaResponse> porServicio(Long servicioId) {
        return resenaRepository
                .findByServicioIdAndActivoTrueOrderByCreatedAtDesc(servicioId)
                .stream().map(ResenaResponse::from).toList();
    }
}
