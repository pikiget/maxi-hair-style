const PedidoService = {
  listar: (params='') => API.get('/admin/pedidos?' + params),
  cambiarEstado: (id, estado) => API.put(`/admin/pedidos/${id}/estado?estado=${estado}`),
  actualizarBoleta: (id, body) => API.patch(`/admin/pedidos/${id}/boleta`, body),
};
