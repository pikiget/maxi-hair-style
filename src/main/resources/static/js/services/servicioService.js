const ServicioService={
  listar:()=>API.get('/servicios'),
  getById:id=>API.get('/servicios/'+id),
};
