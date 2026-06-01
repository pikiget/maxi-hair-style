package com.salon.config;

// Este archivo ya no registra resource handlers.
// La configuración de /uploads/** está en WebConfig.java
// Se mantiene para no romper imports existentes.
import org.springframework.context.annotation.Configuration;

@Configuration
public class FileUploadConfig {
    // vacío — ver WebConfig.java
}
