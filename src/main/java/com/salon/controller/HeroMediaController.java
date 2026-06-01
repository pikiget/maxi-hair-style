package com.salon.controller;

import com.salon.entity.HeroMedia;
import com.salon.repository.HeroMediaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/hero-media")
@RequiredArgsConstructor
public class HeroMediaController {

    private final HeroMediaRepository heroMediaRepository;

    @GetMapping
    public ResponseEntity<List<HeroMedia>> listar() {
        return ResponseEntity.ok(heroMediaRepository.findByActivoTrueOrderByOrdenAsc());
    }
}
