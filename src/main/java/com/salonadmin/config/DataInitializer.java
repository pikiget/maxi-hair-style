package com.salonadmin.config;

import com.salonadmin.entity.Usuario;
import com.salonadmin.enums.Rol;
import com.salonadmin.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    private static final String ADMIN_EMAIL    = "admin@salon.com";
    private static final String ADMIN_PASSWORD = "Admin123!";

    @Override
    public void run(ApplicationArguments args) {
        // Verificar si ya existe algún ADMIN
        boolean existeAdmin = usuarioRepository.findAll()
                .stream()
                .anyMatch(u -> u.getRol() == Rol.ADMIN);

        if (!existeAdmin) {
            Usuario admin = Usuario.builder()
                    .nombre("Admin")
                    .apellido("Principal")
                    .email(ADMIN_EMAIL)
                    .password(passwordEncoder.encode(ADMIN_PASSWORD))
                    .rol(Rol.ADMIN)
                    .activo(true)
                    .build();

            usuarioRepository.save(admin);
            log.info("========================================");
            log.info("  ✅ Usuario ADMIN creado exitosamente");
            log.info("  📧 Email:      {}", ADMIN_EMAIL);
            log.info("  🔑 Contraseña: {}", ADMIN_PASSWORD);
            log.info("========================================");
        } else {
            log.info("✅ Usuario ADMIN ya existe en la base de datos.");
        }
    }
}
