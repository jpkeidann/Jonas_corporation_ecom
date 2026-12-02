async function load(){
  try{const ps=await api('/pedidos/meus-pedidos');
    $('#l').innerHTML=ps.map(p=>{const e=(p.entregas||[])[0];return `<div class="card pedido"><header><b>Pedido #${p.codPedido} <span class="badge">${p.status}</span></b><span class="mu">${new Date(p.dataPedido).toLocaleDateString('pt-BR')}</span></header>
    ${(p.itens||[]).map(i=>`<div class="mu">${i.quantidade}x ${esc(i.produto?i.produto.nome:'Produto')} - ${money(i.valorTotalItem)}</div>`).join('')}
    <p>Frete: ${money(p.valorFrete)} | <b>Total: ${money(p.valorTotal)}</b></p>
    ${e?`<p class="mu">Entrega: <span class="badge">${e.statusEntrega}</span> ${e.codigoRastreio?'Rastreio: '+esc(e.codigoRastreio):''} ${e.dataEstimada?'Previsão: '+new Date(e.dataEstimada+'T12:00').toLocaleDateString('pt-BR'):''}</p>`:''}
    ${p.status=='PENDENTE'?`<button class="btn red sm" onclick="cancel(${p.codPedido})">Cancelar pedido</button>`:''}</div>`}).join('')||'<p class="mu">Você ainda não fez pedidos. <a href="index.html">Ir às compras</a></p>'}
  catch(e){$('#l').innerHTML=`<p class="mu">${esc(e.message)}</p>`}}
async function cancel(id){if(!confirm('Cancelar este pedido?'))return;
  try{await api(`/pedidos/${id}/cancelar`,{method:'PATCH'});toast('Pedido cancelado');load()}catch(e){toast(e.message,1)}}
if(guard())load();
