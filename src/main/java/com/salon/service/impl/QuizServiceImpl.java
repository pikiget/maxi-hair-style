package com.salon.service.impl;

import com.salon.dto.request.QuizRequest;
import com.salon.dto.response.QuizResponse;
import com.salon.entity.QuizResultado;
import com.salon.entity.Usuario;
import com.salon.enums.AccionAuditoria;
import com.salon.exception.ResourceNotFoundException;
import com.salon.repository.QuizResultadoRepository;
import com.salon.repository.UsuarioRepository;
import com.salon.service.interfaces.IAuditoriaService;
import com.salon.service.interfaces.IQuizService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class QuizServiceImpl implements IQuizService {

    private final QuizResultadoRepository quizRepository;
    private final UsuarioRepository usuarioRepository;
    private final IAuditoriaService auditoriaService;

    @Override
    public QuizResponse guardar(QuizRequest request, String email) {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        String solucionesCsv = CollectionUtils.isEmpty(request.getSoluciones())
                ? null
                : String.join(",", request.getSoluciones());

        String productosCsv = CollectionUtils.isEmpty(request.getProductosRecomendados())
                ? null
                : request.getProductosRecomendados().stream()
                    .map(String::valueOf).collect(Collectors.joining(","));

        int totalRec = CollectionUtils.isEmpty(request.getProductosRecomendados())
                ? 0 : request.getProductosRecomendados().size();

        // Si es para el propio usuario, no guardamos nombre destinatario
        String nombreDest = request.getParaQuien() != null && request.getParaQuien().name().equals("OTRO")
                ? (request.getNombreDestinatario() != null ? request.getNombreDestinatario().trim() : null)
                : null;

        QuizResultado quiz = QuizResultado.builder()
                .usuario(usuario)
                .paraQuien(request.getParaQuien())
                .nombreDestinatario(nombreDest)
                .textura(request.getTextura())
                .cuero(request.getCuero())
                .estado(request.getEstado())
                .soluciones(solucionesCsv)
                .productosRecomendados(productosCsv)
                .totalRecomendados(totalRec)
                .build();

        QuizResultado guardado = quizRepository.save(quiz);

        auditoriaService.registrar("tb_quiz_resultado", AccionAuditoria.CREATE,
                guardado.getId(), null, "Quiz capilar realizado");

        return QuizResponse.from(guardado);
    }

    @Override
    @Transactional(readOnly = true)
    public List<QuizResponse> misDiagnosticos(String email) {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
        return quizRepository.findByUsuarioIdOrderByCreatedAtDesc(usuario.getId())
                .stream().map(QuizResponse::from).toList();
    }
}
