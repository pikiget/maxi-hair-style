package com.salonadmin.service.impl;

import com.salonadmin.dto.request.ServicioRequest;
import com.salonadmin.dto.response.ServicioResponse;
import com.salonadmin.entity.CategoriaServicio;
import com.salonadmin.entity.Servicio;
import com.salonadmin.enums.AccionAuditoria;
import com.salonadmin.exception.ResourceNotFoundException;
import com.salonadmin.repository.CategoriaServicioRepository;
import com.salonadmin.repository.ServicioRepository;
import com.salonadmin.service.interfaces.IAuditoriaService;
import com.salonadmin.service.interfaces.IServicioService;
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
                .esNuevo(request.isEsNuevo())
                .esPromocion(request.isEsPromocion())
                .precioPromocion(request.getPrecioPromocion())
                .promoHasta(request.getPromoHasta())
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
        servicio.setEsNuevo(request.isEsNuevo());
        servicio.setEsPromocion(request.isEsPromocion());
        servicio.setPrecioPromocion(request.getPrecioPromocion());
        servicio.setPromoHasta(request.getPromoHasta());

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
