const ServiciosPage={
  async render(){
    // Si viene de un banner con categoría preseleccionada
    const initCatId = this._filterCat || null;
    this._filterCat = null;

    try{
      const svs=await ServicioService.listar();
      const cats=[...new Set(svs.map(s=>s.categoriaNombre).filter(Boolean))];
      this.data=svs;

      // Si hay filtro del banner, filtrar por categoriaId
      const listaInicial = initCatId
        ? svs.filter(s => String(s.categoriaId) === String(initCatId) || String(s.categoriaNombre) === String(initCatId))
        : svs;

      document.getElementById('content').innerHTML=`
        <div class="sec-head"><span class="sec-eye">nuestros servicios</span><div class="sec-title">Experiencias diseñadas para <em>ti</em></div><p class="sec-sub">Cada tratamiento es personalizado por nuestros especialistas certificados.</p></div>
        <div class="px-main pb-80">
          <div style="display:flex;justify-content:center;gap:8px;margin-bottom:32px;flex-wrap:wrap">
            <button class="chip-f${!initCatId?' active':''}" onclick="ServiciosPage.filter(this,'todos')">todos</button>
            ${cats.map(c=>`<button class="chip-f${initCatId&&svs.find(s=>String(s.categoriaId)===String(initCatId)&&s.categoriaNombre===c)?' active':''}" onclick="ServiciosPage.filter(this,'${c}')">${c}</button>`).join('')}
          </div>
          <div class="grid-4" id="srvGrid">${this.renderCards(listaInicial)}</div>
        </div>`;
      gsap.fromTo('.srv-card',{opacity:0,y:30},{opacity:1,y:0,duration:.5,stagger:.06,ease:'back.out(1.3)'});
    }catch(e){showToast(e.message,true)}
  },

  renderCards(list){
    return list.map(s=>`
    <div class="srv-card" data-cat="${s.categoriaNombre||''}" onclick="ServiciosPage.openDetail(${s.id})">
      <div style="position:absolute;top:14px;left:14px;display:flex;flex-direction:column;gap:4px;z-index:2">${H.badgesHtml(s)}</div>
      ${s.imagenUrl
        ? `<div style="width:90px;height:90px;border-radius:50%;margin:0 auto 20px;overflow:hidden;border:3px solid #fff;box-shadow:var(--shadow);transition:transform .4s"><img src="${s.imagenUrl}" alt="${H.esc(s.nombre)}" style="width:100%;height:100%;object-fit:cover;object-position:${s.imagenPosicion||'50% 50%'}"></div>`
        : `<span class="srv-icon">${s.icono && /\bfa[sr]?\b|\bfa-/i.test(s.icono) ? '<i class="' + s.icono + '"></i>' : (s.icono || '✨')}</span>`
      }
      <div class="srv-name">${H.esc(s.nombre)}</div>
      <div style="font-size:11px;color:var(--t3);margin:4px 0">${H.esc((s.descripcion||'').substring(0,60))}${(s.descripcion||'').length>60?'…':''}</div>
      <div class="srv-dur"><i class="fa-regular fa-clock"></i> ${s.duracionMinutos} min</div>
      <div style="display:flex;justify-content:center">${H.precioHtml(s)}</div>
      ${isLoggedIn()
        ?`<button class="srv-book" onclick="event.stopPropagation();ReservarPage._initSrvId='${s.id}';navigateTo('reservar')">reservar</button>`
        :`<button class="srv-book" onclick="event.stopPropagation();navigateTo('login')" style="background:var(--gold)">ingresar para reservar</button>`}
    </div>`).join('')
  },

  filter(el,cat){
    document.querySelectorAll('.chip-f').forEach(c=>{c.classList.remove('active');c.style.background='';c.style.color='';c.style.borderColor=''});
    el.classList.add('active');el.style.background='var(--t1)';el.style.color='#fff';el.style.borderColor='var(--t1)';
    const filtered=cat==='todos'?this.data:this.data.filter(s=>s.categoriaNombre===cat);
    document.getElementById('srvGrid').innerHTML=this.renderCards(filtered);
    gsap.fromTo('.srv-card',{opacity:0,y:20},{opacity:1,y:0,duration:.4,stagger:.05,ease:'back.out(1.3)'});
  },

  openDetail(id) {
    ServicioDetallePage._id = id;
    navigateTo('servicioDetalle');
  }
};

// Estilos: chips de filtro + srv-book siempre visible en touch/mobile
document.head.insertAdjacentHTML('beforeend',`<style>
.chip-f{padding:8px 20px;font-size:11px;border:1px solid var(--pearl);background:#fff;cursor:pointer;color:var(--t2);letter-spacing:.5px;transition:all .25s}
.chip-f.active{background:var(--t1)!important;border-color:var(--t1)!important;color:#fff!important}
.chip-f:hover:not(.active){border-color:var(--gold-b);background:var(--gold-p);color:var(--gold)}
.srv-card .prod-price{margin-top:14px;color:var(--gold)}
@media(hover:none),(max-width:768px){
  .srv-book{opacity:1!important;transform:none!important}
  .sec-head{padding:48px 24px 32px}
  .px-main{padding-left:16px;padding-right:16px}
}
</style>`);
