package com.salonadmin.repository;

import com.salonadmin.entity.Auditoria;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditoriaRepository extends JpaRepository<Auditoria, Long> {
    Page<Auditoria> findByTablaAfectadaAndIdRegistro(String tabla, Long idRegistro, Pageable pageable);
    Page<Auditoria> findAllByOrderByFechaDesc(Pageable pageable);
}
