const ProductosPage = {
  _cats: [],
  _catActiva: null,
  _subActiva: null,
  _tipoActivo: 'todos', // 'todos' | 'productos' | 'combos' | 'ofertas' | 'nuevo'
  _pag: 1,
  _PER_PAG: 8,
  _listAll: [],

  async render() {
    this._tipoActivo = 'todos';
    // Si viene de un banner con categoría preseleccionada
    const initCat = this._filterCat || null;
    this._filterCat  = null;
    this._catActiva  = initCat ? Number(initCat) : null;
    this._subActiva  = null;

    try {
      const [data, cats] = await Promise.all([
        ProductoService.listar('size=50' + (initCat ? '&categoriaId=' + initCat : '')),
        ProductoService.listarCategorias().catch(() => [])
      ]);
      this._cats = cats || [];
      this._listAll = data.content || data;
      this._pag = 1;
      let list = this._listAll;

      document.getElementById('content').innerHTML = `
        <div class="sec-head">
          <span class="sec-eye">nuestra tienda</span>
          <div class="sec-title">Productos <em>exclusivos</em></div>
        </div>
        <div class="px-main pb-80">

          <!-- Tabs tipo -->
          <div style="display:flex;justify-content:center;gap:8px;margin-bottom:28px;flex-wrap:wrap" id="tipoTabs">
            <button class="chip-f active" onclick="ProductosPage.filtrarTipo(this,'todos')">todos</button>
            <button class="chip-f" onclick="ProductosPage.filtrarTipo(this,'productos')">productos</button>
            <button class="chip-f" onclick="ProductosPage.filtrarTipo(this,'combos')" style="display:flex;align-items:center;gap:6px">
              <span style="background:var(--gold);color:#fff;font-size:8px;padding:2px 6px;letter-spacing:1px;text-transform:uppercase">combo</span>combos
            </button>
            <button class="chip-f" onclick="ProductosPage.filtrarTipo(this,'ofertas')" style="display:flex;align-items:center;gap:6px">
              <span style="background:#c0392b;color:#fff;font-size:8px;padding:2px 6px;letter-spacing:1px;text-transform:uppercase">%</span>ofertas
            </button>
            <button class="chip-f" onclick="ProductosPage.filtrarTipo(this,'nuevo')" style="display:flex;align-items:center;gap:6px">
              <span style="background:#1a7a5e;color:#fff;font-size:8px;padding:2px 6px;letter-spacing:1px;text-transform:uppercase">new</span>nuevo
            </button>
          </div>

          <!-- Barra búsqueda -->
          <form onsubmit="ProductosPage.search(event)" style="display:flex;justify-content:center;margin-bottom:28px">
            <input class="form-input" style="max-width:360px" placeholder="Buscar productos..." id="prodSearch">
          </form>

          <!-- Filtros categoría -->
          <div id="catFilters" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:16px">
            ${this._renderCatChips()}
          </div>

          <!-- Filtros subcategoría -->
          <div id="subFilters" style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:28px;min-height:32px">
            ${this._renderSubChips()}
          </div>

          <div class="grid-4" id="prodGrid">${this.renderCards(list.slice(0, this._PER_PAG))}</div>
          <div id="prodPag"></div>
        </div>`;

      this._renderPagina();
      gsap.fromTo('.card', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .5, stagger: .05, ease: 'back.out(1.2)' });
    } catch (e) { showToast(e.message, true); }
  },

  filtrarTipo(el, tipo) {
    this._tipoActivo = tipo;
    document.querySelectorAll('#tipoTabs .chip-f').forEach(b => b.classList.remove('active'));
    el.classList.add('active');
    this._cargarProductos();
  },

  _padres() {
    return this._cats.filter(c => !c.padre);
  },

  _subsDe(padreId) {
    return this._cats.filter(c => c.padre && c.padre.id === padreId);
  },

  _renderCatChips() {
    const activo = (id) => this._catActiva === id
      ? 'background:var(--t1);color:#fff;border-color:var(--t1)'
      : 'background:transparent;color:var(--t2);border-color:var(--pearl)';
    const todas = `<button onclick="ProductosPage.filtrarCat(null)"
      style="padding:7px 18px;border:1px solid;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;cursor:pointer;transition:all .2s;${activo(null)}">
      todas</button>`;
    const chips = this._padres().map(c => `
      <button onclick="ProductosPage.filtrarCat(${c.id})"
        style="padding:7px 18px;border:1px solid;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;cursor:pointer;transition:all .2s;${activo(c.id)}">
        ${H.esc(c.nombre)}</button>`).join('');
    return todas + chips;
  },

  _renderSubChips() {
    if (!this._catActiva) return '';
    const subs = this._subsDe(this._catActiva);
    if (!subs.length) return '';
    return subs.map(s => {
      const activo = this._subActiva === s.id
        ? 'background:var(--gold);color:#fff;border-color:var(--gold)'
        : 'background:transparent;color:var(--t3);border-color:var(--gold-b)';
      return `<button onclick="ProductosPage.filtrarSub(${s.id})"
        style="padding:5px 14px;border:1px solid;font-size:10px;letter-spacing:1px;text-transform:uppercase;cursor:pointer;transition:all .2s;${activo}">
        ${H.esc(s.nombre)}</button>`;
    }).join('');
  },

  async filtrarCat(catId) {
    this._catActiva = catId;
    this._subActiva = null;
    document.getElementById('catFilters').innerHTML = this._renderCatChips();
    document.getElementById('subFilters').innerHTML = this._renderSubChips();
    await this._cargarProductos();
  },

  async filtrarSub(subId) {
    this._subActiva = this._subActiva === subId ? null : subId;
    document.getElementById('subFilters').innerHTML = this._renderSubChips();
    await this._cargarProductos();
  },

  async _cargarProductos(resetPag = true) {
    const q = document.getElementById('prodSearch')?.value || '';
    const catId = this._subActiva || this._catActiva;
    let params = 'size=200';
    if (q) params += '&nombre=' + encodeURIComponent(q);
    if (catId) params += '&categoriaId=' + catId;
    try {
      const data = await ProductoService.listar(params);
      let list = data.content || data;
      if      (this._tipoActivo === 'productos') list = list.filter(p => !p.esCombo);
      else if (this._tipoActivo === 'combos')    list = list.filter(p => p.esCombo);
      else if (this._tipoActivo === 'ofertas')   list = list.filter(p => p.esPromocion);
      else if (this._tipoActivo === 'nuevo')     list = list.filter(p => p.esNuevo);
      this._listAll = list;
      if (resetPag) this._pag = 1;
      this._renderPagina();
    } catch (e) { showToast(e.message, true); }
  },

  _renderPagina() {
    const total  = this._listAll.length;
    const pages  = Math.ceil(total / this._PER_PAG);
    const desde  = (this._pag - 1) * this._PER_PAG;
    const slice  = this._listAll.slice(desde, desde + this._PER_PAG);

    document.getElementById('prodGrid').innerHTML = this.renderCards(slice);
    gsap.fromTo('.card', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .4, stagger: .04, ease: 'back.out(1.2)' });

    // Paginación
    const pagBox = document.getElementById('prodPag');
    if (!pagBox) return;
    if (pages <= 1) { pagBox.innerHTML = ''; return; }

    let html = `<div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:40px;padding-bottom:8px">`;

    // Prev
    html += `<button onclick="ProductosPage._irPag(${this._pag - 1})"
      style="width:36px;height:36px;border:1px solid var(--pearl);background:${this._pag===1?'var(--cream)':'#fff'};color:${this._pag===1?'var(--t4)':'var(--t2)'};cursor:${this._pag===1?'default':'pointer'};display:flex;align-items:center;justify-content:center;transition:all .2s;font-size:13px"
      ${this._pag===1?'disabled':''}>
      <i class="fa-solid fa-chevron-left"></i>
    </button>`;

    // Números
    for (let i = 1; i <= pages; i++) {
      const active = i === this._pag;
      html += `<button onclick="ProductosPage._irPag(${i})"
        style="width:36px;height:36px;border:1px solid ${active?'var(--t1)':'var(--pearl)'};background:${active?'var(--t1)':'#fff'};color:${active?'#fff':'var(--t2)'};cursor:pointer;font-size:12px;font-weight:${active?'600':'400'};transition:all .2s;letter-spacing:.3px">
        ${i}
      </button>`;
    }

    // Next
    html += `<button onclick="ProductosPage._irPag(${this._pag + 1})"
      style="width:36px;height:36px;border:1px solid var(--pearl);background:${this._pag===pages?'var(--cream)':'#fff'};color:${this._pag===pages?'var(--t4)':'var(--t2)'};cursor:${this._pag===pages?'default':'pointer'};display:flex;align-items:center;justify-content:center;transition:all .2s;font-size:13px"
      ${this._pag===pages?'disabled':''}>
      <i class="fa-solid fa-chevron-right"></i>
    </button>`;

    // Info
    html += `<span style="width:100%;text-align:center;font-size:11px;color:var(--t4);letter-spacing:.5px;margin-top:6px">
      ${desde + 1}–${Math.min(desde + this._PER_PAG, total)} de ${total} productos
    </span>`;

    html += '</div>';
    pagBox.innerHTML = html;
  },

  _irPag(n) {
    const pages = Math.ceil(this._listAll.length / this._PER_PAG);
    if (n < 1 || n > pages) return;
    this._pag = n;
    this._renderPagina();
    // scroll suave arriba del grid
    document.getElementById('prodGrid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  // ── Precio con oferta (usado en cards y detalle) ──
  _precioHtml(p, grande = false) {
    const hoy = new Date().toISOString().split('T')[0];
    const promoActiva = p.esPromocion && p.precioPromocion
      && (!p.promoHasta || p.promoHasta >= hoy);

    if (promoActiva) {
      const descuento = Math.round(100 - (Number(p.precioPromocion) / Number(p.precio)) * 100);
      return `
        <div style="display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap">
          <div class="prod-price" style="color:#c0392b;font-size:${grande?'38px':'20px'};line-height:1">
            S/ ${Number(p.precioPromocion).toFixed(0)}
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-start">
            <span style="font-size:${grande?'12px':'10px'};background:#c0392b;color:#fff;padding:1px 6px;letter-spacing:1px;font-weight:600;margin-bottom:2px">-${descuento}%</span>
            <span style="font-size:${grande?'14px':'12px'};color:var(--t3);text-decoration:line-through;line-height:1">S/ ${Number(p.precio).toFixed(0)}</span>
          </div>
        </div>`;
    }
    return `<div class="prod-price" ${grande?'style="font-size:46px"':''}>S/ ${Number(p.precio).toFixed(0)}</div>`;
  },

  renderCards(list) {
    if (!list.length) return `<div style="grid-column:1/-1;text-align:center;padding:60px 0;color:var(--t3);font-size:13px;letter-spacing:1px;text-transform:uppercase">sin productos en esta categoría</div>`;
    const hoy = new Date().toISOString().split('T')[0];
    return list.map(p => {
      const promoActiva = p.esPromocion && p.precioPromocion && (!p.promoHasta || p.promoHasta >= hoy);
      return `
      <div class="card" onclick="ProductosPage.openDetail(${p.id})">
        <div class="prod-img" style="position:relative">
          ${p.imagenUrl
            ? `<img src="${p.imagenUrl}" style="width:100%;height:100%;object-fit:cover;object-position:${p.imagenPosicion||'50% 50%'};pointer-events:none;position:relative;z-index:0">`
            : '<i class="fa-solid fa-bottle-droplet" style="font-size:36px;color:var(--t3)"></i>'}

          <!-- Badges superpuestos -->
          <div style="position:absolute;top:10px;left:10px;display:flex;flex-direction:column;gap:4px;z-index:1">
            ${p.esCombo    ? '<span style="background:var(--gold);color:#fff;font-size:8px;letter-spacing:1.5px;text-transform:uppercase;padding:3px 8px">combo</span>' : ''}
            ${promoActiva  ? `<span style="background:#c0392b;color:#fff;font-size:8px;letter-spacing:1.5px;text-transform:uppercase;padding:3px 8px">oferta</span>` : ''}
            ${p.esNuevo && !promoActiva ? '<span style="background:#1a7a5e;color:#fff;font-size:8px;letter-spacing:1.5px;text-transform:uppercase;padding:3px 8px">nuevo</span>' : ''}
          </div>

          ${p.stockActual > 0
            ? `<div class="prod-quick"><button onclick="event.stopPropagation();${isLoggedIn() ? `App.addCart(${p.id},this)` : `navigateTo('register')`}">+ agregar al carrito</button></div>`
            : '<div class="prod-quick" style="background:rgba(192,57,43,.8)"><span style="font-size:10px;color:#fff;letter-spacing:1.2px;text-transform:uppercase">agotado</span></div>'}
        </div>
        <div class="prod-body">
          <div class="prod-brand">${H.esc(p.marca || p.categoriaNombre || 'producto')}</div>
          <div class="prod-name">${H.esc(p.nombre)}</div>
          ${p.sku ? `<div style="font-family:monospace;font-size:10px;color:var(--t4);margin-bottom:4px;letter-spacing:.3px">${H.esc(p.sku)}</div>` : ''}
          <div class="prod-footer">
            ${ProductosPage._precioHtml(p)}
            ${isLoggedIn() && p.stockActual > 0 ? `<button class="add-btn" onclick="event.stopPropagation();App.addCart(${p.id},this)">+</button>` : ''}
          </div>
        </div>
      </div>`;
    }).join('');
  },

  openDetail(id) {
    ProductoDetallePage._id = id;
    navigateTo('productoDetalle');
  },

  async search(e) {
    e.preventDefault();
    await this._cargarProductos();
  }
};
