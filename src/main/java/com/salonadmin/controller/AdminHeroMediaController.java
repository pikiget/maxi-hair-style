package com.salonadmin.controller;

import com.salonadmin.entity.HeroMedia;
import com.salonadmin.repository.HeroMediaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/hero-media")
@RequiredArgsConstructor
public class AdminHeroMediaController {

    private final HeroMediaRepository repo;

    @GetMapping
    public ResponseEntity<List<HeroMedia>> listar() {
        return ResponseEntity.ok(repo.findAllByOrderByOrdenAsc());
    }

    @PostMapping
    public ResponseEntity<HeroMedia> crear(@RequestBody Map<String, Object> body) {
        HeroMedia m = new HeroMedia();
        m.setTipo("IMAGE"); // solo imágenes
        m.setUrl((String) body.get("url"));
        m.setTitulo((String) body.getOrDefault("titulo", ""));
        m.setActivo(true);
        m.setOrden(body.get("orden") != null ? Integer.parseInt(body.get("orden").toString()) : 0);
        m.setCategoriaId(body.get("categoriaId") != null ? Long.parseLong(body.get("categoriaId").toString()) : null);
        m.setCategoriaTipo((String) body.get("categoriaTipo"));
        m.setCategoriaNombre((String) body.get("categoriaNombre"));
        m.setCtaTexto((String) body.getOrDefault("ctaTexto", ""));
        return ResponseEntity.ok(repo.save(m));
    }

    @PutMapping("/{id}")
    public ResponseEntity<HeroMedia> actualizar(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return repo.findById(id).map(m -> {
            if (body.containsKey("url"))             m.setUrl((String) body.get("url"));
            if (body.containsKey("titulo"))          m.setTitulo((String) body.get("titulo"));
            if (body.containsKey("activo"))          m.setActivo((Boolean) body.get("activo"));
            if (body.containsKey("orden"))           m.setOrden(Integer.parseInt(body.get("orden").toString()));
            if (body.containsKey("categoriaId"))     m.setCategoriaId(body.get("categoriaId") != null ? Long.parseLong(body.get("categoriaId").toString()) : null);
            if (body.containsKey("categoriaTipo"))   m.setCategoriaTipo((String) body.get("categoriaTipo"));
            if (body.containsKey("categoriaNombre")) m.setCategoriaNombre((String) body.get("categoriaNombre"));
            if (body.containsKey("ctaTexto"))        m.setCtaTexto((String) body.get("ctaTexto"));
            return ResponseEntity.ok(repo.save(m));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
