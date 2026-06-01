package com.salonadmin.controller;

import com.salonadmin.dto.response.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/upload")
@Slf4j
public class FileUploadController {

    @Value("${file.base-dir:C:/Salon/uploads}")
    private String uploadDir;

    @PostMapping
    public ResponseEntity<?> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "tipo", defaultValue = "general") String tipo) {
        try {
            if (file.isEmpty()) return ResponseEntity.badRequest().body(ApiResponse.error("Archivo vacío"));
            Path dir = Paths.get(uploadDir, tipo);
            Files.createDirectories(dir);
            String ext = "";
            String orig = file.getOriginalFilename();
            if (orig != null && orig.contains(".")) ext = orig.substring(orig.lastIndexOf('.'));
            String filename = UUID.randomUUID() + ext;
            Files.copy(file.getInputStream(), dir.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
            String url = "/uploads/" + tipo + "/" + filename;
            return ResponseEntity.ok(ApiResponse.success("Archivo subido", Map.of("url", url, "filename", filename)));
        } catch (IOException e) {
            log.error("Error upload", e);
            return ResponseEntity.internalServerError().body(ApiResponse.error("Error: " + e.getMessage()));
        }
    }
}
