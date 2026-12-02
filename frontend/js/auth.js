const next=new URLSearchParams(location.search).get('next');
$('#login')?.addEventListener('submit',async e=>{e.preventDefault();
  try{const d=await api('/login',{method:'POST',body:{email:$('#email').value,senha:$('#senha').value}});
    store.set('token',d.token);const u=await api('/usuarios/perfil');store.set('user',u);
    location.href=next||(u.tipo_usuario==='ADMIN'?'admin.html':'index.html')}
  catch(x){toast(x.message,1)}});
$('#cad')?.addEventListener('submit',async e=>{e.preventDefault();const d=fd(e.target);
  if(!cpfOk(d.cpf))return toast('CPF inválido',1);
  try{await api('/usuarios',{method:'POST',body:d});toast('Conta criada! Faça login.');setTimeout(()=>location.href='login.html',1200)}
  catch(x){toast(x.message,1)}});
