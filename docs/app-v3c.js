/* Parte C: evolução, treino, perfil, login e navegação */
measureFocus='waist';
function chart(key,label,unit,color){const data=S.history.filter(x=>+x[key]>0);if(data.length<2)return '<p class="mut">Registre pelo menos duas medições para ver o gráfico de '+label.toLowerCase()+'.</p>';
 const vals=data.map(x=>+x[key]),min=Math.min(...vals),max=Math.max(...vals),span=(max-min)||1,W=320,H=110;
 const pts=data.map((x,i)=>((i/(data.length-1))*(W-24)+12)+','+(H-14-((+x[key]-min)/span)*(H-34))).join(' ');
 return '<h3>'+label+'</h3><svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Gráfico de '+label+'"><polyline points="'+pts+'" fill="none" stroke="'+color+'" stroke-width="3" stroke-linejoin="round"/>'+data.map((x,i)=>'<circle cx="'+((i/(data.length-1))*(W-24)+12)+'" cy="'+(H-14-((+x[key]-min)/span)*(H-34))+'" r="4" fill="'+color+'"/>').join('')+'</svg><p class="small">De '+r1(vals[0])+' '+unit+' para '+r1(vals[vals.length-1])+' '+unit+' ('+(vals[vals.length-1]-vals[0]>=0?'+':'')+r1(vals[vals.length-1]-vals[0])+' '+unit+').</p>'}
function viewEvolucao(){const p=S.profile,c=calc(p,p.goal,p.delta,p.protChoice);
 let h=header('Evolução · gráficos, medidas e fotos');
 h+='<section class="card"><h2>Seu progresso</h2><div class="grid3"><div class="stat hl"><div class="v">'+r1(p.weight).toString().replace('.',',')+' kg</div><div class="k">Peso atual</div></div><div class="stat"><div class="v">'+(c.bf===null?'—':r1(c.bf).toString().replace('.',',')+'%')+'</div><div class="k">Gordura corporal (US Navy)</div></div><div class="stat"><div class="v">'+r0(p.waist)+' cm</div><div class="k">Cintura atual</div></div></div>'
 +chart('weight','Peso','kg','#059669')+chart('waist','Cintura','cm','#0EA5E9')+'</section>';
 h+='<section class="card"><h2>Nova medição</h2>'+errBox()+'<div class="grid2"><div><label class="lab">Peso (kg)</label><input id="m-weight" type="number" inputmode="decimal" placeholder="Ex.: 64,5"></div><div><label class="lab">Cintura (cm)</label><input id="m-waist" type="number" inputmode="decimal" placeholder="Ex.: 74"></div><div><label class="lab">Quadril (cm)</label><input id="m-hip" type="number" inputmode="decimal" placeholder="Ex.: 99"></div><div><label class="lab">Pescoço (cm)</label><input id="m-neck" type="number" inputmode="decimal" placeholder="Ex.: 34"></div></div>'
 +'<button class="btn" style="margin-top:14px" onclick="addMeasure()">'+ic('plus')+' Registrar medição</button></section>';
 h+='<section class="card"><h2>Planilha de medidas</h2><div class="tbl"><table><thead><tr><th>Data</th><th>Peso (kg)</th><th>Cintura</th><th>Quadril</th><th>Pescoço</th><th></th></tr></thead><tbody>'
 +[...S.history].reverse().map((x,i)=>'<tr><td>'+x.date.split('-').reverse().join('/')+'</td><td>'+r1(x.weight)+'</td><td>'+r0(x.waist)+' cm</td><td>'+r0(x.hip)+' cm</td><td>'+r0(x.neck)+' cm</td><td><button class="iconbtn" aria-label="Apagar medição" onclick="delMeasure('+(S.history.length-1-i)+')">'+ic('trash-2')+'</button></td></tr>').join('')
 +'</tbody></table></div></section>';
 h+='<section class="card"><h2>'+ic('camera')+' Fotos de progresso</h2>';
 if(!S.pinHash)h+='<p class="mut">Crie um PIN de 4 dígitos para proteger suas fotos neste aparelho.</p><label class="lab">PIN (4 dígitos)</label><input id="pin-new" type="password" inputmode="numeric" maxlength="4" placeholder="Ex.: 1234"><button class="btn" style="margin-top:12px" onclick="setPin()">'+ic('lock')+' Criar PIN das fotos</button>';
 else if(!photoUnlocked)h+='<p class="mut">Suas fotos estão protegidas por PIN.</p>'+errBox()+'<label class="lab">PIN</label><input id="pin-in" type="password" inputmode="numeric" maxlength="4" placeholder="Seu PIN de 4 dígitos"><button class="btn" style="margin-top:12px" onclick="unlockPhotos()">'+ic('lock-open')+' Desbloquear fotos</button>';
 else{h+='<p class="mut">Envie fotos e use o modo fantasma para sobrepor duas e comparar com transparência.</p>'
  +'<label class="lab">Nova foto</label><input id="photo-file" type="file" accept="image/*" onchange="addPhoto(this)">';
  if(S.photos.length){h+='<div class="grid2" style="margin-top:14px">'+S.photos.map((ph,i)=>'<div><img class="photo" src="'+ph.src+'" alt="Foto de progresso de '+ph.date+'"><div class="row" style="margin-top:6px"><span class="small grow">'+ph.date.split('-').reverse().join('/')+'</span><button class="iconbtn" aria-label="Apagar foto" onclick="delPhoto('+i+')">'+ic('trash-2')+'</button></div></div>').join('')+'</div>';
   if(S.photos.length>=2){const a=S.photos.find(x=>x.date===ghostA)||S.photos[0],b=S.photos.find(x=>x.date===ghostB)||S.photos[S.photos.length-1];
    h+='<h3 style="margin-top:16px">Modo fantasma</h3><div class="grid2"><select onchange="ghostA=this.value;render()">'+S.photos.map(x=>'<option value="'+x.date+'" '+(a.date===x.date?'selected':'')+'>'+x.date.split('-').reverse().join('/')+'</option>').join('')+'</select><select onchange="ghostB=this.value;render()">'+S.photos.map(x=>'<option value="'+x.date+'" '+(b.date===x.date?'selected':'')+'>'+x.date.split('-').reverse().join('/')+'</option>').join('')+'</select></div>'
    +'<div class="ghost" style="margin-top:10px"><img class="photo" src="'+a.src+'" alt="Foto base"><img class="photo top" id="ghost-top" src="'+b.src+'" alt="Foto fantasma sobreposta" style="opacity:.5"></div>'
    +'<label class="lab">Transparência do fantasma</label><input type="range" min="0" max="100" value="50" oninput="document.getElementById(\'ghost-top\').style.opacity=this.value/100">'}}
  h+='<button class="btn sec" style="margin-top:12px" onclick="photoUnlocked=false;render()">'+ic('lock')+' Bloquear fotos</button>'}
 h+='</section>';return h}
function addMeasure(){const w=+$('#m-weight').value,wa=+$('#m-waist').value,hip=+$('#m-hip').value,neck=+$('#m-neck').value;
 if(!(w>0&&wa>0&&hip>0&&neck>0))return fail('Preencha peso, cintura, quadril e pescoço.');
 S.history.push({date:today(),weight:w,waist:wa,hip:hip,neck:neck});Object.assign(S.profile,{weight:w,waist:wa,hip:hip,neck:neck});err='';save();render()}
function delMeasure(i){S.history.splice(i,1);save();render()}
async function setPin(){const v=$('#pin-new').value;if(!/^\d{4}$/.test(v))return fail('O PIN precisa ter exatamente 4 dígitos.');S.pinHash=await hash('pin:'+v);photoUnlocked=true;err='';save();render()}
async function unlockPhotos(){if(await hash('pin:'+$('#pin-in').value)===S.pinHash){photoUnlocked=true;err=''}else err='PIN incorreto.';render()}
function addPhoto(input){const f=input.files[0];if(!f)return;const img=new Image(),url=URL.createObjectURL(f);
 img.onload=()=>{const cv=document.createElement('canvas'),sc=Math.min(1,800/img.width);cv.width=img.width*sc;cv.height=img.height*sc;cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);S.photos.push({date:today()+'-'+Date.now()%100000,src:cv.toDataURL('image/jpeg',0.82)});save();render()};img.src=url}
function delPhoto(i){S.photos.splice(i,1);save();render()}
/* ---------- Treino ---------- */
const METS=[['Caminhada leve',3.5],['Caminhada rápida',4.3],['Musculação',5.0],['Musculação intensa',6.0],['Corrida leve',8.3],['Corrida rápida',11.5],['Bicicleta',7.5],['Natação',8.0],['Dança / aeróbica',6.5],['Yoga / alongamento',2.5],['Futebol',7.0],['Pular corda',11.0]];
const DAYS=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
function viewTreino(){const p=S.profile,total=S.workouts.reduce((a,w)=>a+w.kcal,0),mins=S.workouts.reduce((a,w)=>a+w.min,0);
 let h=header('Treino semanal · gasto por MET');
 h+='<section class="card"><h2>Sua semana</h2><div class="grid3"><div class="stat hl"><div class="v">'+S.workouts.length+'</div><div class="k">Treinos planejados</div></div><div class="stat"><div class="v">'+mins+' min</div><div class="k">Tempo total</div></div><div class="stat"><div class="v">'+r0(total)+' kcal</div><div class="k">Gasto estimado (MET × peso × horas)</div></div></div>'
 +DAYS.map(d=>{const ws=S.workouts.map((w,i)=>({...w,i})).filter(w=>w.day===d);return '<div class="day"><div class="row"><b class="grow">'+d+'</b>'+(ws.length?'<span class="tag">'+r0(ws.reduce((a,w)=>a+w.kcal,0))+' kcal</span>':'<span class="small">descanso</span>')+'</div>'
  +ws.map(w=>'<div class="item"><div class="grow"><b>'+esc(w.type)+'</b><div class="small">'+w.min+' min · MET '+String(w.met).replace('.',',')+'</div></div><b>'+r0(w.kcal)+' kcal</b><button class="iconbtn" aria-label="Remover treino" onclick="S.workouts.splice('+w.i+',1);save();render()">'+ic('trash-2')+'</button></div>').join('')+'</div>'}).join('')+'</section>';
 h+='<section class="card"><h2>Adicionar treino</h2>'+errBox()+'<label class="lab">Dia da semana</label><select id="t-day">'+DAYS.map(d=>'<option>'+d+'</option>').join('')+'</select>'
 +'<label class="lab">Atividade (MET)</label><select id="t-type">'+METS.map(m=>'<option value="'+m[0]+'">'+m[0]+' · MET '+String(m[1]).replace('.',',')+'</option>').join('')+'</select>'
 +'<label class="lab">Duração (minutos)</label><input id="t-min" type="number" inputmode="numeric" placeholder="Ex.: 45">'
 +'<p class="small">Gasto estimado = MET × seu peso ('+r1(p.weight).toString().replace('.',',')+' kg) × horas de treino.</p>'
 +'<button class="btn" onclick="addWorkout()">'+ic('dumbbell')+' Adicionar à semana</button></section>';return h}
function addWorkout(){const type=$('#t-type').value,min=+$('#t-min').value,met=(METS.find(m=>m[0]===type)||[])[1];
 if(!(min>0))return fail('Informe a duração em minutos. Exemplo: 45.');
 S.workouts.push({day:$('#t-day').value,type,min,met,kcal:met*S.profile.weight*(min/60)});err='';save();render()}
/* ---------- Perfil ---------- */
function viewPerfil(){const p=S.profile,c=calc(p,p.goal,p.delta,p.protChoice);
 let h=header('Perfil e seus números');
 h+='<section class="card"><div class="row"><div class="logo">'+ic('user')+'</div><div class="grow"><h2 style="margin:0">'+esc(S.user.name)+'</h2><p class="mut" style="margin:0">'+esc(S.user.email)+' · '+c.age+' anos · '+r1(p.height)+' cm</p></div></div>'
 +'<div class="grid3" style="margin-top:14px"><div class="stat hl"><div class="v">'+r0(c.kcal)+'</div><div class="k">kcal/dia · '+GOALS[p.goal][0]+'</div></div><div class="stat"><div class="v">'+r0(c.bmr)+'</div><div class="k">kcal basal (Mifflin-St Jeor)</div></div><div class="stat"><div class="v">'+r0(c.get)+'</div><div class="k">kcal gasto total (GET)</div></div>'
 +'<div class="stat"><div class="v">'+(c.bf===null?'—':r1(c.bf).toString().replace('.',',')+'%')+'</div><div class="k">Gordura corporal (US Navy)</div></div><div class="stat"><div class="v">'+r0(c.prot)+' g</div><div class="k">Proteína ('+String(c.protPerKg).replace('.',',')+' g/kg)</div></div><div class="stat"><div class="v">'+r0(c.water)+' ml</div><div class="k">Água (35 ml/kg)</div></div></div>'
 +'<p class="mut">Carboidrato: '+r0(c.carb)+' g (restante das calorias) · Gordura: '+r0(c.fat)+' g (0,8 g/kg).</p></section>';
 h+='<section class="card"><h2>Objetivo e atividade</h2><label class="lab">Objetivo</label><select id="p-goal">'+Object.keys(GOALS).map(g=>'<option value="'+g+'" '+(p.goal===g?'selected':'')+'>'+GOALS[g][0]+'</option>').join('')+'</select>'
 +'<label class="lab">Déficit ou superávit (kcal/dia)</label><select id="p-delta"><option value="">Padrão do objetivo</option>'+[-700,-500,-300,-200,0,200,300,500].map(d=>'<option value="'+d+'" '+(String(p.delta)===String(d)?'selected':'')+'>'+(d>0?'+':'')+d+' kcal/dia</option>').join('')+'</select>'
 +(p.goal==='recomposicao'?'<label class="lab">Proteína na recomposição</label><div class="note">Aviso: <b>1,8 g/kg protege mais o músculo, principalmente com déficit calórico.</b> Padrão recomendado: 1,8 g/kg com déficit; 1,6 g/kg sem déficit/manutenção.</div><select id="p-prot"><option value="1.8" '+((p.protChoice?+p.protChoice:((p.delta===''||+p.delta<0)?1.8:1.6))===1.8?'selected':'')+'>1,8 g/kg — protege mais o músculo</option><option value="1.6" '+((p.protChoice?+p.protChoice:((p.delta===''||+p.delta<0)?1.8:1.6))===1.6?'selected':'')+'>1,6 g/kg</option></select>':'')  +'<label class="lab">Nível de atividade</label><select id="p-act">'+ACT.map(a=>'<option value="'+a[0]+'" '+(String(p.activity)===String(a[0])?'selected':'')+'>'+a[1]+' · fator '+String(a[0]).replace('.',',')+'</option>').join('')+'</select>'
 +'<button class="btn" style="margin-top:14px" onclick="saveProfile()">Salvar e recalcular</button></section>';
 h+='<section class="card"><h2>Onde seus dados ficam</h2><div class="note">Honestidade primeiro: nesta versão, sua conta e seus dados ficam <b>salvos apenas neste aparelho</b> (armazenamento local do navegador/app). <b>Não há sincronização em nuvem</b>: se você trocar de aparelho ou limpar os dados do app, o histórico não acompanha. Exporte uma cópia abaixo para guardar.</div>'
 +'<button class="btn sec" onclick="exportData()">'+ic('download')+' Exportar meus dados (JSON)</button>'
 +'<div class="grid2" style="margin-top:10px"><button class="btn sec" onclick="sessionStorage.removeItem(\'rf_unlocked\');photoUnlocked=false;render()">'+ic('log-out')+' Sair</button><button class="btn danger" onclick="resetAll()">'+ic('trash-2')+' Apagar tudo</button></div></section>';return h}
function saveProfile(){S.profile.goal=$('#p-goal').value;const d=$('#p-delta').value;S.profile.delta=d!==''?+d:(S.profile.goal==='recomposicao'?-200:'');const pr=document.getElementById('p-prot');S.profile.protChoice=S.profile.goal==='recomposicao'?(pr?+pr.value:(+S.profile.delta<0?1.8:1.6)):'';S.profile.activity=+$('#p-act').value;save();if(S.plan.menu&&S.plan.menu.length){tab='cardapio';genMenu(S.plan.mode||'both',true)}else render()}
function exportData(){const blob=new Blob([JSON.stringify(S,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='recomposicao-fitness-dados.json';a.click()}
function resetAll(){if(confirm('Apagar conta, medidas, fotos e histórico deste aparelho?')){localStorage.removeItem(KEY);sessionStorage.removeItem('rf_unlocked');location.reload()}}
/* ---------- Login e navegação ---------- */
function viewLogin(){return header('Bem-vinda de volta')+'<section class="card"><h2>Entrar</h2><p class="mut">Conta local deste aparelho, sem sincronização em nuvem nesta versão.</p>'+errBox()
 +'<label class="lab">E-mail</label><input id="l-email" type="email" autocomplete="email" placeholder="voce@email.com" value="'+esc(S.user.email)+'">'
 +pwField('l-pass','Senha','Sua senha')
 +'<button class="btn" style="margin-top:16px" onclick="doLogin()">'+ic('log-in')+' Entrar</button>'
 +'<button class="btn sec" style="margin-top:10px" onclick="resetAll()">Criar conta nova (apaga os dados locais)</button></section>'}
async function doLogin(){const ok=$('#l-email').value.trim().toLowerCase()===S.user.email.toLowerCase()&&await hash($('#l-pass').value)===S.user.passHash;
 if(!ok)return fail('E-mail ou senha não conferem.');sessionStorage.setItem('rf_unlocked','1');err='';tab='diario';render()}
const TABS=[['diario','Diário','book-open'],['cardapio','Cardápio','utensils'],['evolucao','Evolução','trending-up'],['treino','Treino','dumbbell'],['perfil','Perfil','user']];
function render(){const app=$('#app'),nav=$('#nav');
 if(!S.done||!S.user||!S.profile){nav.hidden=true;app.innerHTML=viewOnboarding();icons();return}
 if(sessionStorage.getItem('rf_unlocked')!=='1'){nav.hidden=true;app.innerHTML=viewLogin();icons();return}
 nav.hidden=false;$('#navin').innerHTML=TABS.map(t=>'<button class="'+(tab===t[0]?'on':'')+'" onclick="tab=\''+t[0]+'\';err=\'\';render();window.scrollTo(0,0)">'+ic(t[2])+t[1]+'</button>').join('');
 app.innerHTML={diario:viewDiario,cardapio:viewCardapio,evolucao:viewEvolucao,treino:viewTreino,perfil:viewPerfil}[tab]();icons()}
render();
