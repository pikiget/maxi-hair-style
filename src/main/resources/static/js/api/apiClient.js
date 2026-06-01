const API={
  base:'/api/v1',
  token(){return localStorage.getItem('token')},
  async req(method,path,body=null,isForm=false){
    const h={};const t=this.token();
    if(t)h['Authorization']='Bearer '+t;
    if(!isForm)h['Content-Type']='application/json';
    const o={method,headers:h};
    if(body)o.body=isForm?body:JSON.stringify(body);
    const r=await fetch(this.base+path,o);
    if(r.status===401||r.status===403){
      // 403 también puede indicar sesión expirada con @PreAuthorize
      localStorage.removeItem('token');
      if(typeof navigateTo==='function'){navigateTo('login');}else{location.href='/';}
      return;
    }
    if(r.status===204)return null;
    const text=await r.text();
    if(!text)return null;
    const d=JSON.parse(text);
    if(!r.ok)throw new Error(d.message||'Error del servidor');
    return d;
  },
  get(p){return this.req('GET',p)},
  post(p,b){return this.req('POST',p,b)},
  put(p,b){return this.req('PUT',p,b)},
  del(p){return this.req('DELETE',p)},
};
