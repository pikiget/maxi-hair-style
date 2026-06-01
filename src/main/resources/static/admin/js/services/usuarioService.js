const UsuarioService = {
  listar: (params='') => API.get('/admin/usuarios?' + params),
  getById: (id) => API.get(`/admin/usuarios/${id}`),
  desactivar: (id) => API.put(`/admin/usuarios/${id}/desactivar`),
  activar: (id) => API.put(`/admin/usuarios/${id}/activar`),
  cambiarRol: (id, rol) => API.patch(`/admin/usuarios/${id}/rol?rol=${rol}`),
};
