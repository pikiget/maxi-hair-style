package com.salon.service.interfaces;

import com.salon.dto.request.QuizRequest;
import com.salon.dto.response.QuizResponse;

import java.util.List;

public interface IQuizService {
    QuizResponse guardar(QuizRequest request, String email);
    List<QuizResponse> misDiagnosticos(String email);
}
