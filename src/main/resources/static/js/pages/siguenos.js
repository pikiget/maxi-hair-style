// ═══════════════════════════════════════
//  Síguenos — Redes Sociales
// ═══════════════════════════════════════

const SiguenosPage = {

  _redes: [
    {
      id:       'facebook',
      nombre:   'Facebook',
      handle:   'Maxi Hair Style',
      desc:     'Noticias, promociones y galería de transformaciones. ¡Únete a nuestra comunidad!',
      url:      'https://www.facebook.com/profile.php?id=61574379282640',
      icon:     'fa-brands fa-facebook-f',
      color:    '#1877F2',
      iconBg:   '#1877F2',
      barColor: '#1877F2',
      btnLabel: 'Seguir en Facebook',
    },
    {
      id:       'instagram',
      nombre:   'Instagram',
      handle:   '@maxi_hair_style_salon',
      desc:     'Resultados reales, tips de belleza y el día a día de nuestro salón. ¡Inspírate!',
      url:      'https://www.instagram.com/maxi_hair_style_salon/?hl=es',
      icon:     'fa-brands fa-instagram',
      color:    '#E1306C',
      iconBg:   'linear-gradient(135deg,#f09433 0%,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888 100%)',
      barColor: 'linear-gradient(90deg,#f09433,#dc2743,#bc1888)',
      btnLabel: 'Seguir en Instagram',
    },
    {
      id:       'tiktok',
      nombre:   'TikTok',
      handle:   '@maxi_hair_style_spa',
      desc:     'Videos de transformaciones, tutoriales y contenido exclusivo del salón.',
      url:      'https://www.tiktok.com/@maxi_hair_style_spa',
      icon:     'fa-brands fa-tiktok',
      color:    '#010101',
      iconBg:   '#010101',
      barColor: '#010101',
      btnLabel: 'Seguir en TikTok',
    },
  ],

  render() {
    const el = document.getElementById('content');
    if (!el) return;

    el.innerHTML = `
      <!-- ── HERO ── -->
      <section style="text-align:center;padding:72px 24px 52px;background:var(--cream);border-bottom:1px solid var(--pearl)">
        <h1 style="font-family:'Cormorant Garamond',serif;font-size:clamp(36px,5vw,58px);font-weight:300;color:var(--t1);line-height:1.1;margin-bottom:0">
          Síguenos en<br><em style="font-style:italic;color:var(--gold-b)">redes sociales</em>
        </h1>
      </section>

      <!-- ── CARDS ── -->
      <section style="max-width:1060px;margin:0 auto;padding:64px 24px 80px">
        <div id="siguenosCards" style="display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
          ${SiguenosPage._redes.map(r => SiguenosPage._cardHtml(r)).join('')}
        </div>
        <style>
          @media(max-width:768px){ #siguenosCards{ grid-template-columns:1fr!important; } }
          @media(min-width:769px) and (max-width:1000px){ #siguenosCards{ grid-template-columns:repeat(2,1fr)!important; } }
        </style>
      </section>

      <!-- ── CTA BLOCK ── -->
      <section id="snCta" style="background:#1a1714;color:#fff;text-align:center;padding:80px 24px 72px;position:relative;overflow:hidden;opacity:0;transform:translateY(40px);transition:opacity .7s ease,transform .7s ease">

        <!-- Línea decorativa dorada arriba -->
        <div style="width:60px;height:2px;background:var(--gold);margin:0 auto 32px"></div>

        <!-- Etiqueta -->
        <p style="font-size:9px;letter-spacing:4px;text-transform:uppercase;color:var(--gold);margin-bottom:18px;font-weight:600">únete a la comunidad</p>

        <!-- Título grande -->
        <h2 style="font-family:'Cormorant Garamond',serif;font-size:clamp(34px,5vw,56px);font-weight:300;line-height:1.1;margin-bottom:18px">
          Comparte tu<br><em style="color:var(--gold);font-style:italic;font-weight:400">transformación</em>
        </h2>

        <!-- Hashtag destacado -->
        <div style="display:inline-block;border:1px solid rgba(200,169,107,.35);padding:10px 28px;margin-bottom:20px">
          <span style="font-size:18px;font-weight:700;letter-spacing:2px;color:var(--gold)">#MaxiHairStyle</span>
        </div>

        <!-- Subtexto -->
        <p style="font-size:13px;color:rgba(255,255,255,.55);max-width:420px;margin:0 auto 40px;line-height:1.9">
          Etiquétanos en tus fotos y aparece en nuestras redes sociales.
        </p>

        <!-- Botones redes -->
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          ${SiguenosPage._redes.map(r => `
            <a href="${r.url}" target="_blank" rel="noopener"
              style="display:inline-flex;align-items:center;gap:9px;padding:12px 24px;background:${r.iconBg};color:#fff;text-decoration:none;font-size:11px;letter-spacing:1px;text-transform:uppercase;font-weight:700;transition:opacity .2s"
              onmouseover="this.style.opacity='.8'" onmouseout="this.style.opacity='1'">
              <i class="${r.icon}"></i> ${r.nombre}
            </a>`).join('')}
        </div>

        <!-- Línea decorativa dorada abajo -->
        <div style="width:60px;height:2px;background:var(--gold);margin:40px auto 0"></div>
      </section>
    `;

    // Animación cards con GSAP
    if (typeof gsap !== 'undefined') {
      gsap.from('#siguenosCards > div', {
        opacity: 0, y: 30, duration: 0.5, stagger: 0.12, ease: 'power2.out', delay: 0.1,
      });
    }
    // Red de seguridad: si la animación se interrumpe (navegación rápida en móvil)
    // garantizamos que las tarjetas terminen siempre visibles.
    setTimeout(() => document.querySelectorAll('#siguenosCards > div')
      .forEach(el => { el.style.opacity = ''; el.style.transform = ''; }), 2000);

    // Animación CTA al hacer scroll (IntersectionObserver)
    const cta = document.getElementById('snCta');
    if (cta) {
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            cta.style.opacity = '1';
            cta.style.transform = 'translateY(0)';
            obs.disconnect();
          }
        });
      }, { threshold: 0.15 });
      obs.observe(cta);
    }
  },

  _cardHtml(r) {
    return `
      <div onclick="window.open('${r.url}','_blank')"
        style="background:#fff;border:1px solid #e8e4dc;cursor:pointer;transition:transform .22s,box-shadow .22s,border-color .22s;display:flex;flex-direction:column;overflow:hidden"
        onmouseover="this.style.transform='translateY(-6px)';this.style.boxShadow='0 20px 50px rgba(0,0,0,.13)';this.style.borderColor='${r.color}'"
        onmouseout="this.style.transform='';this.style.boxShadow='';this.style.borderColor='#e8e4dc'">

        <!-- Accent top bar -->
        <div style="height:4px;background:${r.barColor}"></div>

        <div style="padding:34px 30px 30px;flex:1;display:flex;flex-direction:column">

          <!-- Icon circle -->
          <div style="width:68px;height:68px;border-radius:50%;background:${r.iconBg};display:flex;align-items:center;justify-content:center;margin-bottom:24px;flex-shrink:0">
            <i class="${r.icon}" style="font-size:28px;color:#fff"></i>
          </div>

          <!-- Name + handle -->
          <div style="margin-bottom:12px">
            <div style="font-size:20px;font-weight:700;color:#1a1714;letter-spacing:-.3px">${r.nombre}</div>
            <div style="font-size:12px;color:${r.color};font-weight:600;margin-top:4px">${r.handle}</div>
          </div>

          <!-- Description -->
          <p style="font-size:13px;color:#6b6460;line-height:1.75;flex:1;margin-bottom:26px">${r.desc}</p>

          <!-- CTA -->
          <a href="${r.url}" target="_blank" rel="noopener" onclick="event.stopPropagation()"
            style="display:inline-flex;align-items:center;gap:9px;padding:11px 22px;background:${r.color};color:#fff;font-size:11px;letter-spacing:.9px;text-transform:uppercase;font-weight:700;text-decoration:none;transition:opacity .15s;width:fit-content"
            onmouseover="this.style.opacity='.8'" onmouseout="this.style.opacity='1'">
            <i class="${r.icon}" style="font-size:13px"></i>
            ${r.btnLabel}
            <i class="fa-solid fa-arrow-up-right-from-square" style="font-size:9px;opacity:.75"></i>
          </a>
        </div>
      </div>`;
  },
};
