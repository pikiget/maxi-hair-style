const ProductoService = {
  listar: (p = '') => API.get('/productos?' + p),
  getById: id => API.get('/productos/' + id),
  listarCategorias: () => API.get('/categorias/productos'),
};
