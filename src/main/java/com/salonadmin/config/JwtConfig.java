package com.salonadmin.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import lombok.Data;

@Data
@Configuration
@ConfigurationProperties(prefix = "app.jwt")
public class JwtConfig {
    private String secret = "miClaveSecretaMuyLargaParaJWTqueTieneAlMenos256bits123456";
    private long expirationMs = 86400000; // 24 horas
}
