package com.salonadmin.controller;

import com.salonadmin.entity.CategoriaProducto;
import com.salonadmin.entity.CategoriaServicio;
import com.salonadmin.repository.CategoriaProductoRepository;
import com.salonadmin.repository.CategoriaServicioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/categorias")
@RequiredArgsConstructor
public class AdminCategoriaController {

    private final CategoriaProductoRepository catProdRepo;
    private final CategoriaServicioRepository catServRepo;

    @GetMapping("/productos")
    public ResponseEntity<List<CategoriaProducto>> catProductos() {
        return ResponseEntity.ok(catProdRepo.findAll());
    }

    @PostMapping("/productos")
    public ResponseEntity<?> crearCatProducto(@RequestBody Map<String, Object> body) {
        CategoriaProducto cat = new CategoriaProducto();
        cat.setNombre((String) body.get("nombre"));
        cat.setActivo(true);
        if (body.get("padreId") != null) {
            Long padreId = Long.valueOf(body.get("padreId").toString());
            catProdRepo.findById(padreId).ifPresent(cat::setPadre);
        }
        return ResponseEntity.ok(catProdRepo.save(cat));
    }

    @DeleteMapping("/productos/{id}")
    public ResponseEntity<?> eliminarCatProducto(@PathVariable Long id) {
        catProdRepo.deleteById(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/servicios")
    public ResponseEntity<List<CategoriaServicio>> catServicios() {
        return ResponseEntity.ok(catServRepo.findAll());
    }

    @PostMapping("/servicios")
    public ResponseEntity<?> crearCatServicio(@RequestBody Map<String, Object> body) {
        CategoriaServicio cat = new CategoriaServicio();
        cat.setNombre((String) body.get("nombre"));
        cat.setActivo(true);
        return ResponseEntity.ok(catServRepo.save(cat));
    }
}
