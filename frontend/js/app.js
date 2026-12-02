// ===== Configuração =====
const API=(window.ENV&&ENV.API_URL)||'http://localhost:3000'; // vem de js/config.js (gerado do .env)
const R={d:[{m:10,p:10},{m:5,p:5}],fr:25,gr:500}; // espelha backend/regras.js (desconto e frete)

const $=(s,e=document)=>e.querySelector(s);
const money=v=>Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get:k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set:(k,v)=>localStorage.setItem(k,JSON.stringify(v)),del:k=>localStorage.removeItem(k)};
const user=()=>store.get('user');
const fd=f=>Object.fromEntries([...f.elements].filter(e=>e.name&&e.value.trim()!=='').map(e=>[e.name,e.value.trim()]));

async function api(path,{method='GET',body}={}){
  const h={'Content-Type':'application/json'},t=store.get('token');
  if(t)h.Authorization='Bearer '+t;
  let r;try{r=await fetch(API+path,{method,headers:h,body:body&&JSON.stringify(body)})}catch{throw new Error('Servidor indisponível. Tente novamente.')}
  const d=await r.json().catch(()=>({}));
  if(r.status===401&&t){store.del('token');store.del('user');location.href='login.html'}
  if(!r.ok)throw new Error(d.message||'Erro '+r.status);
  return d;
}
function toast(m,e){let b=$('#toast');if(!b){b=document.createElement('div');b.id='toast';document.body.append(b)}
  const d=document.createElement('div');d.textContent=m;if(e)d.className='e';b.append(d);setTimeout(()=>d.remove(),3500)}
function logout(){store.del('token');store.del('user');location.href='login.html'}
function guard(admin){const u=user();
  if(!store.get('token')||!u){location.href='login.html?next='+location.pathname.split('/').pop();return false}
  if(admin&&u.tipo_usuario!=='ADMIN'){toast('Acesso restrito a administradores',1);setTimeout(()=>location.href='index.html',1200);return false}
  return true}

// ===== Validação de CPF e ViaCEP =====
function cpfOk(c){c=c.replace(/\D/g,'');if(c.length!=11||/^(\d)\1+$/.test(c))return false;
  for(let t=9;t<11;t++){let s=0;for(let i=0;i<t;i++)s+=c[i]*(t+1-i);if((s*10%11)%10!=c[t])return false}return true}
async function viacep(){const c=$('#cep').value.replace(/\D/g,'');if(c.length!=8)return;
  try{const d=await(await fetch(`https://viacep.com.br/ws/${c}/json/`)).json();if(d.erro)throw 0;
    $('#rua').value=d.logradouro;$('#bairro').value=d.bairro;$('#cidade').value=d.localidade+'/'+d.uf}
  catch{toast('CEP não encontrado',1)}}

// ===== Carrinho (LocalStorage) =====
const stockOf=p=>{const e=p.estoque??(p.estoqueProduto&&p.estoqueProduto[0])??p;return e.quantidade_atual==null?null:+e.quantidade_atual};
const cart={
  get:()=>store.get('cart')||[],
  set(c){store.set('cart',c);nav()},
  clear(){store.del('cart');nav()},
  add(p){const c=this.get(),i=c.find(x=>x.id==p.codProduto),max=stockOf(p),n=(i?i.qtd:0)+1;
    if(max===0)return alert('Produto esgotado! Não é possível adicionar ao carrinho.');
    if(max!=null&&n>max)return alert('Estoque insuficiente. Disponível: '+max);
    i?i.qtd=n:c.push({id:p.codProduto,nome:p.nome,preco:+p.preco,qtd:1,max});
    this.set(c);toast('Adicionado ao carrinho')}
};

// ===== Navegação (sempre no topo) =====
function nav(){const u=user(),n=cart.get().reduce((s,x)=>s+x.qtd,0);
  $('header').innerHTML=`<a class="logo" href="index.html">Jonas<b>Corp</b></a>
  <nav><a href="index.html">Loja</a><a href="admin.html#vendas">Movimentação de Vendas</a><a href="admin.html#produtos">Cadastro de Produtos</a>
  ${u?'<a href="pedidos.html">Meus pedidos</a><a href="perfil.html">Meu perfil</a>':''}</nav>
  <a href="carrinho.html">🛒 Carrinho (${n})</a>
  ${u?`<a href="#" onclick="logout();return false">Sair (${esc(u.nome.split(' ')[0])})</a>`:'<a href="login.html">Entrar</a> <a href="cadastro.html">Cadastrar</a>'}`}
nav();
