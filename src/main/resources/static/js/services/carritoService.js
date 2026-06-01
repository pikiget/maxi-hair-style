const CarritoService={
  get:()=>API.get('/carrito'),
  add:(productoId,cantidad)=>API.post('/carrito/agregar',{productoId,cantidad}),
  updateQty:(itemId,cant)=>API.put('/carrito/items/'+itemId+'?cantidad='+cant),
  remove:itemId=>API.del('/carrito/items/'+itemId),
  vaciar:()=>API.del('/carrito/vaciar'),
  checkout:d=>API.post('/carrito/checkout',d),
};

const CuponService={
  validar:(codigo,subtotal)=>API.get(`/cupones/validar?codigo=${encodeURIComponent(codigo)}&subtotal=${subtotal}`),
};

