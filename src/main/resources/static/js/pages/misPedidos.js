const MisPedidosPage = {
  abrirResena({ productoId, pedidoId, nombre }) {
    openModal('Dejar reseña', `
      <p style="font-size:12px;color:var(--t3);margin-bottom:16px">${H.esc(nombre)}</p>
      <div style="margin-bottom:16px">
        <div style="font-size:10px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:var(--t3);margin-bottom:8px">Calificación</div>
        <div id="resStars" style="display:flex;gap:4px;font-size:28px">
          ${[1,2,3,4,5].map(n=>`<span data-v="${n}" onclick="MisPedidosPage._setStar(${n})"
            style="cursor:pointer;color:var(--pearl);transition:color .15s">★</span>`).join('')}
        </div>
        <input type="hidden" id="resCalif" value="0">
      </div>
      <div class="form-group">
        <label class="form-label" style="font-size:10px">Comentario</label>
        <textarea class="form-input" id="resComentario" rows="4" placeholder="Cuéntanos tu experiencia con este producto..." style="resize:vertical"></textarea>
      </div>`,
      `<button class="btn btn-outline" onclick="closeModal()">cancelar</button>
       <button class="btn btn-gold" onclick="MisPedidosPage._enviarResena(${productoId},${pedidoId})">publicar reseña</button>`
    );
  },
  _setStar(n) {
    document.getElementById('resCalif').value = n;
    document.querySelectorAll('#resStars span').forEach(s => {
      s.style.color = +s.dataset.v <= n ? 'var(--gold)' : 'var(--pearl)';
    });
  },
  async _enviarResena(productoId, pedidoId) {
    const calif = parseInt(document.getElementById('resCalif').value);
    const texto = (document.getElementById('resComentario').value || '').trim();
    if (!calif) { showToast('Selecciona una calificación', true); return; }
    if (!texto)  { showToast('Escribe un comentario', true); return; }
    try {
      await ResenaService.crear({ tipo:'PRODUCTO', productoId, pedidoId, calificacion:calif, comentario:texto });
      closeModal();
      showToast('✓ Reseña publicada, ¡gracias!');
    } catch(e) { showToast(e.message, true); }
  },

  async render() {
    if(!H.isAuth()){navigateTo('login');return;}
    document.getElementById('pageContent').innerHTML=`
      <div style="max-width:900px;margin:0 auto;padding:48px 24px">
        <h2 style="font-family:'Cormorant Garamond',serif;font-size:38px;font-weight:400;margin-bottom:8px">Mis Pedidos</h2>
        <p style="font-size:13px;color:var(--t3);margin-bottom:32px">Historial de tus compras.</p>
        <div id="pedList"></div>
      </div>`;
    try{
      const list = await PedidoService.misPedidos();
      if(!list.length){
        document.getElementById('pedList').innerHTML=`
          <div style="text-align:center;padding:64px 0">
            <i class="fa-solid fa-box" style="font-size:56px;display:block;margin-bottom:16px;color:var(--t4)"></i>
            <h3 style="font-family:'Cormorant Garamond',serif;font-size:24px">Aún no tienes pedidos</h3>
          </div>`;
        return;
      }
      document.getElementById('pedList').innerHTML = list.map(p => {
        const descuento = Number(p.descuento || 0);
        return `
          <div style="border:1px solid var(--pearl);background:var(--white);padding:24px;margin-bottom:12px">
            <!-- Cabecera -->
            <div style="display:flex;justify-content:space-between;margin-bottom:12px;flex-wrap:wrap;gap:8px">
              <div style="display:flex;align-items:center;gap:10px">
                <span style="font-size:11px;color:var(--t4);font-family:monospace">#${p.id}</span>
                <span class="badge ${H.pedidoBadge(p.estado)}">${p.estado}</span>
              </div>
              <span style="font-size:11px;color:var(--t4)">${H.fDateTime(p.createdAt)}</span>
            </div>

            <!-- Items -->
            ${(p.detalles||[]).map(d=>`
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;padding:5px 0;gap:8px">
                <span style="color:var(--t2);flex:1">${H.esc(d.productoNombre)} × ${d.cantidad}${d.productoSku ? `<span style="font-size:10px;color:var(--t4);margin-left:6px;font-family:monospace">[${H.esc(d.productoSku)}]</span>` : ''}</span>
                <span style="color:var(--t3);flex-shrink:0">S/ ${Number(d.subtotal).toFixed(2)}</span>
                ${p.estado==='ENTREGADO' && d.productoId
                  ? `<button onclick="MisPedidosPage.abrirResena({productoId:${d.productoId},pedidoId:${p.id},nombre:'${H.escJs(d.productoNombre)}'})"
                      style="flex-shrink:0;padding:3px 10px;border:1px solid var(--pearl);background:transparent;color:var(--t3);font-size:10px;letter-spacing:.8px;text-transform:uppercase;cursor:pointer;font-family:inherit;transition:all .2s"
                      onmouseover="this.style.borderColor='var(--gold-b)';this.style.color='var(--t1)'"
                      onmouseout="this.style.borderColor='var(--pearl)';this.style.color='var(--t3)'">
                      ✍ reseñar
                    </button>`
                  : ''}
              </div>`).join('')}

            <!-- Totales -->
            <div style="border-top:1px solid var(--pearl);margin-top:12px;padding-top:12px">
              ${descuento > 0 ? `
                <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px">
                  <span style="color:#27ae60">🏷 Descuento${p.cuponCodigo?' ('+H.esc(p.cuponCodigo)+')':''}</span>
                  <span style="color:#27ae60">− S/ ${descuento.toFixed(2)}</span>
                </div>` : ''}
              <!-- Entrega -->
              <div style="display:flex;align-items:center;gap:6px;margin-top:8px;margin-bottom:2px">
                ${p.tipoEntrega === 'RECOJO_TIENDA'
                  ? `<span style="display:inline-flex;align-items:center;gap:5px;font-size:10px;background:#1a7a5e;color:#fff;padding:2px 8px;letter-spacing:.5px;text-transform:uppercase"><i class="fa-solid fa-store"></i> Recojo en tienda</span>`
                  : `<span style="display:inline-flex;align-items:center;gap:5px;font-size:10px;background:var(--gold);color:#fff;padding:2px 8px;letter-spacing:.5px;text-transform:uppercase"><i class="fa-solid fa-truck"></i> Delivery</span>`}
                ${p.direccionEntrega && p.tipoEntrega !== 'RECOJO_TIENDA'
                  ? `<span style="font-size:11px;color:var(--t3)">${H.esc(p.direccionEntrega)}</span>`
                  : ''}
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
                <span style="font-size:11px;color:var(--t4);text-transform:uppercase;letter-spacing:.5px">${H.esc(p.metodoPago||'')}</span>
                <span style="font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:600;color:var(--gold)">
                  S/ ${Number(p.total).toFixed(2)}
                </span>
              </div>
            </div>
          </div>`;
      }).join('');
    }catch(e){showToast(e.message,true);}
  }
};
