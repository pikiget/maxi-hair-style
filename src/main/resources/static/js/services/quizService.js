const QuizService = {
  guardar: (data) => API.post('/quiz', data),
  mios:    () => API.get('/quiz/mios'),
};
