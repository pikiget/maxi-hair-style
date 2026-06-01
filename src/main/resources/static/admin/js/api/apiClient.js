const API = {
  baseURL: '/api/v1',

  getToken() { return localStorage.getItem('admin_token'); },

  clearSession() {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    window.location.href = '/admin/login.html';
  },

  async request(method, path, body = null, isFormData = false) {
    const headers = {};
    const token = this.getToken();

    if (!token) {
      // Si no hay token y no estamos en login, redirigir
      if (!window.location.pathname.includes('login')) {
        this.clearSession();
      }
      return;
    }

    headers['Authorization'] = `Bearer ${token}`;
    if (!isFormData) headers['Content-Type'] = 'application/json';

    const opts = { method, headers };
    if (body) opts.body = isFormData ? body : JSON.stringify(body);

    let res;
    try {
      res = await fetch(this.baseURL + path, opts);
    } catch (networkErr) {
      throw new Error('No se pudo conectar con el servidor. ¿Está corriendo el backend?');
    }

    // Token vencido o inválido
    if (res.status === 401) {
      this.clearSession();
      return;
    }

    // Sin permisos (usuario no es ADMIN)
    if (res.status === 403) {
      throw new Error('Acceso denegado: tu cuenta no tiene permisos de administrador.');
    }

    if (res.status === 204) return null;

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || `Error del servidor (${res.status})`);
    return data;
  },

  get(path)          { return this.request('GET',    path); },
  post(path, body)   { return this.request('POST',   path, body); },
  put(path, body)    { return this.request('PUT',    path, body); },
  patch(path, body)  { return this.request('PATCH',  path, body); },
  del(path)          { return this.request('DELETE', path); },
  delete(path)       { return this.request('DELETE', path); },
  upload(file, tipo = 'general') {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('tipo', tipo);
    return this.request('POST', '/admin/upload', fd, true);
  }
};
