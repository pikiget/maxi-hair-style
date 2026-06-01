package com.salon.controller;

import com.salon.entity.CategoriaProducto;
import com.salon.repository.CategoriaProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/categorias")
@RequiredArgsConstructor
public class CategoriaController {

    private final CategoriaProductoRepository catProdRepo;

    @GetMapping("/productos")
    public ResponseEntity<List<CategoriaProducto>> listarCategorias() {
        return ResponseEntity.ok(catProdRepo.findByActivoTrue());
    }
}
