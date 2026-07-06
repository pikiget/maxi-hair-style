package com.salon.repository;

import com.salon.entity.QuizResultado;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuizResultadoRepository extends JpaRepository<QuizResultado, Long> {
    List<QuizResultado> findByUsuarioIdOrderByCreatedAtDesc(Long usuarioId);
}
