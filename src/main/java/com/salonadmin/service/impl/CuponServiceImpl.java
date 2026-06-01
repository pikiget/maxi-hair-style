package com.salonadmin.service.impl;

import com.salonadmin.dto.request.CuponRequest;
import com.salonadmin.dto.response.CuponResponse;
import com.salonadmin.entity.Cupon;
import com.salonadmin.exception.ResourceNotFoundException;
import com.salonadmin.repository.CuponRepository;
import com.salonadmin.service.interfaces.ICuponService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CuponServiceImpl implements ICuponService {

    private final CuponRepository cuponRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CuponResponse> listar() {
        return cuponRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(CuponResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CuponResponse obtenerPorId(Long id) {
        return CuponResponse.from(buscar(id));
    }

    @Override
    public CuponResponse crear(CuponRequest request) {
        if (cuponRepository.findByCodigo(request.getCodigo().toUpperCase()).isPresent()) {
            throw new IllegalArgumentException("Ya existe un cupón con ese código");
        }
        Cupon cupon = Cupon.builder()
                .codigo(request.getCodigo().toUpperCase().trim())
                .descripcion(request.getDescripcion())
                .tipo(request.getTipo())
                .valor(request.getValor())
                .minimoCompra(request.getMinimoCompra() != null ? request.getMinimoCompra() : java.math.BigDecimal.ZERO)
                .maximoDescuento(request.getMaximoDescuento())
                .usoLimite(request.getUsoLimite() != null ? request.getUsoLimite() : 1)
                .activo(request.isActivo())
                .fechaInicio(request.getFechaInicio())
                .fechaFin(request.getFechaFin())
                .build();
        return CuponResponse.from(cuponRepository.save(cupon));
    }

    @Override
    public CuponResponse actualizar(Long id, CuponRequest request) {
        Cupon cupon = buscar(id);
        // Verificar código único si cambió
        if (!cupon.getCodigo().equalsIgnoreCase(request.getCodigo())) {
            cuponRepository.findByCodigo(request.getCodigo().toUpperCase())
                    .ifPresent(c -> { throw new IllegalArgumentException("Ya existe un cupón con ese código"); });
        }
        cupon.setCodigo(request.getCodigo().toUpperCase().trim());
        cupon.setDescripcion(request.getDescripcion());
        cupon.setTipo(request.getTipo());
        cupon.setValor(request.getValor());
        cupon.setMinimoCompra(request.getMinimoCompra() != null ? request.getMinimoCompra() : java.math.BigDecimal.ZERO);
        cupon.setMaximoDescuento(request.getMaximoDescuento());
        cupon.setUsoLimite(request.getUsoLimite() != null ? request.getUsoLimite() : 1);
        cupon.setActivo(request.isActivo());
        cupon.setFechaInicio(request.getFechaInicio());
        cupon.setFechaFin(request.getFechaFin());
        return CuponResponse.from(cuponRepository.save(cupon));
    }

    @Override
    public void eliminar(Long id) {
        cuponRepository.delete(buscar(id));
    }

    @Override
    public void toggleActivo(Long id) {
        Cupon cupon = buscar(id);
        cupon.setActivo(!cupon.isActivo());
        cuponRepository.save(cupon);
    }

    private Cupon buscar(Long id) {
        return cuponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cupón no encontrado"));
    }
}
