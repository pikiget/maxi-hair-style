const AuthService = {
  login: (email, password) => API.post('/auth/login', { email, password }),
  register: (d) => API.post('/auth/register', d),
  me: () => API.get('/auth/me'),

  // Password reset
  forgotPassword: (email) => API.post('/auth/forgot-password', { email }),
  verifyCode: (email, codigo) => API.post('/auth/verify-code', { email, codigo }),
  resetPassword: (email, codigo, nuevaPassword) => API.post('/auth/reset-password', { email, codigo, nuevaPassword }),
};
