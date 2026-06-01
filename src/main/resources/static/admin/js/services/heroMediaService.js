const HeroMediaService = {
  listar:    ()       => API.get('/admin/hero-media'),
  crear:     (body)   => API.post('/admin/hero-media', body),
  actualizar:(id,b)   => API.put('/admin/hero-media/' + id, b),
  eliminar:  (id)     => API.delete('/admin/hero-media/' + id),
};
