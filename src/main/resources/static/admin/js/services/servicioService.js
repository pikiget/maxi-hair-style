const ServicioService = {
  listar: () => API.get('/servicios'),
  getById: (id) => API.get(`/servicios/${id}`),
  crear: (d) => API.post('/servicios', d),
  actualizar: (id, d) => API.put(`/servicios/${id}`, d),
  eliminar: (id) => API.del(`/servicios/${id}`),
};
