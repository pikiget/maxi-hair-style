const ServicioDetallePage = {
  _id: null,

  async render() {
    if (!this._id) { navigateTo('servicios'); return; }

    document.getElementById('pageContent').innerHTML = `
      <div style="min-height:70vh;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:20px">
        <div style="font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:300;color:var(--t3);letter-spacing:3px">cargando</div>
        <div style="width:48px;height:1px;background:var(--pearl);position:relative;overflow:hidden">
          <div style="position:absolute;inset:0;background:var(--gold);animation:loaderSlide 1.2s ease-in-out infinite"></div>
        </div>
      </div>`;

    try {
      const svs = await ServicioService.listar();
      const s   = svs.find(x => x.id == this._id);
      if (!s) { navigateTo('servicios'); return; }

      // Relacionados: misma categoría primero
      let related = svs.filter(x => x.id !== s.id && x.categoriaNombre === s.categoriaNombre).slice(0, 4);
      if (related.length < 4) {
        const otros = svs.filter(x => x.id !== s.id && !related.find(r => r.id === x.id));
        related = [...related, ...otros.slice(0, 4 - related.length)];
      }

      const iconHtml = s.imagenUrl
        ? `<img src="${s.imagenUrl}" alt="${H.esc(s.nombre)}" style="object-position:${s.imagenPosicion||'50% 50%'}">`
        : `<span style="font-size:96px;line-height:1">${s.icono && /\bfa[sr]?\b|\bfa-/i.test(s.icono)
            ? `<i class="${s.icono}" style="font-size:96px;color:var(--t3)"></i>`
            : (s.icono || '✨')}</span>`;

      document.getElementById('pageContent').innerHTML = `
        <div id="detalleWrap" style="max-width:1240px;margin:0 auto;padding:40px 48px 80px">

          <!-- Breadcrumb -->
          <nav class="detalle-breadcrumb">
            <span class="bc-link" onclick="navigateTo('home')">Inicio</span>
            <span class="bc-sep">›</span>
            <span class="bc-link" onclick="navigateTo('servicios')">Servicios</span>
            ${s.categoriaNombre ? `<span class="bc-sep">›</span><span style="color:var(--t4)">${H.esc(s.categoriaNombre)}</span>` : ''}
            <span class="bc-sep">›</span>
            <span style="color:var(--t2)">${H.esc(s.nombre)}</span>
          </nav>

          <!-- Grid principal -->
          <div class="detalle-grid" id="detalleGrid">

            <!-- Imagen / Icono -->
            <div class="detalle-img-box">
              ${iconHtml}
              <div style="position:absolute;top:18px;left:18px;display:flex;flex-direction:column;gap:6px;z-index:1">${H.badgesHtml(s)}</div>
            </div>

            <!-- Info -->
            <div class="detalle-info">
              ${s.categoriaNombre ? `<div class="detalle-cat">${H.esc(s.categoriaNombre)}</div>` : ''}
              <h1 class="detalle-nombre">${H.esc(s.nombre)}</h1>
              <div class="detalle-sep"></div>

              <!-- Duración + Precio -->
              <div style="display:flex;align-items:flex-end;gap:32px;margin-bottom:28px;flex-wrap:wrap">
                <div>
                  <div style="font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:var(--t4);margin-bottom:8px">Duración</div>
                  <div style="display:flex;align-items:center;gap:8px">
                    <i class="fa-regular fa-clock" style="color:var(--gold);font-size:15px"></i>
                    <span style="font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:500;color:var(--t1)">${s.duracionMinutos} min</span>
                  </div>
                </div>
                <div>
                  <div style="font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:var(--t4);margin-bottom:8px">Precio</div>
                  ${H.precioHtml(s, true)}
                </div>
              </div>

              ${s.descripcion ? `<p class="detalle-desc">${H.esc(s.descripcion)}</p>` : ''}

              ${isLoggedIn()
                ? `<button class="detalle-btn-main" onclick="ReservarPage._initSrvId='${s.id}';navigateTo('reservar')">Reservar cita</button>`
                : `<button class="detalle-btn-main" onclick="navigateTo('login')">Ingresar para reservar</button>`}
              <button class="detalle-btn-back" onclick="navigateTo('servicios')">← Volver a servicios</button>
            </div>
          </div>

          <!-- Reseñas -->
          <div id="resenasSrv" style="margin-top:64px"></div>

          <!-- Relacionados -->
          ${related.length ? `
          <div style="margin-top:64px">
            <div class="detalle-related-title">
              <div class="detalle-related-line"></div>
              <span class="detalle-related-label">Otros servicios</span>
              <div class="detalle-related-line"></div>
            </div>
            <div class="grid-4" id="relatedGrid">${ServiciosPage.renderCards(related)}</div>
          </div>` : ''}

        </div>`;

      // Cargar reseñas del servicio
      ServicioDetallePage._cargarResenas(s.id);

      requestAnimationFrame(() => {
        gsap.fromTo('#detalleGrid > div',
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: .7, stagger: .15, ease: 'power3.out' }
        );

        if (related.length) {
          const cards = document.querySelectorAll('#relatedGrid .srv-card');
          cards.forEach((card, i) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            setTimeout(() => {
              card.style.transition = 'opacity .45s ease, transform .45s ease';
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
              setTimeout(() => { card.style.transition = ''; }, 480);
            }, 480 + i * 90);
          });
        }
      });

    } catch(e) {
      showToast(e.message, true);
      navigateTo('servicios');
    }
  },

  async _cargarResenas(servicioId) {
    const box = document.getElementById('resenasSrv');
    if (!box) return;
    try {
      const list = await ResenaService.porServicio(servicioId);
      box.innerHTML = ServicioDetallePage._resenasSectionHtml(list, servicioId);
    } catch { box.innerHTML = ''; }
  },

  _resenasSectionHtml(list, servicioId) {
    const promedio = list.length
      ? (list.reduce((s, r) => s + r.calificacion, 0) / list.length).toFixed(1)
      : null;

    const starsFull = (n) => [1,2,3,4,5]
      .map(i => `<span style="color:${i<=Math.round(n)?'var(--gold)':'var(--pearl)'}">★</span>`)
      .join('');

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
        <div style="font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:var(--t3);margin-bottom:16px">Deja tu reseña</div>
        <div style="margin-bottom:16px">
          <div style="font-size:10px;color:var(--t4);margin-bottom:6px;text-transform:uppercase;letter-spacing:.8px">Calificación</div>
          <div id="resSrvStars" style="display:flex;gap:2px;font-size:32px">
            ${[1,2,3,4,5].map(n=>`<span data-v="${n}"
              onclick="ServicioDetallePage._setStar(${n})"
              style="cursor:pointer;color:var(--pearl);transition:color .15s;line-height:1">★</span>`).join('')}
          </div>
          <input type="hidden" id="resSrvCalif" value="0">
        </div>
        <textarea id="resSrvTexto" class="form-input" rows="3"
          placeholder="Cuéntanos tu experiencia con este servicio..."
          style="margin-bottom:12px;resize:vertical"></textarea>
        <button onclick="ServicioDetallePage._enviarResena(${servicioId})"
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

  _setStar(n) {
    document.getElementById('resSrvCalif').value = n;
    document.querySelectorAll('#resSrvStars span').forEach(s => {
      s.style.color = +s.dataset.v <= n ? 'var(--gold)' : 'var(--pearl)';
    });
  },

  async _enviarResena(servicioId) {
    const calif = parseInt(document.getElementById('resSrvCalif')?.value || '0');
    const texto = (document.getElementById('resSrvTexto')?.value || '').trim();
    if (!calif) { showToast('Selecciona una calificación', true); return; }
    if (!texto)  { showToast('Escribe un comentario', true); return; }
    try {
      await ResenaService.crear({ tipo: 'SERVICIO', servicioId, calificacion: calif, comentario: texto });
      showToast('✓ Reseña publicada, ¡gracias!');
      await ServicioDetallePage._cargarResenas(servicioId);
    } catch(e) { showToast(e.message, true); }
  }
};
