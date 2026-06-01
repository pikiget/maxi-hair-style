const CitaService={
  misCitas:()=>API.get('/citas/mis-citas'),
  crear:d=>API.post('/citas',d),
  cancelar:id=>API.put('/citas/'+id+'/cancelar'),
  disponibilidad:(e,f,s)=>API.get(`/citas/disponibilidad?especialistaId=${e}&fecha=${f}&servicioId=${s}`),
};
