const CuponService = {
  listar:    ()       => API.get('/cupones'),
  getById:   (id)     => API.get(`/cupones/${id}`),
  crear:     (body)   => API.post('/cupones', body),
  actualizar:(id, b)  => API.put(`/cupones/${id}`, b),
  toggle:    (id)     => API.patch(`/cupones/${id}/toggle`),
  eliminar:  (id)     => API.del(`/cupones/${id}`),
};
