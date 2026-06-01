const EspecialistaService = {
  listar: () => API.get('/especialistas'),
  getById: (id) => API.get(`/especialistas/${id}`),
  crear: (d) => API.post('/especialistas', d),
  actualizar: (id, d) => API.put(`/especialistas/${id}`, d),
};
