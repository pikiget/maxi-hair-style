package com.salon.controller;

import com.salon.dto.request.QuizRequest;
import com.salon.dto.response.QuizResponse;
import com.salon.service.interfaces.IQuizService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/quiz")
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class QuizController {

    private final IQuizService quizService;

    @PostMapping
    public ResponseEntity<QuizResponse> guardar(
            @Valid @RequestBody QuizRequest request, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(quizService.guardar(request, auth.getName()));
    }

    @GetMapping("/mios")
    public ResponseEntity<List<QuizResponse>> misDiagnosticos(Authentication auth) {
        return ResponseEntity.ok(quizService.misDiagnosticos(auth.getName()));
    }
}
