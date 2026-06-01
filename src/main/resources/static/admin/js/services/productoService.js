const ProductoService = {
  listar: (params='') => API.get('/productos?' + params),
  getById: (id) => API.get(`/productos/${id}`),
  crear: (d) => API.post('/productos', d),
  actualizar: (id, d) => API.put(`/productos/${id}`, d),
  eliminar: (id) => API.del(`/productos/${id}`),
  stockBajo: () => API.get('/productos/stock-bajo'),
  ajustarStock: (id, d) => API.post(`/productos/${id}/stock`, d),
  generarSku: () => API.get('/productos/generar-sku'),
};
