if(guard()){
  api('/usuarios/perfil').then(u=>{const f=$('#f');for(const e of f.elements)if(e.name&&e.name!='senha')e.value=u[e.name]??'';
    $('#rua').value=u.logradouro||'';$('#bairro').value=u.bairro||'';$('#cidade').value=(u.localidade||'')+(u.uf?'/'+u.uf:'');
    f.onsubmit=async e=>{e.preventDefault();
      try{const n=await api('/usuarios/'+u.codUsuario,{method:'PATCH',body:fd(f)});store.set('user',n);nav();toast('Perfil atualizado!')}
      catch(x){toast(x.message,1)}}}).catch(e=>toast(e.message,1))}
