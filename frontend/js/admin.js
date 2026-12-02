const ST=['PENDENTE','PAGO','ENVIADO','ENTREGUE','CANCELADO'],ES=['AGUARDANDO','EM_TRANSITO','SAIU_PARA_ENTREGA','ENTREGUE','DEVOLVIDO'];
const V=$('#v'),opts=(a,s)=>a.map(x=>`<option ${x==s?'selected':''}>${x}</option>`).join('');
const run=async(f,ok)=>{try{await f();if(ok)toast(ok);show()}catch(e){toast(e.message,1)}};
const nm=v=>{const n=prompt(v);return n&&!isNaN(+n)&&+n>0?+n:null};

async function vendas(){const ps=await api('/pedidos');
  V.innerHTML=`<h2>Movimentação de Vendas</h2><div class="tw card"><table><tr><th>#<th>Cliente<th>Data<th>Total<th>Pedido<th>Entrega<th>Rastreio</tr>${ps.map(p=>{const e=(p.entregas||[])[0];
  return `<tr><td>${p.codPedido}<td>${esc(p.usuario?p.usuario.nome:p.idUsuario)}<td>${new Date(p.dataPedido).toLocaleDateString('pt-BR')}<td>${money(p.valorTotal)}
  <td><select data-c="st" data-id="${p.codPedido}">${opts(ST,p.status)}</select>
  <td>${e?`<select data-c="es" data-id="${e.codEntrega}">${opts(ES,e.statusEntrega)}</select>`:'-'}
  <td>${e?`<button class="btn sec sm" data-a="rast" data-id="${e.codEntrega}">${esc(e.codigoRastreio||'definir')}</button>`:''}</tr>`}).join('')}</table></div>`}

async function produtos(){const[ps,cs]=await Promise.all([api('/admin/produtos'),api('/categorias')]);
  V.innerHTML=`<h2>Cadastro de Produtos</h2><form class="card" id="fp" style="max-width:none"><div class="row"><label>Categoria<select name="idCategoria" required>${cs.map(c=>`<option value="${c.codCategoria}">${esc(c.nome)}</option>`).join('')}</select></label><label>Nome<input name="nome" required></label></div>
  <label>Descrição<input name="descricao"></label><div class="row"><label>Preço (R$)<input name="preco" type="number" step="0.01" min="0" required></label><label>URL da imagem<input name="imagem_url"></label></div>
  <div class="row"><label>Estoque inicial<input name="quantidade_inicial" type="number" min="0" value="0"></label><label>Estoque mínimo<input name="quantidade_minima" type="number" min="0" value="0"></label></div>
  <div><button class="btn">Cadastrar produto</button> <button type="button" class="btn sec" data-a="cat">Nova categoria</button></div></form><br>
  <div class="tw card"><table><tr><th>#<th>Nome<th>Preço<th>Status<th></tr>${ps.map(p=>`<tr><td>${p.codProduto}<td>${esc(p.nome)}<td>${money(p.preco)}<td>${p.ativo?'Ativo':'Inativo'}
  <td><button class="btn sec sm" data-a="preco" data-id="${p.codProduto}">Preço</button> <button class="btn sec sm" data-a="tog" data-id="${p.codProduto}" data-ativo="${p.ativo}">${p.ativo?'Desativar':'Ativar'}</button> <button class="btn red sm" data-a="del" data-id="${p.codProduto}">Excluir</button></tr>`).join('')}</table></div>`;
  $('#fp').onsubmit=e=>{e.preventDefault();const d=fd(e.target);for(const k of['idCategoria','preco','quantidade_inicial','quantidade_minima'])if(d[k]!==undefined)d[k]=+d[k];
    run(()=>api('/produtos',{method:'POST',body:d}),'Produto cadastrado!')}}

async function estoque(){const[es,ps]=await Promise.all([api('/estoque'),api('/admin/produtos')]),n={};ps.forEach(p=>n[p.codProduto]=p.nome);
  V.innerHTML=`<h2>Estoque</h2><div class="tw card"><table><tr><th>Produto<th>Atual<th>Mínimo<th></tr>${es.map(s=>`<tr><td>${esc(n[s.idProduto]||'Produto '+s.idProduto)}
  <td class="${s.quantidade_atual<=s.quantidade_minima?'low':''}">${s.quantidade_atual}<td>${s.quantidade_minima}
  <td><button class="btn sm" data-a="mov" data-t="ENTRADA" data-id="${s.idProduto}">+ Entrada</button> <button class="btn sec sm" data-a="mov" data-t="SAIDA" data-id="${s.idProduto}">− Saída</button></tr>`).join('')}</table></div>`}

function charts(d,t){for(const[k,v]of Object.entries(d)){
  if(!Array.isArray(v)||!v.length||typeof v[0]!='object')continue;
  const ks=Object.keys(v[0]),lk=ks.find(x=>/mes|categoria|nome|label|periodo/i.test(x))||ks[0],
    vk=ks.find(x=>x!=lk&&!/^id|^cod/i.test(x)&&/^-?[\d.]+$/.test(String(v[0][x])));
  if(!vk)continue;const c=document.createElement('canvas'),w=document.createElement('div');w.className='card';w.style.marginBottom='14px';
  w.innerHTML=`<b>${esc(k.replace(/([A-Z])/g,' $1'))}</b>`;w.append(c);t.append(w);
  new Chart(c,{type:/mes|fatur/i.test(k+lk)?'line':'bar',data:{labels:v.map(x=>x[lk]),datasets:[{label:vk,data:v.map(x=>+x[vk]),backgroundColor:'#e8a54b',borderColor:'#e8a54b'}]},options:{plugins:{legend:{labels:{color:'#e8edf2'}}},scales:{x:{ticks:{color:'#8b98a7'}},y:{ticks:{color:'#8b98a7'}}}}})}}
async function relatorios(){V.innerHTML='<h2>Relatórios</h2><div id="r"></div>';const t=$('#r');
  const[a,b]=await Promise.all([api('/relatorios/vendas?meses=12'),api('/relatorios/estoque')]);charts(a,t);charts(b,t);
  if(!t.children.length)t.innerHTML='<p class="mu">Sem dados para exibir ainda.</p>'}

const A={
  rast:d=>{const c=prompt('Código de rastreio:');c&&run(()=>api('/entregas/'+d.id,{method:'PATCH',body:{codigoRastreio:c}}),'Rastreio salvo')},
  cat:()=>{const n=prompt('Nome da nova categoria:');n&&run(()=>api('/categorias',{method:'POST',body:{nome:n}}),'Categoria criada')},
  preco:d=>{const p=nm('Novo preço (R$):');p&&run(()=>api('/produtos/'+d.id,{method:'PATCH',body:{preco:p}}),'Preço atualizado')},
  tog:d=>run(()=>api('/produtos/'+d.id,{method:'PATCH',body:{ativo:d.ativo!='true'}}),'Produto atualizado'),
  del:d=>confirm('Excluir este produto?')&&run(()=>api('/produtos/'+d.id,{method:'DELETE'}),'Produto excluído'),
  mov:d=>{const q=nm(d.t=='ENTRADA'?'Quantidade a adicionar:':'Quantidade a retirar:');
    q&&run(()=>api('/estoque/movimentar',{method:'POST',body:{idProduto:+d.id,tipo:d.t,quantidade:q,motivo:'Ajuste manual (painel)'}}),'Estoque atualizado')}};
const C={
  st:(el)=>run(()=>api(`/pedidos/${el.dataset.id}/status`,{method:'PATCH',body:{status:el.value}}),'Status atualizado'),
  es:(el)=>run(()=>api('/entregas/'+el.dataset.id,{method:'PATCH',body:{statusEntrega:el.value}}),'Entrega atualizada')};
V.onclick=e=>{const b=e.target.closest('[data-a]');b&&A[b.dataset.a](b.dataset)};
V.onchange=e=>{const s=e.target.closest('[data-c]');s&&C[s.dataset.c](s)};

function show(){const t=location.hash.slice(1)||'vendas',T={vendas,produtos,estoque,relatorios};
  document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('on',a.hash=='#'+t));
  (T[t]||vendas)().catch(e=>V.innerHTML=`<p class="mu">${esc(e.message)}</p>`)}
if(guard(true)){addEventListener('hashchange',show);show()}
