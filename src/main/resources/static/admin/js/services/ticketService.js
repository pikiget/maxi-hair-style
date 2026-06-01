const TicketService = {
  listar:          (estado)         => API.get('/tickets' + (estado ? `?estado=${estado}` : '')),
  getById:         (id)             => API.get(`/tickets/${id}`),
  getByCodigo:     (codigo)         => API.get(`/tickets/codigo/${codigo}`),
  crearDesdeCita:  (citaId)         => API.post(`/tickets/cita/${citaId}`),
  cambiarEstado:   (id, estado)     => API.patch(`/tickets/${id}/estado?estado=${estado}`),
  toggleServicio:  (tid, tsId, val) => API.patch(`/tickets/${tid}/servicio/${tsId}/toggle?completado=${val}`),
  agregarServicio: (tid, srvId)     => API.post(`/tickets/${tid}/servicio/${srvId}`),
  vincularPedido:  (tid, pid)       => API.patch(`/tickets/${tid}/pedido/${pid}`),
  actualizarMonto: (id, body)       => API.patch(`/tickets/${id}/monto`, body),
};
