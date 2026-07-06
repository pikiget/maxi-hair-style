const CarritoPage = {
  _cuponAplicado: null, // { codigo, descuentoCalculado, descripcion, tipo, valor }

  async render() {
    if(!H.isAuth()){navigateTo('login');return;}
    this._cuponAplicado = null;
    const pc=document.getElementById('pageContent');
    pc.innerHTML=`<div style="max-width:1000px;margin:0 auto;padding:48px 24px">
      <h2 style="font-family:'Cormorant Garamond',serif;font-size:38px;font-weight:400;margin-bottom:32px">Mi Carrito</h2>
      <div id="carritoContent"></div></div>`;
    this.load();
  },

  async load() {
    try{
      const cart=await CarritoService.get();
      const items=cart?.items||[];
      if(!items.length){
        document.getElementById('carritoContent').innerHTML=`
          <div style="text-align:center;padding:64px 0">
            <i class="fa-solid fa-cart-shopping" style="font-size:56px;display:block;margin-bottom:16px;color:var(--t4)"></i>
            <h3 style="font-family:'Cormorant Garamond',serif;font-size:24px;margin-bottom:8px">Tu carrito está vacío</h3>
            <p style="font-size:13px;color:var(--t3);margin-bottom:24px">Agrega productos desde nuestra tienda.</p>
            <button class="btn-primary" onclick="navigateTo('productos')">ir a la tienda</button>
          </div>`;
        return;
      }

      const subtotal = cart.total || 0;
      const descuento = this._cuponAplicado ? Number(this._cuponAplicado.descuentoCalculado) : 0;
      const subtotalConDesc = Math.max(subtotal - descuento, 0);
      const total = subtotalConDesc;

      document.getElementById('carritoContent').innerHTML=`
        <div style="display:flex;flex-wrap:wrap;gap:28px;align-items:flex-start">
          <!-- Items -->
          <div style="flex:1 1 340px;min-width:0">${items.map(i=>`
            <div style="border:1px solid var(--pearl);background:var(--white);padding:14px;margin-bottom:8px;display:flex;align-items:center;gap:12px;flex-wrap:wrap">
              <div style="width:56px;height:56px;background:var(--cream);display:flex;align-items:center;justify-content:center;flex-shrink:0">
                ${i.productoImagen
                  ?`<img src="${i.productoImagen}" style="width:100%;height:100%;object-fit:contain">`
                  :'<i class="fa-solid fa-bottle-droplet" style="font-size:24px;color:var(--t3)"></i>'}
              </div>
              <div style="flex:1 1 150px;min-width:110px">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                  <div style="font-size:13px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${H.esc(i.productoNombre)}</div>
                  ${i.esPromocion ? '<span style="background:#c0392b;color:#fff;font-size:7px;letter-spacing:1px;text-transform:uppercase;padding:2px 6px;flex-shrink:0">oferta</span>' : ''}
                  ${i.esNuevo && !i.esPromocion ? '<span style="background:#1a7a5e;color:#fff;font-size:7px;letter-spacing:1px;text-transform:uppercase;padding:2px 6px;flex-shrink:0">nuevo</span>' : ''}
                </div>
                <div style="font-size:11px;color:var(--t4)">${i.productoSku ? `SKU: <span style="font-family:monospace">${H.esc(i.productoSku)}</span>` : ''}</div>
                <div style="font-size:12px;color:var(--t3);display:flex;align-items:center;gap:6px">
                  <span>S/ ${Number(i.precioUnitario).toFixed(2)}</span>
                  ${i.esPromocion && i.precioOriginal && Number(i.precioOriginal) > Number(i.precioUnitario)
                    ? `<span style="text-decoration:line-through;color:var(--t4);font-size:11px">S/ ${Number(i.precioOriginal).toFixed(2)}</span>` : ''}
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:10px;margin-left:auto;flex-shrink:0">
                <div style="display:flex;align-items:center;gap:6px">
                  <button style="width:28px;height:28px;border:1px solid var(--pearl);background:var(--white);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:12px"
                    onclick="CarritoPage.updateQty(${i.itemId},${i.cantidad-1})">−</button>
                  <span style="width:28px;text-align:center;font-size:13px;font-weight:500">${i.cantidad}</span>
                  <button style="width:28px;height:28px;border:1px solid var(--pearl);background:var(--white);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:12px"
                    onclick="CarritoPage.updateQty(${i.itemId},${i.cantidad+1})">+</button>
                </div>
                <span style="font-family:'Cormorant Garamond',serif;font-size:16px;font-weight:600;min-width:54px;text-align:right">S/ ${Number(i.subtotal).toFixed(0)}</span>
                <button style="background:none;border:none;cursor:pointer;color:var(--t4);font-size:14px;padding:4px" onclick="CarritoPage.remove(${i.itemId})">✕</button>
              </div>
            </div>`).join('')}
          </div>

          <!-- Resumen -->
          <div style="flex:0 1 340px;min-width:0;max-width:100%;border:1px solid var(--pearl);background:var(--white);padding:24px;position:sticky;top:100px">
            <h3 style="font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:500;margin-bottom:20px">Resumen</h3>

            <!-- Cupón -->
            <div style="margin-bottom:16px">
              <div style="font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--t3);margin-bottom:6px">¿Tienes un cupón?</div>
              <div id="cuponArea">
                <div style="display:flex;gap:6px">
                  <input id="cuponInput" class="form-input" placeholder="Código de cupón"
                    style="flex:1;font-size:12px;text-transform:uppercase"
                    oninput="this.value=this.value.toUpperCase()"
                    onkeydown="if(event.key==='Enter')CarritoPage.aplicarCupon()">
                  <button onclick="CarritoPage.aplicarCupon()"
                    style="padding:0 14px;background:var(--t1);color:#fff;border:none;font-size:11px;cursor:pointer;letter-spacing:.5px;white-space:nowrap">
                    aplicar
                  </button>
                </div>
              </div>
            </div>

            <!-- Totales -->
            <div style="font-size:13px;margin-bottom:8px;display:flex;justify-content:space-between">
              <span style="color:var(--t3)">Subtotal</span>
              <span>S/ ${Number(subtotal).toFixed(2)}</span>
            </div>

            <div id="descuentoLine" style="${descuento>0?'':'display:none'};font-size:13px;margin-bottom:8px;display:flex;justify-content:space-between;color:#27ae60">
              <span>🏷 Descuento${this._cuponAplicado?' ('+this._cuponAplicado.codigo+')':''}</span>
              <span>− S/ ${descuento.toFixed(2)}</span>
            </div>

            <div style="border-top:1px solid var(--pearl);padding-top:12px;margin-top:12px;display:flex;justify-content:space-between;font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:600">
              <span>Total</span>
              <span style="color:var(--gold)">S/ ${total.toFixed(2)}</span>
            </div>
            <div style="margin-top:10px;padding:10px 14px;background:var(--cream);border:1px solid var(--pearl);display:flex;align-items:flex-start;gap:8px">
              <i class="fa-solid fa-truck" style="color:var(--gold);font-size:12px;margin-top:2px;flex-shrink:0"></i>
              <span style="font-size:11px;color:var(--t3);line-height:1.6">El costo de envío se calculará según tu ubicación al confirmar el pedido.</span>
            </div>

            <div id="checkoutArea">
              <button class="btn-primary btn-block" style="margin-top:24px" onclick="CarritoPage.showCheckout()">
                proceder al pago
              </button>
            </div>
          </div>
        </div>`;

      // Restaurar estado del cupón si ya estaba aplicado
      if (this._cuponAplicado) {
        document.getElementById('cuponArea').innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;background:#f0faf4;border:1px solid #27ae60;padding:8px 12px;border-radius:4px">
            <span style="font-size:12px;color:#27ae60;font-weight:600">🏷 ${H.esc(this._cuponAplicado.codigo)} aplicado</span>
            <button onclick="CarritoPage.quitarCupon()" style="background:none;border:none;cursor:pointer;color:var(--t3);font-size:12px">✕ quitar</button>
          </div>`;
      }

      this.updateBadge(items.length);
    }catch(e){showToast(e.message,true);}
  },

  async aplicarCupon() {
    const codigo = (document.getElementById('cuponInput')?.value || '').trim().toUpperCase();
    if (!codigo) { showToast('Ingresa un código de cupón', true); return; }

    const cart = await CarritoService.get().catch(()=>null);
    const subtotal = cart?.total || 0;

    try {
      const res = await CuponService.validar(codigo, subtotal);
      this._cuponAplicado = res;
      showToast(`Cupón aplicado: −S/ ${Number(res.descuentoCalculado).toFixed(2)}`);
      this.load();
    } catch(e) {
      showToast(e.message || 'Cupón inválido', true);
    }
  },

  quitarCupon() {
    this._cuponAplicado = null;
    this.load();
  },

  showCheckout(){
    document.getElementById('checkoutArea').innerHTML=`
      <div style="margin-top:20px">

        <!-- Tipo de entrega -->
        <div class="form-group">
          <label class="form-label">Tipo de entrega</label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:4px">
            <label id="ckDeliveryBtn" onclick="CarritoPage._setTipoEntrega('DELIVERY')"
              style="display:flex;align-items:center;gap:8px;padding:10px 12px;border:2px solid var(--t1);cursor:pointer;background:var(--cream);font-size:12px">
              <i class="fa-solid fa-truck" style="color:var(--gold)"></i>
              <span><strong>Delivery</strong><br><span style="font-size:10px;color:var(--t3)">Envío a domicilio</span></span>
            </label>
            <label id="ckRecojoBtn" onclick="CarritoPage._setTipoEntrega('RECOJO_TIENDA')"
              style="display:flex;align-items:center;gap:8px;padding:10px 12px;border:2px solid var(--pearl);cursor:pointer;font-size:12px">
              <i class="fa-solid fa-store" style="color:var(--t3)"></i>
              <span><strong>Recojo</strong><br><span style="font-size:10px;color:var(--t3)">Recoger en tienda</span></span>
            </label>
          </div>
          <input type="hidden" id="ckTipoEntrega" value="DELIVERY">
        </div>

        <!-- Dirección (solo Delivery) -->
        <div id="ckDirWrap" class="form-group">
          <label class="form-label">Dirección de entrega</label>
          <textarea class="form-input" id="ckDir" rows="2" style="font-size:12px" placeholder="Av. Ejemplo 123, Lima"></textarea>
        </div>

        <!-- Info recojo -->
        <div id="ckRecojoInfo" style="display:none;margin-bottom:16px;padding:12px;background:var(--cream);border:1px solid var(--pearl);font-size:12px;color:var(--t2);line-height:1.7">
          <i class="fa-solid fa-location-dot" style="color:var(--gold);margin-right:6px"></i>
          <strong>Av. Lima - Santiago de Surco</strong><br>
          <span style="font-size:11px;color:var(--t3)">Lun–Sáb 10:00am – 8:00pm · Domingo previa coordinación</span>
        </div>

        <div class="form-group">
          <label class="form-label">Método de pago</label>
          <select class="form-select" id="ckPago" style="font-size:12px">
            <option value="EFECTIVO">Efectivo</option>
            <option value="TARJETA">Tarjeta</option>
            <option value="YAPE">Yape</option>
            <option value="PLIN">Plin</option>
          </select>
        </div>
        ${CarritoPage._cuponAplicado
          ? `<div style="font-size:12px;color:#27ae60;margin-bottom:12px">🏷 Cupón <strong>${H.esc(CarritoPage._cuponAplicado.codigo)}</strong> aplicado</div>`
          : ''}
        <button class="btn-gold btn-block" onclick="CarritoPage.doCheckout()">✓ confirmar pedido</button>
        <button onclick="document.getElementById('checkoutArea').innerHTML='<button class=\\'btn-primary btn-block\\' style=\\'margin-top:24px\\' onclick=\\'CarritoPage.showCheckout()\\'>proceder al pago</button>'"
          style="width:100%;margin-top:8px;padding:10px;background:none;border:1px solid var(--pearl);font-size:11px;cursor:pointer;color:var(--t3)">
          volver
        </button>
      </div>`;
  },

  _setTipoEntrega(tipo) {
    document.getElementById('ckTipoEntrega').value = tipo;
    const isDelivery = tipo === 'DELIVERY';
    // Estilos de los botones
    document.getElementById('ckDeliveryBtn').style.borderColor = isDelivery ? 'var(--t1)' : 'var(--pearl)';
    document.getElementById('ckDeliveryBtn').style.background  = isDelivery ? 'var(--cream)' : '#fff';
    document.getElementById('ckDeliveryBtn').querySelector('i').style.color = isDelivery ? 'var(--gold)' : 'var(--t3)';
    document.getElementById('ckRecojoBtn').style.borderColor   = isDelivery ? 'var(--pearl)' : 'var(--t1)';
    document.getElementById('ckRecojoBtn').style.background    = isDelivery ? '#fff' : 'var(--cream)';
    document.getElementById('ckRecojoBtn').querySelector('i').style.color = isDelivery ? 'var(--t3)' : 'var(--gold)';
    // Mostrar/ocultar campos
    document.getElementById('ckDirWrap').style.display    = isDelivery ? '' : 'none';
    document.getElementById('ckRecojoInfo').style.display = isDelivery ? 'none' : '';
  },

  async doCheckout(){
    const tipoEntrega = document.getElementById('ckTipoEntrega')?.value || 'DELIVERY';
    const direccion   = document.getElementById('ckDir')?.value.trim() || '';
    const metodoPago  = document.getElementById('ckPago').value;
    if(!metodoPago){showToast('Selecciona un método de pago',true);return;}
    if(tipoEntrega === 'DELIVERY' && !direccion){showToast('Ingresa una dirección de entrega',true);return;}

    try{
      const cart     = await CarritoService.get();
      const items    = cart?.items || [];
      const subtotal = cart?.total || 0;
      const descuento= this._cuponAplicado ? Number(this._cuponAplicado.descuentoCalculado) : 0;
      const total    = Math.max(subtotal - descuento, 0);

      const payload = {
        tipoEntrega,
        direccionEntrega: tipoEntrega === 'RECOJO_TIENDA' ? 'Recojo en tienda' : direccion,
        metodoPago,
        cuponCodigo: this._cuponAplicado ? this._cuponAplicado.codigo : null,
      };

      await CarritoService.checkout(payload);

      // Notificar por WhatsApp
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      WhatsAppService.pedidoConfirmado({
        cliente:    user.nombreCompleto || user.email || 'Cliente',
        items, subtotal, total, metodoPago, descuento,
        tipoEntrega,
        direccion:  tipoEntrega === 'RECOJO_TIENDA' ? null : direccion,
        cupon:      this._cuponAplicado?.codigo
      });

      this._cuponAplicado = null;
      showToast('¡Pedido creado! Abriendo WhatsApp…');
      this.updateBadge(0);
      navigateTo('misPedidos');
    }catch(e){showToast(e.message,true);}
  },

  async updateQty(id,q){
    try{if(q<=0){await CarritoService.remove(id)}else{await CarritoService.updateQty(id,q)}this.load();}
    catch(e){showToast(e.message,true);}
  },
  async remove(id){
    try{await CarritoService.remove(id);showToast('Eliminado');this.load();}
    catch(e){showToast(e.message,true);}
  },
  async addToCart(prodId,btn){
    if(!H.isAuth()){navigateTo('login');return;}
    try{await CarritoService.add(prodId,1);showToast('✓ Agregado al carrito');
      const b=document.getElementById('cartBadge');if(b)b.textContent=+(b.textContent||0)+1;
    }catch(e){showToast(e.message,true);}
  },
  updateBadge(n){const b=document.getElementById('cartBadge');if(b)b.textContent=n;}
};
