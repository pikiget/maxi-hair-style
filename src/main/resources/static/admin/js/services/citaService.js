const CitaService = {
  listarTodas: () => API.get('/admin/citas'),
  cambiarEstado: (id, estado) => API.put(`/admin/citas/${id}/estado?estado=${estado}`),
};
