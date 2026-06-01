const EspecialistasPage={
  async render(){
    try{
      const es=await EspecialistaService.listar();
      document.getElementById('content').innerHTML=`
        <div class="sec-head"><span class="sec-eye">nuestro equipo</span><div class="sec-title">Especialistas de <em>excelencia</em></div><p class="sec-sub">Profesionales apasionados con las mejores técnicas de belleza.</p></div>
        <div class="grid-4 px-main pb-80">${es.map(e=>`
          <div class="spec-card" style="text-align:center;cursor:pointer;transition:transform .5s">
            <div class="spec-avatar">${e.fotoPerfil?`<img src="${e.fotoPerfil}" style="width:100%;height:100%;border-radius:50%;object-fit:cover">`:'<i class="fa-solid fa-user-nurse" style="font-size:36px;color:var(--t3)"></i>'}</div>
            <div class="spec-name">${H.esc(e.nombre)} ${H.esc(e.apellido)}</div>
            <div class="spec-role">${H.esc((e.servicios||[])[0]||'Especialista')}</div>
            ${e.bio?`<p style="font-size:12px;color:var(--t3);margin-top:10px;line-height:1.7;max-width:200px;margin-left:auto;margin-right:auto">${H.esc(e.bio)}</p>`:''}
            ${e.experienciaAnios?`<div class="spec-exp">${e.experienciaAnios} años de experiencia</div>`:''}
          </div>`).join('')}</div>`;
      gsap.fromTo('.spec-card',{opacity:0,y:40},{opacity:1,y:0,duration:.6,stagger:.1,ease:'back.out(1.3)'});
    }catch(e){showToast(e.message,true)}
  }
};