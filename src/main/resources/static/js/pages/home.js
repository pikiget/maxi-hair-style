const HomePage = {

  // ── Helper: genera el HTML del slider ────────────────────────────────────
  _slider(id, cardsHtml, dark = false) {
    return `
      <div class="hs-wrap">
        <button class="hs-nav hs-prev${dark?' hs-nav-dark':''}" onclick="HS.prev('${id}')">&#8249;</button>
        <div class="hs-viewport">
          <div class="hs-track" id="${id}-track">${cardsHtml}</div>
        </div>
        <button class="hs-nav hs-next${dark?' hs-nav-dark':''}" onclick="HS.next('${id}')">&#8250;</button>
        <div class="hs-dots" id="${id}-dots" ${dark?'data-dark="1"':''}></div>
      </div>`;
  },

  // ── Card de Novedades / Promos ────────────────────────────────────────────
  _novCard(item, tipo, tienePromo, descPct) {
    const onclick = tipo === 'servicio'
      ? `ServiciosPage.openDetail(${item.id})`
      : `ProductosPage.openDetail(${item.id})`;
    const img = item.imagenUrl
      ? `<img src="${item.imagenUrl}" style="width:100%;height:100%;object-fit:cover;object-position:${item.imagenPosicion||'50% 50%'}">`
      : `<span style="font-size:48px">${item.icono || (tipo==='servicio'?'✨':'🧴')}</span>`;
    const precio = tienePromo
      ? `<span style="font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:700;color:var(--gold)">S/ ${Number(item.precioPromocion).toFixed(0)}</span>
         <span style="font-size:12px;color:rgba(255,255,255,.4);text-decoration:line-through;margin-left:4px">S/ ${Number(item.precio).toFixed(0)}</span>`
      : `<span style="font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:700;color:#fff">S/ ${Number(item.precio).toFixed(0)}</span>`;

    return `
      <div class="nov-card" onclick="${onclick}"
        onmouseover="this.style.transform='translateY(-4px)';this.style.boxShadow='0 12px 32px rgba(0,0,0,.35)'"
        onmouseout="this.style.transform='';this.style.boxShadow=''">
        ${item.esNuevo ? '<div style="position:absolute;top:10px;left:10px;background:var(--t1);color:#fff;font-size:9px;letter-spacing:1.5px;text-transform:uppercase;padding:3px 9px;z-index:1">NUEVO</div>' : ''}
        ${tienePromo && descPct > 0 ? `<div style="position:absolute;top:10px;right:10px;background:#e74c3c;color:#fff;font-size:11px;font-weight:700;padding:4px 8px;border-radius:50%;min-width:36px;text-align:center;z-index:1">-${descPct}%</div>` : ''}
        <div class="nov-img" style="background:rgba(255,255,255,.07);display:flex;align-items:center;justify-content:center;overflow:hidden">${img}</div>
        <div style="padding:14px 16px;flex:1;display:flex;flex-direction:column;gap:4px">
          <div style="font-size:10px;color:rgba(255,255,255,.45);text-transform:uppercase;letter-spacing:1px">${H.esc(item.categoriaNombre || tipo)}</div>
          <div style="font-size:13px;font-weight:500;line-height:1.35;color:#fff;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">${H.esc(item.nombre)}</div>
          ${tipo==='servicio'?`<div style="font-size:11px;color:rgba(255,255,255,.4)"><i class="fa-regular fa-clock"></i> ${item.duracionMinutos} min</div>`:''}
          <div style="margin-top:auto;padding-top:8px;display:flex;align-items:baseline;gap:6px">${precio}</div>
        </div>
      </div>`;
  },

  // ── Card de Producto ──────────────────────────────────────────────────────
  _prodCard(p) {
    const hoy = new Date().toISOString().split('T')[0];
    const promoActiva = p.esPromocion && p.precioPromocion && (!p.promoHasta || p.promoHasta >= hoy);
    const descPct = promoActiva ? Math.round(100 - (Number(p.precioPromocion) / Number(p.precio)) * 100) : 0;
    return `
      <div class="card" onclick="ProductosPage.openDetail(${p.id})">
        <div class="prod-img" style="position:relative">
          ${p.imagenUrl
            ? `<img src="${p.imagenUrl}" style="width:100%;height:100%;object-fit:cover;object-position:${p.imagenPosicion||'50% 50%'};pointer-events:none">`
            : '<i class="fa-solid fa-bottle-droplet" style="font-size:36px;color:var(--t3)"></i>'}
          <div style="position:absolute;top:10px;left:10px;display:flex;flex-direction:column;gap:4px;z-index:1">
            ${p.esCombo    ? '<span style="background:var(--gold);color:#fff;font-size:8px;letter-spacing:1.5px;text-transform:uppercase;padding:3px 8px">combo</span>' : ''}
            ${promoActiva  ? '<span style="background:#c0392b;color:#fff;font-size:8px;letter-spacing:1.5px;text-transform:uppercase;padding:3px 8px">oferta</span>' : ''}
            ${p.esNuevo && !promoActiva ? '<span style="background:#1a7a5e;color:#fff;font-size:8px;letter-spacing:1.5px;text-transform:uppercase;padding:3px 8px">nuevo</span>' : ''}
          </div>
          ${promoActiva && descPct > 0 ? `<div style="position:absolute;top:10px;right:10px;background:#c0392b;color:#fff;font-size:10px;font-weight:700;padding:4px 6px;border-radius:50%;min-width:32px;text-align:center;z-index:1">-${descPct}%</div>` : ''}
          ${isLoggedIn() && p.stockActual > 0
            ? `<div class="prod-quick"><button onclick="event.stopPropagation();App.addCart(${p.id},this)">+ agregar al carrito</button></div>`
            : ''}
        </div>
        <div class="prod-body">
          <div class="prod-brand">${H.esc(p.categoriaNombre || 'producto')}</div>
          <div class="prod-name">${H.esc(p.nombre)}</div>
          <div class="prod-footer">
            ${promoActiva
              ? `<div style="display:flex;align-items:flex-end;gap:6px">
                  <div class="prod-price" style="color:#c0392b;font-size:20px;line-height:1">S/ ${Number(p.precioPromocion).toFixed(0)}</div>
                  <div style="font-size:12px;color:var(--t3);text-decoration:line-through;line-height:1.4">S/ ${Number(p.precio).toFixed(0)}</div>
                 </div>`
              : `<div class="prod-price">S/ ${Number(p.precio).toFixed(0)}</div>`}
            ${isLoggedIn() && p.stockActual > 0
              ? `<button class="add-btn" onclick="event.stopPropagation();App.addCart(${p.id},this)">+</button>`
              : ''}
          </div>
        </div>
      </div>`;
  },

  // ── Card de Servicio ──────────────────────────────────────────────────────
  _srvCard(s) {
    return `
      <div class="card" onclick="ServiciosPage.openDetail(${s.id})">
        <div class="prod-img" style="position:relative">
          ${s.imagenUrl
            ? `<img src="${H.esc(s.imagenUrl)}" alt="${H.esc(s.nombre)}" style="width:100%;height:100%;object-fit:cover;object-position:${s.imagenPosicion||'50% 50%'};pointer-events:none">`
            : `<span class="srv-icon">${s.icono && /\bfa[sr]?\b|\bfa-/i.test(s.icono)
                ? '<i class="' + s.icono + '"></i>'
                : (s.icono || '✨')}</span>`}
          <div style="position:absolute;top:10px;left:10px;display:flex;flex-direction:column;gap:4px;z-index:1">${H.badgesHtml(s)}</div>
          ${isLoggedIn()
            ? `<div class="prod-quick"><button onclick="event.stopPropagation();ReservarPage._initSrvId='${s.id}';navigateTo('reservar')">reservar cita</button></div>`
            : `<div class="prod-quick"><button onclick="event.stopPropagation();navigateTo('login')">ingresar para reservar</button></div>`}
        </div>
        <div class="prod-body">
          <div class="prod-brand"><i class="fa-regular fa-clock"></i>&nbsp;${s.duracionMinutos} min</div>
          <div class="prod-name">${H.esc(s.nombre)}</div>
          <div class="prod-footer">
            ${H.precioHtml(s)}
            ${isLoggedIn()
              ? `<button class="add-btn" title="Reservar" onclick="event.stopPropagation();ReservarPage._initSrvId='${s.id}';navigateTo('reservar')" style="font-size:14px">→</button>`
              : ''}
          </div>
        </div>
      </div>`;
  },

  // ── Render principal ──────────────────────────────────────────────────────
  async render() {
    const C = document.getElementById('content');
    const hoy = new Date().toISOString().split('T')[0];
    let srvCards = [], prodCards = [], comboCards = [];
    let novedadesList = [], promosList = [];

    // Servicios
    try {
      const svs = await ServicioService.listar();
      ServiciosPage.data = svs;
      svs.forEach(s => {
        const tienePromo = s.esPromocion && s.precioPromocion && (!s.promoHasta || s.promoHasta >= hoy);
        const descPct = tienePromo ? Math.round((1 - Number(s.precioPromocion) / Number(s.precio)) * 100) : 0;
        if (s.esNuevo)   novedadesList.push(this._novCard(s, 'servicio', false, 0));
        if (tienePromo)  promosList.push(this._novCard(s, 'servicio', true, descPct));
      });
      srvCards = svs.slice(0, 12).map(s => this._srvCard(s));
    } catch {}

    // Productos
    try {
      const ps = await ProductoService.listar('size=50');
      const pl = ps.content || ps;
      pl.forEach(p => {
        const tienePromo = p.esPromocion && p.precioPromocion && (!p.promoHasta || p.promoHasta >= hoy);
        const descPct = tienePromo ? Math.round((1 - Number(p.precioPromocion) / Number(p.precio)) * 100) : 0;
        if (p.esNuevo)  novedadesList.push(this._novCard(p, 'producto', false, 0));
        if (tienePromo) promosList.push(this._novCard(p, 'producto', true, descPct));
      });
      prodCards  = pl.filter(p => !p.esCombo).slice(0, 12).map(p => this._prodCard(p));
      comboCards = pl.filter(p =>  p.esCombo).slice(0, 8).map(p => this._prodCard(p));
    } catch {}

    // ── Sección Novedades & Promos separadas ──────────────────────────────
    const novPromoSection = (novedadesList.length || promosList.length) ? `
      <section style="background:var(--t1);padding:56px 0">
        <div class="px-main">
          ${novedadesList.length ? `
            <div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:28px;flex-wrap:wrap;gap:12px">
              <div>
                <div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:var(--gold);font-weight:600;margin-bottom:6px">lanzamientos</div>
                <div style="font-family:'Cormorant Garamond',serif;font-size:30px;font-weight:400;color:#fff;line-height:1.2">
                  Lo más <em style="color:var(--gold)">nuevo</em>
                </div>
              </div>
            </div>
            ${this._slider('hs-nov', novedadesList.join(''), true)}
          ` : ''}

          ${novedadesList.length && promosList.length
            ? '<div style="border-top:1px solid rgba(255,255,255,.1);margin:44px 0"></div>'
            : ''}

          ${promosList.length ? `
            <div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:28px;flex-wrap:wrap;gap:12px">
              <div>
                <div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#e74c3c;font-weight:600;margin-bottom:6px">ofertas exclusivas</div>
                <div style="font-family:'Cormorant Garamond',serif;font-size:30px;font-weight:400;color:#fff;line-height:1.2">
                  Promociones <em style="color:#e74c3c">especiales</em>
                </div>
              </div>
              <div style="font-size:11px;color:rgba(255,255,255,.5)">Tiempo limitado</div>
            </div>
            ${this._slider('hs-promo', promosList.join(''), true)}
          ` : ''}
        </div>
      </section>` : '';

    C.innerHTML = `
      <!-- HERO BANNER -->
      <section class="hero" id="heroBanner">
        <div class="hero-banner-track" id="heroBannerTrack">
          <!-- slides se insertan por JS -->
          <div class="hero-banner-fallback" id="heroBannerFallback">
            <i class="fa-solid fa-spa" style="font-size:120px;color:var(--gold);opacity:.35"></i>
          </div>
        </div>
      </section>

      <!-- QUIZ BANNER -->
      <section style="background:var(--t1);padding:72px 24px;text-align:center;position:relative;overflow:hidden">
        <!-- Decoración fondo -->
        <div style="position:absolute;inset:0;background:url('data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%22120%22><circle cx=%2260%22 cy=%2260%22 r=%2258%22 fill=%22none%22 stroke=%22rgba(200,169,107,0.07)%22 stroke-width=%221%22/></svg>') repeat;opacity:1;pointer-events:none"></div>
        <div style="position:relative;z-index:1;max-width:560px;margin:0 auto">
          <!-- Ícono -->
          <div style="width:68px;height:68px;border-radius:50%;background:rgba(200,169,107,.15);border:1px solid rgba(200,169,107,.35);display:flex;align-items:center;justify-content:center;margin:0 auto 28px">
            <i class="fa-solid fa-flask-vial" style="font-size:24px;color:var(--gold)"></i>
          </div>
          <!-- Eyebrow -->
          <p style="font-size:9px;letter-spacing:4px;text-transform:uppercase;color:var(--gold);font-weight:600;margin-bottom:16px">diagnóstico capilar</p>
          <!-- Título -->
          <h2 style="font-family:'Cormorant Garamond',serif;font-size:clamp(30px,4.5vw,50px);font-weight:300;color:#fff;line-height:1.15;margin-bottom:16px">
            ¿Qué productos son<br><em style="color:var(--gold);font-style:italic">ideales para ti?</em>
          </h2>
          <!-- Subtexto -->
          <p style="font-size:13px;color:rgba(255,255,255,.55);line-height:1.9;margin-bottom:36px">
            Responde 4 preguntas y te recomendamos los productos perfectos para tu tipo de cabello.
          </p>
          <!-- Botón -->
          <button onclick="navigateTo('quiz')"
            style="display:inline-flex;align-items:center;gap:10px;padding:15px 36px;background:var(--gold);color:#fff;border:none;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:700;cursor:pointer;transition:opacity .2s"
            onmouseover="this.style.opacity='.85'" onmouseout="this.style.opacity='1'">
            <i class="fa-solid fa-wand-magic-sparkles"></i>
            comenzar quiz
          </button>
          <!-- Detalle -->
          <p style="margin-top:18px;font-size:10px;color:rgba(255,255,255,.3);letter-spacing:1px">Solo 4 preguntas · Sin registro requerido</p>
        </div>
      </section>

      <!-- SERVICIOS -->
      <div class="sec-head">
        <span class="sec-eye">nuestros servicios</span>
        <div class="sec-title">Experiencias diseñadas para <em>ti</em></div>
        <p class="sec-sub">Cada tratamiento es personalizado por nuestros especialistas certificados.</p>
      </div>
      <section class="px-main pb-80">
        ${srvCards.length ? this._slider('hs-srv', srvCards.join('')) : '<p style="text-align:center;color:var(--t3)">Sin servicios disponibles</p>'}
      </section>

      <!-- NOVEDADES & PROMOS -->
      ${novPromoSection}

      <!-- PRODUCTOS -->
      <div class="sec-head">
        <span class="sec-eye">nuestra tienda</span>
        <div class="sec-title">Productos <em>exclusivos</em></div>
      </div>
      <section class="px-main pb-80">
        ${prodCards.length ? this._slider('hs-prod', prodCards.join('')) : '<p style="text-align:center;color:var(--t3)">Sin productos disponibles</p>'}
      </section>

      <!-- COMBOS -->
      ${comboCards.length ? `
      <section style="background:var(--cream)">
        <div class="sec-head">
          <span class="sec-eye">combos especiales</span>
          <div class="sec-title">Paquetes <em>premium</em></div>
          <p class="sec-sub">Combos pensados para maximizar tu experiencia de cuidado personal.</p>
        </div>
        <section class="px-main pb-80">${this._slider('hs-combo', comboCards.join(''))}</section>
      </section>` : ''}

      <!-- CTA -->
      <section class="cta">
        <h2>¿Lista para tu <em>transformación</em>?</h2>
        <p>Reserva tu primera cita y recibe una experiencia complimentary de diagnóstico.</p>
        <button class="btn-g" onclick="navigateTo('reservar')" style="position:relative;z-index:1">reservar ahora</button>
      </section>`;

    // Inicializar sliders de secciones
    ['hs-nov','hs-promo','hs-srv','hs-prod','hs-combo'].forEach(id => HS.init(id));

    // Animaciones de cards
    gsap.utils.toArray('.card').forEach((el, i) => {
      gsap.fromTo(el, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .6, delay: (i % 4) * .06, ease: 'back.out(1.3)', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });

    // ── HERO BANNER full-width ──────────────────────────────────────────────
    this._initHeroBanner();
  },

  // Navega a la página correcta filtrando por categoría
  _navBanner(tipo, catId) {
    if (!tipo || !catId) {
      navigateTo(tipo === 'SERVICIO' ? 'servicios' : 'productos');
      return;
    }
    if (tipo === 'SERVICIO') {
      ServiciosPage._filterCat = catId;   // se usa como categoriaId
      navigateTo('servicios');
    } else {
      ProductosPage._filterCat = catId;   // se usa como categoriaId en la query
      navigateTo('productos');
    }
  },

  async _initHeroBanner() {
    const track    = document.getElementById('heroBannerTrack');
    const fallback = document.getElementById('heroBannerFallback');
    if (!track) return;

    let medias = [];
    try {
      const res = await fetch('/api/v1/hero-media');
      if (res.ok) medias = await res.json();
    } catch (_) {}

    if (!medias || !medias.length) return; // se queda el fallback

    // Ocultar fallback
    if (fallback) fallback.style.display = 'none';

    // Construir slides
    medias.forEach((m, i) => {
      const slide = document.createElement('div');
      slide.className = 'hero-banner-slide' + (i === 0 ? ' active' : '');

      // Imagen
      const img = document.createElement('img');
      img.src = m.url;
      img.alt = m.titulo || 'Banner';
      img.style.objectPosition = m.imagenPosicion || '50% 50%';
      slide.appendChild(img);

      // Click en la imagen navega a la categoría (si tiene una configurada)
      if (m.categoriaId && m.categoriaTipo) {
        img.style.cursor = 'pointer';
        img.onclick = () => HomePage._navBanner(m.categoriaTipo, m.categoriaId);
      }

      track.appendChild(slide);
    });

    if (medias.length < 2) return; // 1 solo banner, sin controles

    // Flechas
    const prev = document.createElement('button');
    prev.className = 'hero-banner-nav hero-banner-prev';
    prev.innerHTML = '&#8249;';
    const next = document.createElement('button');
    next.className = 'hero-banner-nav hero-banner-next';
    next.innerHTML = '&#8250;';

    // Dots
    const dotsBox = document.createElement('div');
    dotsBox.className = 'hero-banner-dots';
    medias.forEach((_, i) => {
      const d = document.createElement('button');
      d.className = 'hero-banner-dot' + (i === 0 ? ' on' : '');
      dotsBox.appendChild(d);
    });

    track.appendChild(prev);
    track.appendChild(next);
    track.appendChild(dotsBox);

    let cur = 0;
    const slides = track.querySelectorAll('.hero-banner-slide');
    const dots   = dotsBox.querySelectorAll('.hero-banner-dot');

    const goTo = (n) => {
      slides[cur].classList.remove('active');
      dots[cur].classList.remove('on');
      cur = ((n % medias.length) + medias.length) % medias.length;
      slides[cur].classList.add('active');
      dots[cur].classList.add('on');
    };

    prev.addEventListener('click', () => { clearInterval(timer); goTo(cur - 1); timer = setInterval(() => goTo(cur + 1), 5000); });
    next.addEventListener('click', () => { clearInterval(timer); goTo(cur + 1); timer = setInterval(() => goTo(cur + 1), 5000); });
    dots.forEach((d, i) => d.addEventListener('click', () => { clearInterval(timer); goTo(i); timer = setInterval(() => goTo(cur + 1), 5000); }));

    let timer = setInterval(() => goTo(cur + 1), 5000);
  }
};
