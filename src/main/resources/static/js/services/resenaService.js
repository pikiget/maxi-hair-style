const ResenaService = {
  crear(data)         { return API.post('/resenas', data); },
  porProducto(id)     { return API.get(`/resenas/producto/${id}`); },
  porServicio(id)     { return API.get(`/resenas/servicio/${id}`); },
};
