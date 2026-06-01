package com.salon.service.email;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

@Service
@Slf4j
public class BrevoEmailService implements EmailService {

    @Value("${brevo.api-key:}")
    private String apiKey;

    @Value("${brevo.sender-email:noreply@maisonbelle.com}")
    private String senderEmail;

    @Value("${brevo.sender-name:Maison Belle}")
    private String senderName;

    private final HttpClient httpClient = HttpClient.newHttpClient();

    @Override
    public void enviarCodigoRecuperacion(String destinatario, String nombre, String codigo) {
        if (apiKey == null || apiKey.isBlank()) {
            log.warn("⚠️ Brevo API key no configurada. Código para {}: {}", destinatario, codigo);
            return;
        }

        String htmlContent = """
            <div style="font-family:'Helvetica Neue',Arial,sans-serif;max-width:500px;margin:0 auto;padding:40px 32px;background:#fdfcfa">
              <div style="text-align:center;margin-bottom:32px">
                <h1 style="font-family:Georgia,serif;font-size:28px;font-weight:400;color:#1a1714;letter-spacing:2px;margin:0">
                  MAISON <span style="color:#b8860b;font-style:italic;font-weight:600">BELLE</span>
                </h1>
              </div>
              <div style="background:#ffffff;border:1px solid #ede7db;padding:40px 32px;text-align:center">
                <h2 style="font-family:Georgia,serif;font-size:22px;font-weight:400;color:#1a1714;margin:0 0 8px">
                  Recuperación de contraseña
                </h2>
                <p style="font-size:13px;color:#9e9590;margin:0 0 28px">
                  Hola %s, usa este código para restablecer tu contraseña:
                </p>
                <div style="background:#f9f3e3;border:2px solid #e8d5a3;padding:20px;margin:0 auto 24px;display:inline-block">
                  <span style="font-family:monospace;font-size:36px;font-weight:700;letter-spacing:8px;color:#b8860b">%s</span>
                </div>
                <p style="font-size:12px;color:#c4bbb4;margin:0">
                  Este código expira en <strong>10 minutos</strong>.<br>
                  Si no solicitaste este cambio, ignora este correo.
                </p>
              </div>
              <p style="text-align:center;font-size:10px;color:#c4bbb4;margin-top:24px;letter-spacing:1px">
                © 2026 Maison Belle · Salón & Spa de Belleza
              </p>
            </div>
            """.formatted(nombre, codigo);

        String jsonBody = """
            {
              "sender": {"name": "%s", "email": "%s"},
              "to": [{"email": "%s", "name": "%s"}],
              "subject": "Código de recuperación - Maison Belle",
              "htmlContent": %s
            }
            """.formatted(
                senderName, senderEmail,
                destinatario, nombre,
                escapeJson(htmlContent)
            );

        try {
            HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://api.brevo.com/v3/smtp/email"))
                .header("accept", "application/json")
                .header("content-type", "application/json")
                .header("api-key", apiKey)
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                log.info("✅ Email enviado a {}", destinatario);
            } else {
                log.error("❌ Error enviando email: {} - {}", response.statusCode(), response.body());
            }
        } catch (Exception e) {
            log.error("❌ Error enviando email a {}: {}", destinatario, e.getMessage());
        }
    }

    private String escapeJson(String text) {
        return "\"" + text
            .replace("\\", "\\\\")
            .replace("\"", "\\\"")
            .replace("\n", "\\n")
            .replace("\r", "")
            .replace("\t", "\\t")
            + "\"";
    }
}
