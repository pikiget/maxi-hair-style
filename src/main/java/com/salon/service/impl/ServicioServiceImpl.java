package com.salon.service.impl;

import com.salon.dto.request.ServicioRequest;
import com.salon.dto.response.ServicioResponse;
import com.salon.entity.CategoriaServicio;
import com.salon.entity.Servicio;
import com.salon.enums.AccionAuditoria;
import com.salon.exception.ResourceNotFoundException;
import com.salon.repository.CategoriaServicioRepository;
import com.salon.repository.ServicioRepository;
import com.salon.service.interfaces.IAuditoriaService;
import com.salon.service.interfaces.IServicioService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ServicioServiceImpl implements IServicioService {

    private final ServicioRepository servicioRepository;
    private final CategoriaServicioRepository categoriaRepository;
    private final IAuditoriaService auditoriaService;

    @Override
    @Transactional(readOnly = true)
    public List<ServicioResponse> listarActivos() {
        return servicioRepository.findByActivoTrue().stream()
                .map(ServicioResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ServicioResponse> listarPorCategoria(Long categoriaId) {
        return servicioRepository.findByCategoriaIdAndActivoTrue(categoriaId).stream()
                .map(ServicioResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ServicioResponse obtenerPorId(Long id) {
        Servicio servicio = servicioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado"));
        return ServicioResponse.from(servicio);
    }

    @Override
    public ServicioResponse crear(ServicioRequest request) {
        Servicio servicio = Servicio.builder()
                .nombre(request.getNombre())
                .descripcion(request.getDescripcion())
                .duracionMinutos(request.getDuracionMinutos())
                .precio(request.getPrecio())
                .imagenUrl(request.getImagenUrl())
                .imagenPosicion(request.getImagenPosicion())
                .icono(request.getIcono())
                .activo(true)
                .build();

        if (request.getCategoriaId() != null) {
            CategoriaServicio cat = categoriaRepository.findById(request.getCategoriaId())
                    .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada"));
            servicio.setCategoria(cat);
        }

        Servicio guardado = servicioRepository.save(servicio);
        auditoriaService.registrar("tb_servicio", AccionAuditoria.CREATE, guardado.getId(), null, guardado);
        return ServicioResponse.from(guardado);
    }

    @Override
    public ServicioResponse actualizar(Long id, ServicioRequest request) {
        Servicio servicio = servicioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado"));

        servicio.setNombre(request.getNombre());
        servicio.setDescripcion(request.getDescripcion());
        servicio.setDuracionMinutos(request.getDuracionMinutos());
        servicio.setPrecio(request.getPrecio());
        servicio.setImagenUrl(request.getImagenUrl());
        servicio.setImagenPosicion(request.getImagenPosicion());
        servicio.setIcono(request.getIcono());

        if (request.getCategoriaId() != null) {
            CategoriaServicio cat = categoriaRepository.findById(request.getCategoriaId())
                    .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada"));
            servicio.setCategoria(cat);
        }

        Servicio actualizado = servicioRepository.save(servicio);
        auditoriaService.registrar("tb_servicio", AccionAuditoria.UPDATE, id, null, actualizado);
        return ServicioResponse.from(actualizado);
    }

    @Override
    public void eliminar(Long id) {
        Servicio servicio = servicioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado"));
        servicio.setActivo(false);
        servicioRepository.save(servicio);
        auditoriaService.registrar("tb_servicio", AccionAuditoria.DELETE, id, null, null);
    }
}
