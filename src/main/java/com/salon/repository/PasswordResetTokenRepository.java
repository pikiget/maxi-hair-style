package com.salon.repository;

import com.salon.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDateTime;
import java.util.Optional;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    Optional<PasswordResetToken> findByEmailAndCodigoAndUsadoFalse(String email, String codigo);

    // Limpiar tokens expirados
    @Modifying
    @Query("DELETE FROM PasswordResetToken t WHERE t.expiracion < :now")
    void deleteExpired(LocalDateTime now);

    // Contar intentos recientes (anti-spam)
    @Query("SELECT COUNT(t) FROM PasswordResetToken t WHERE t.email = :email AND t.expiracion > :since")
    long countRecentByEmail(String email, LocalDateTime since);
}
