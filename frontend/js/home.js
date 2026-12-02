let cats=[];
const card=p=>{const c=cats.find(x=>x.codCategoria==p.idCategoria),s=stockOf(p);
  return `<div class="card prod">${p.imagem_url?`<img src="${esc(p.imagem_url)}" alt="" onerror="this.outerHTML='<div class=ph>🔌</div>'">`:'<div class="ph">🔌</div>'}
  <span class="tag">${esc(c?c.nome:'')}</span><b>${esc(p.nome)}</b><div class="price">${money(p.preco)}</div>
  <button class="btn" onclick="cart.add(PS.find(x=>x.codProduto==${p.codProduto}))">${s===0?'Esgotado':'Adicionar'}</button></div>`};
async function load(){
  const nome=$('#q').value.trim(),cat=$('#cat').value,qs=new URLSearchParams();
  if(nome)qs.set('nome',nome);if(cat)qs.set('idCategoria',cat);
  try{let ps=await api('/produtos/buscar?'+qs);
    ps=(Array.isArray(ps)?ps:[]).filter(p=>p.ativo!==false&&(!nome||p.nome.toLowerCase().includes(nome.toLowerCase()))&&(!cat||p.idCategoria==cat));
    window.PS=ps;$('#list').innerHTML=ps.map(card).join('')||'<p class="mu">Nenhum produto encontrado.</p>'}
  catch(e){$('#list').innerHTML=`<p class="mu">${esc(e.message)}</p>`}}
(async()=>{try{cats=await api('/categorias');$('#cat').innerHTML+=cats.map(c=>`<option value="${c.codCategoria}">${esc(c.nome)}</option>`).join('')}catch{}
  load();$('#b').onclick=load;$('#q').onkeydown=e=>e.key=='Enter'&&load();$('#cat').onchange=load})();
