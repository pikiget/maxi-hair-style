const DashboardService = {
  getStats:            ()     => API.get('/admin/dashboard/stats'),
  getCatProductos:     ()     => API.get('/admin/categorias/productos'),
  getCatServicios:     ()     => API.get('/admin/categorias/servicios'),
  crearCatProducto:    (d)    => API.post('/admin/categorias/productos', d),
  eliminarCatProducto: (id)   => API.del(`/admin/categorias/productos/${id}`),
  crearCatServicio:    (d)    => API.post('/admin/categorias/servicios', d),
};
