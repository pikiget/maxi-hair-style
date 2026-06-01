const EspecialistaService={
  listar:()=>API.get('/especialistas'),
  porServicio:id=>API.get('/especialistas?servicioId='+id),
};
