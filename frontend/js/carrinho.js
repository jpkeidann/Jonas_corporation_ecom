function draw(){
  const c=cart.get(),un=c.reduce((s,x)=>s+x.qtd,0),sub=c.reduce((s,x)=>s+x.qtd*x.preco,0),
    pc=(R.d.find(f=>un>=f.m)||{p:0}).p,ds=sub*pc/100,b=sub-ds,fr=!c.length||b>=R.gr?0:R.fr;
  $('#items').innerHTML=c.length?`<div class="tw"><table><tr><th>Produto<th>Preço<th>Qtd<th>Total<th></tr>${c.map((x,i)=>`<tr><td>${esc(x.nome)}<td>${money(x.preco)}
  <td><button class="btn sec sm" onclick="chg(${i},-1)">−</button> ${x.qtd} <button class="btn sec sm" onclick="chg(${i},1)">+</button>
  <td>${money(x.preco*x.qtd)}<td><button class="btn red sm" onclick="chg(${i},-999)">✕</button></tr>`).join('')}</table></div>`
    :'<p class="mu">Seu carrinho está vazio. <a href="index.html">Ver produtos</a></p>';
  $('#sum').innerHTML=c.length?`<div><span>Subtotal (${un} un.)</span>${money(sub)}</div><div><span>Desconto (${pc}%)</span>-${money(ds)}</div>
  <div><span>Frete</span>${fr?money(fr):'Grátis'}</div><div class="t"><span>Total</span>${money(b+fr)}</div>
  <p class="mu">5% a partir de 5 unidades, 10% a partir de 10. Frete grátis acima de ${money(R.gr)}.</p>`:'';
  $('#go').style.display=c.length?'':'none'}
function chg(i,d){const c=cart.get(),x=c[i],n=x.qtd+d;
  if(n<=0)c.splice(i,1);else if(x.max!=null&&n>x.max)return alert('Estoque insuficiente. Disponível: '+x.max);else x.qtd=n;
  cart.set(c);draw()}
$('#go').onclick=async()=>{
  if(!store.get('token'))return location.href='login.html?next=carrinho.html';
  try{const r=await api('/pedidos',{method:'POST',body:{itens:cart.get().map(x=>({idProduto:x.id,quantidade:x.qtd}))}});
    cart.clear();toast('Pedido #'+r.pedido.codPedido+' realizado!');setTimeout(()=>location.href='pedidos.html',1200)}
  catch(e){toast(e.message,1)}};
draw();
