const ProductoDetallePage = {
  _id: null,

  async render() {
    if (!this._id) { navigateTo('productos'); return; }

    // Estado de carga premium
    document.getElementById('pageContent').innerHTML = `
      <div style="min-height:70vh;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:20px">
        <div style="font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:300;color:var(--t3);letter-spacing:3px">cargando</div>
        <div style="width:48px;height:1px;background:var(--pearl);position:relative;overflow:hidden">
          <div style="position:absolute;inset:0;background:var(--gold);animation:loaderSlide 1.2s ease-in-out infinite"></div>
        </div>
      </div>`;

    try {
      const [p, todosRaw] = await Promise.all([
        ProductoService.getById(this._id),
        ProductoService.listar('size=50').catch(() => [])
      ]);

      const todos = todosRaw.content || todosRaw;
      const inStock = p.stockActual > 0;

      // Productos relacionados: misma categoría primero, luego otros — hasta 10
      let related = todos.filter(x => x.id !== p.id && x.categoriaId === p.categoriaId).slice(0, 10);
      if (related.length < 6) {
        const otros = todos.filter(x => x.id !== p.id && !related.find(r => r.id === x.id));
        related = [...related, ...otros.slice(0, 10 - related.length)];
      }

      document.getElementById('pageContent').innerHTML = `
        <div id="detalleWrap" style="max-width:1240px;margin:0 auto;padding:40px 48px 80px">

          <!-- Breadcrumb -->
          <nav class="detalle-breadcrumb">
            <span class="bc-link" onclick="navigateTo('home')">Inicio</span>
            <span class="bc-sep">›</span>
            <span class="bc-link" onclick="navigateTo('productos')">Tienda</span>
            ${p.categoriaNombre ? `<span class="bc-sep">›</span><span style="color:var(--t4)">${H.esc(p.categoriaNombre)}</span>` : ''}
            <span class="bc-sep">›</span>
            <span style="color:var(--t2)">${H.esc(p.nombre)}</span>
          </nav>

          <!-- Grid principal -->
          <div class="detalle-grid" id="detalleGrid">

            <!-- Imagen -->
            <div class="detalle-img-box">
              ${p.imagenUrl
                ? `<img src="${p.imagenUrl}" alt="${H.esc(p.nombre)}" style="object-position:${p.imagenPosicion||'50% 50%'}">`
                : '<i class="fa-solid fa-bottle-droplet" style="font-size:96px;color:var(--t4)"></i>'}
              <div style="position:absolute;top:18px;left:18px;display:flex;flex-direction:column;gap:6px;z-index:1">
                ${p.esCombo ? '<span style="background:var(--gold);color:#fff;font-size:9px;letter-spacing:1.5px;text-transform:uppercase;padding:6px 14px">Combo</span>' : ''}
                ${H.badgesHtml(p)}
              </div>
              ${!inStock ? '<div style="position:absolute;top:18px;right:18px;background:#c0392b;color:#fff;font-size:9px;letter-spacing:1.5px;text-transform:uppercase;padding:6px 14px">Agotado</div>' : ''}
            </div>

            <!-- Info -->
            <div class="detalle-info">
              <div class="detalle-cat">${H.esc(p.categoriaNombre || 'producto')}</div>
              <h1 class="detalle-nombre">${H.esc(p.nombre)}</h1>
              ${p.marca ? `<div class="detalle-marca">Por ${H.esc(p.marca)}</div>` : '<div style="margin-bottom:8px"></div>'}
              ${p.sku ? `<div style="font-family:monospace;font-size:11px;color:var(--t4);letter-spacing:.5px;margin-bottom:20px">SKU: ${H.esc(p.sku)}</div>` : ''}
              <div class="detalle-sep"></div>
              ${ProductosPage._precioHtml(p, true)}
              ${p.descripcion ? `<p class="detalle-desc">${H.esc(p.descripcion)}</p>` : ''}
              <div class="detalle-stock">
                <span class="detalle-stock-dot" style="background:${inStock ? '#27ae60' : '#c0392b'}"></span>
                <span class="detalle-stock-txt">${inStock ? `${p.stockActual} unidades disponibles` : 'Sin stock disponible'}</span>
              </div>

              ${isLoggedIn() && inStock
                ? `<button id="dpAddBtn" class="detalle-btn-main" onclick="ProductoDetallePage.addToCart(${p.id})">+ Agregar al carrito</button>`
                : !isLoggedIn()
                  ? `<button class="detalle-btn-main" onclick="navigateTo('login')">Ingresar para comprar</button>`
                  : `<button class="detalle-btn-main" disabled>Sin stock disponible</button>`}
              <button class="detalle-btn-back" onclick="navigateTo('productos')">← Volver a la tienda</button>
            </div>
          </div>

          <!-- Ficha técnica -->
          ${ProductoDetallePage._renderFicha(p.fichaTecnica)}

          <!-- Reseñas -->
          <div id="resenasProd" style="margin-top:64px"></div>

          <!-- Relacionados -->
          ${related.length ? `
          <div style="margin-top:64px">
            <div class="detalle-related-title">
              <div class="detalle-related-line"></div>
              <span class="detalle-related-label">También te puede interesar</span>
              <div class="detalle-related-line"></div>
            </div>
            <div class="hs-wrap hs-sm" style="padding:0 52px">
              <button class="hs-nav hs-prev" onclick="HS.prev('hs-related')">&#8249;</button>
              <div class="hs-viewport">
                <div class="hs-track" id="hs-related-track">${ProductosPage.renderCards(related)}</div>
              </div>
              <button class="hs-nav hs-next" onclick="HS.next('hs-related')">&#8250;</button>
              <div class="hs-dots" id="hs-related-dots"></div>
            </div>
          </div>` : ''}

        </div>`;

      // Cargar reseñas
      ProductoDetallePage._cargarResenas(p.id, 'producto');

      // Animaciones
      requestAnimationFrame(() => {
        // Grid principal — GSAP (no tiene transition:all)
        gsap.fromTo('#detalleGrid > div',
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: .7, stagger: .15, ease: 'power3.out' }
        );

        // Relacionados — inicializar slider
        if (related.length) {
          HS.init('hs-related');
        }
      });

    } catch(e) {
      showToast(e.message, true);
      navigateTo('productos');
    }
  },

  _renderFicha(json) {
    if (!json) return '';
    let data;
    try { data = JSON.parse(json); } catch { return ''; }
    const rows = data.rows || [];
    if (!rows.length) return '';
    const cols = data.cols || 1;

    const renderRow = (r, i) => `
      <tr>
        <td style="padding:11px 16px;font-size:12px;font-weight:600;color:var(--t1);width:42%;border-bottom:1px solid var(--pearl);background:${i%2===0?'var(--cream)':'#fff'}">${H.esc(r.clave)}</td>
        <td style="padding:11px 16px;font-size:12px;color:var(--t2);border-bottom:1px solid var(--pearl);background:${i%2===0?'var(--cream)':'#fff'}">${H.esc(r.valor)}</td>
      </tr>`;

    let tableHtml;
    if (cols === 2 && rows.length > 2) {
      const mid  = Math.ceil(rows.length / 2);
      const col1 = rows.slice(0, mid);
      const col2 = rows.slice(mid);
      tableHtml = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
          <table style="width:100%;border-collapse:collapse;border:1px solid var(--pearl)">
            ${col1.map(renderRow).join('')}
          </table>
          <table style="width:100%;border-collapse:collapse;border:1px solid var(--pearl)">
            ${col2.map(renderRow).join('')}
          </table>
        </div>`;
    } else {
      tableHtml = `
        <table style="width:100%;border-collapse:collapse;border:1px solid var(--pearl)">
          ${rows.map(renderRow).join('')}
        </table>`;
    }

    return `
      <div style="margin-top:48px">
        <div class="detalle-related-title" style="margin-bottom:24px">
          <div class="detalle-related-line"></div>
          <span class="detalle-related-label">Ficha técnica</span>
          <div class="detalle-related-line"></div>
        </div>

        <!-- Wrapper colapsable -->
        <div id="fichaCollapseWrap" data-open="0"
          style="position:relative;max-height:210px;overflow:hidden;transition:max-height .55s cubic-bezier(.4,0,.2,1)">
          ${tableHtml}
          <!-- Degradado fade -->
          <div id="fichaFade"
            style="position:absolute;bottom:0;left:0;right:0;height:130px;background:linear-gradient(to bottom,transparent,#fafafa);pointer-events:none;transition:opacity .4s ease"></div>
        </div>

        <!-- Botón ver más / ver menos -->
        <div style="text-align:center;margin-top:18px">
          <button id="fichaToggleBtn" onclick="ProductoDetallePage.toggleFicha()"
            style="display:inline-flex;align-items:center;gap:8px;padding:10px 30px;border:1px solid var(--pearl);background:transparent;color:var(--t2);font-family:inherit;font-size:10px;letter-spacing:1.8px;text-transform:uppercase;cursor:pointer;transition:all .2s"
            onmouseover="this.style.background='var(--cream)';this.style.borderColor='var(--gold-b)'"
            onmouseout="this.style.background='transparent';this.style.borderColor='var(--pearl)'">
            ver más &nbsp;<i id="fichaChevron" class="fa-solid fa-chevron-down" style="font-size:9px;transition:transform .35s"></i>
          </button>
        </div>
      </div>`;
  },

  async _cargarResenas(entityId, tipo) {
    const box = document.getElementById('resenasProd');
    if (!box) return;
    try {
      const list = tipo === 'producto'
        ? await ResenaService.porProducto(entityId)
        : await ResenaService.porServicio(entityId);
      box.innerHTML = ProductoDetallePage._resenasSectionHtml(list, entityId, tipo);
    } catch { box.innerHTML = ''; }
  },

  _resenasSectionHtml(list, entityId, tipo) {
    const promedio = list.length
      ? (list.reduce((s, r) => s + r.calificacion, 0) / list.length).toFixed(1)
      : null;

    const starsFull = (n) => {
      const full = Math.round(n);
      return [1,2,3,4,5].map(i =>
        `<span style="color:${i<=full?'var(--gold)':'var(--pearl)'}">★</span>`
      ).join('');
    };

    const tarjetas = list.map(r => `
      <div style="border:1px solid var(--pearl);padding:20px 24px;background:#fff">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:10px">
          <div>
            <div style="font-size:13px;font-weight:600;color:var(--t1);margin-bottom:2px">${H.esc(r.usuarioNombre)}</div>
            <div style="font-size:16px;letter-spacing:-1px">${starsFull(r.calificacion)}</div>
          </div>
          <div style="font-size:11px;color:var(--t4)">${H.fDateTime(r.createdAt)}</div>
        </div>
        <p style="font-size:13px;color:var(--t2);line-height:1.6;margin:0">${H.esc(r.comentario)}</p>
      </div>`).join('');

    const formSection = isLoggedIn() ? `
      <div style="border:1px solid var(--gold-b);padding:24px;background:var(--cream);margin-top:8px">
        <div style="font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:var(--t3);margin-bottom:16px">
          Deja tu reseña
        </div>
        <div style="margin-bottom:16px">
          <div style="font-size:10px;color:var(--t4);margin-bottom:6px;text-transform:uppercase;letter-spacing:.8px">Calificación</div>
          <div id="resStarsInline" style="display:flex;gap:2px;font-size:32px">
            ${[1,2,3,4,5].map(n=>`<span data-v="${n}"
              onclick="ProductoDetallePage._setStarInline(${n})"
              style="cursor:pointer;color:var(--pearl);transition:color .15s;line-height:1">★</span>`).join('')}
          </div>
          <input type="hidden" id="resCalifInline" value="0">
        </div>
        <textarea id="resTextoInline" class="form-input" rows="3"
          placeholder="Cuéntanos tu experiencia con este producto..."
          style="margin-bottom:12px;resize:vertical"></textarea>
        <button onclick="ProductoDetallePage._enviarResenaInline(${entityId})"
          style="padding:10px 28px;background:var(--t1);color:#fff;border:none;font-family:inherit;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;cursor:pointer;transition:opacity .2s"
          onmouseover="this.style.opacity='.8'" onmouseout="this.style.opacity='1'">
          publicar reseña
        </button>
      </div>` : `
      <div style="text-align:center;padding:20px;border:1px dashed var(--pearl)">
        <p style="font-size:12px;color:var(--t3);margin-bottom:12px">Inicia sesión para dejar tu reseña</p>
        <button onclick="navigateTo('login')" style="padding:8px 20px;border:1px solid var(--pearl);background:transparent;font-family:inherit;font-size:11px;letter-spacing:1px;text-transform:uppercase;cursor:pointer">ingresar</button>
      </div>`;

    return `
      <div class="detalle-related-title" style="margin-bottom:24px">
        <div class="detalle-related-line"></div>
        <span class="detalle-related-label" style="display:flex;align-items:center;gap:10px">
          Reseñas
          ${promedio ? `<span style="font-size:13px;font-weight:600;color:var(--gold)">${promedio} ★</span>
          <span style="font-size:11px;color:var(--t4)">(${list.length})</span>` : ''}
        </span>
        <div class="detalle-related-line"></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px">
        ${tarjetas || `<div style="text-align:center;padding:32px 0;color:var(--t4);font-size:12px;letter-spacing:1px;text-transform:uppercase">Aún no hay reseñas — ¡sé el primero!</div>`}
      </div>
      ${formSection}`;
  },

  _setStarInline(n) {
    document.getElementById('resCalifInline').value = n;
    document.querySelectorAll('#resStarsInline span').forEach(s => {
      s.style.color = +s.dataset.v <= n ? 'var(--gold)' : 'var(--pearl)';
    });
  },

  async _enviarResenaInline(productoId) {
    const calif = parseInt(document.getElementById('resCalifInline')?.value || '0');
    const texto = (document.getElementById('resTextoInline')?.value || '').trim();
    if (!calif) { showToast('Selecciona una calificación', true); return; }
    if (!texto)  { showToast('Escribe un comentario', true); return; }
    try {
      await ResenaService.crear({ tipo: 'PRODUCTO', productoId, calificacion: calif, comentario: texto });
      showToast('✓ Reseña publicada, ¡gracias!');
      await ProductoDetallePage._cargarResenas(productoId, 'producto');
    } catch(e) { showToast(e.message, true); }
  },

  toggleFicha() {
    const wrap    = document.getElementById('fichaCollapseWrap');
    const fade    = document.getElementById('fichaFade');
    const btn     = document.getElementById('fichaToggleBtn');
    const chevron = document.getElementById('fichaChevron');
    if (!wrap) return;

    const isOpen = wrap.dataset.open === '1';
    if (isOpen) {
      // Cerrar
      wrap.style.maxHeight = '210px';
      wrap.dataset.open    = '0';
      fade.style.opacity   = '1';
      btn.innerHTML = 'ver más &nbsp;<i id="fichaChevron" class="fa-solid fa-chevron-down" style="font-size:9px;transition:transform .35s"></i>';
    } else {
      // Abrir — expande al alto real del contenido
      wrap.style.maxHeight  = wrap.scrollHeight + 'px';
      wrap.dataset.open     = '1';
      fade.style.opacity    = '0';
      btn.innerHTML = 'ver menos &nbsp;<i id="fichaChevron" class="fa-solid fa-chevron-up" style="font-size:9px;transition:transform .35s"></i>';
    }
  },

  async addToCart(id) {
    const btn = document.getElementById('dpAddBtn');
    if (btn) { btn.textContent = 'Agregando...'; btn.disabled = true; }
    try {
      await CarritoService.add(id, 1);
      showToast('✓ Agregado al carrito');
      const badge = document.getElementById('cartBadge');
      if (badge) badge.textContent = +(badge.textContent || 0) + 1;
      if (btn) {
        btn.textContent = '✓ Agregado al carrito';
        btn.style.background = 'var(--gold)';
        setTimeout(() => {
          btn.textContent = '+ Agregar al carrito';
          btn.style.background = '';
          btn.disabled = false;
        }, 2200);
      }
    } catch(e) {
      showToast(e.message, true);
      if (btn) { btn.textContent = '+ Agregar al carrito'; btn.disabled = false; }
    }
  }
};
