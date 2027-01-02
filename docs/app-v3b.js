/* Parte B: diário e cardápio */
const MEALS=[['cafe','Café da manhã',0.25,'coffee'],['almoco','Almoço',0.35,'utensils'],['lanche','Lanche',0.15,'apple'],['jantar','Jantar',0.25,'moon']];
let showAdd=false, menuSeed=0;
function diaryDay(){const d=today();if(!S.diary[d])S.diary[d]={water:0,meals:{cafe:[],almoco:[],lanche:[],jantar:[]}};return S.diary[d]}
function totals(items){return items.reduce((a,i)=>({kcal:a.kcal+i.kcal,prot:a.prot+i.prot,carb:a.carb+i.carb,fat:a.fat+i.fat}),{kcal:0,prot:0,carb:0,fat:0})}
function macroBar(label,val,goal,unit){const p=Math.min(100,goal?val/goal*100:0);return '<div style="margin:10px 0"><div class="row"><span class="grow small"><b style="color:var(--ink)">'+label+'</b></span><span class="small">'+r0(val)+' / '+r0(goal)+' '+unit+'</span></div><div class="bar"><i style="width:'+p+'%"></i></div></div>'}
function viewDiario(){const p=S.profile,c=calc(p,p.goal,p.delta,p.protChoice),d=diaryDay();
 const all=MEALS.flatMap(m=>d.meals[m[0]]||[]),t=totals(all),pct=Math.min(1,c.kcal?t.kcal/c.kcal:0),circ=2*Math.PI*64;
 const wpct=Math.min(100,c.water?d.water/c.water*100:0);
 let h=header('Olá, '+S.user.name.split(' ')[0]+' · '+GOALS[p.goal][0]);
 h+='<section class="card"><div class="ringwrap"><button class="ring" onclick="showAdd=!showAdd;render();if(showAdd)setTimeout(()=>document.getElementById(\'addform\').scrollIntoView({behavior:\'smooth\'}),50)" aria-label="Anel de calorias: toque para adicionar alimento"><svg width="150" height="150" viewBox="0 0 150 150"><circle cx="75" cy="75" r="64" fill="none" stroke="#E2E8F0" stroke-width="13"/><circle cx="75" cy="75" r="64" fill="none" stroke="#059669" stroke-width="13" stroke-linecap="round" stroke-dasharray="'+circ+'" stroke-dashoffset="'+(circ*(1-pct))+'"/></svg><span class="c"><b>'+r0(t.kcal)+'</b><span>de '+r0(c.kcal)+' kcal</span><span>toque para adicionar</span></span></button>'
 +'<div class="grow"><h2>Diário de hoje</h2><p class="mut">Restam <b>'+r0(Math.max(0,c.kcal-t.kcal))+' kcal</b> para sua meta de '+r0(c.kcal)+' kcal ('+GOALS[p.goal][0].toLowerCase()+').</p>'
 +macroBar('Proteína',t.prot,c.prot,'g')+macroBar('Carboidrato',t.carb,c.carb,'g')+macroBar('Gordura',t.fat,c.fat,'g')+'</div></div></section>';
 h+='<section class="waterbox" style="margin-bottom:14px"><div class="waterfill" style="height:'+wpct+'%"></div><div class="row"><div class="grow"><h3>'+ic('droplets')+' Água</h3><p class="mut" style="margin:0"><b>'+r0(d.water)+' ml</b> de '+r0(c.water)+' ml ('+r0(wpct)+'%)</p></div><span class="tag blue">35 ml/kg</span></div>'
 +'<div class="grid3" style="margin-top:12px"><button class="btn water sm" onclick="addWater(200)">+ 200 ml</button><button class="btn water sm" onclick="addWater(300)">+ 300 ml</button><button class="btn sec sm" onclick="addWater(-200)">− 200 ml</button></div></section>';
 h+='<section class="card"><h2>Refeições</h2><p class="mut">Toque em uma refeição para abrir. Elas começam recolhidas.</p>';
 for(const m of MEALS){const items=d.meals[m[0]]||[],mt=totals(items);
  h+='<details class="meal"><summary>'+ic(m[3])+' '+m[1]+' <span class="tag">'+r0(mt.kcal)+' kcal</span><span class="chev">'+ic('chevron-down')+'</span></summary><div class="mealbody">'
  +(items.length?items.map((i,ix)=>'<div class="item"><div class="grow"><b>'+esc(i.name)+'</b><div class="small">'+(i.grams?r0(i.grams)+' g · ':'')+'P '+r0(i.prot)+' g · C '+r0(i.carb)+' g · G '+r0(i.fat)+' g</div></div><b>'+r0(i.kcal)+' kcal</b><button class="iconbtn" aria-label="Remover" onclick="delFood(\''+m[0]+'\','+ix+')">'+ic('trash-2')+'</button></div>').join(''):'<p class="mut">Nada registrado ainda.</p>')
  +'<button class="btn sec sm" onclick="showAdd=true;render();setTimeout(()=>{document.getElementById(\'a-meal\').value=\''+m[0]+'\';document.getElementById(\'addform\').scrollIntoView({behavior:\'smooth\'})},50)">'+ic('plus')+' Adicionar em '+m[1].toLowerCase()+'</button></div></details>'}
 h+='</section>';
 if(showAdd){h+='<section class="card" id="addform"><h2>Adicionar alimento</h2>'+errBox()
  +'<label class="lab">Refeição</label><select id="a-meal">'+MEALS.map(m=>'<option value="'+m[0]+'">'+m[1]+'</option>').join('')+'</select>'
  +'<label class="lab">Alimento</label><select id="a-food">'+FOODS.filter(f=>allowed(f,S.plan.restrictions)).map(f=>'<option>'+esc(f[0])+'</option>').join('')+'</select>'
  +'<label class="lab">Quantidade (gramas)</label><input id="a-grams" type="number" inputmode="decimal" placeholder="Ex.: 150">'
  +'<button class="btn" style="margin-top:14px" onclick="addFood()">'+ic('plus')+' Adicionar ao diário</button>'
  +'<label class="lab">Ou registre manualmente</label><div class="grid2"><input id="a-name" type="text" placeholder="Nome do alimento"><input id="a-kcal" type="number" inputmode="decimal" placeholder="kcal"></div>'
  +'<button class="btn sec" style="margin-top:10px" onclick="addManual()">Adicionar manual</button></section>'}
 return h}
function addWater(ml){const d=diaryDay();d.water=Math.max(0,d.water+ml);save();render()}
function addFood(){const f=foodByName($('#a-food').value),g=+$('#a-grams').value,meal=$('#a-meal').value;
 if(!f||!(g>0))return fail('Informe a quantidade em gramas. Exemplo: 150.');
 diaryDay().meals[meal].push({name:f[0],grams:g,kcal:f[2]*g/100,prot:f[3]*g/100,carb:f[4]*g/100,fat:f[5]*g/100});err='';save();render()}
function addManual(){const n=$('#a-name').value.trim(),k=+$('#a-kcal').value,meal=$('#a-meal').value;
 if(!n||!(k>0))return fail('Informe o nome e as calorias do alimento manual.');
 diaryDay().meals[meal].push({name:n,grams:0,kcal:k,prot:0,carb:0,fat:0});err='';save();render()}
function delFood(meal,ix){diaryDay().meals[meal].splice(ix,1);save();render()}
/* ---------- Cardápio ---------- */
function chipList(kind,names){return '<div class="chips">'+names.map(n=>'<label class="chip"><input type="checkbox" '+(S.plan[kind].includes(n)?'checked':'')+' onchange="togglePlan(\''+kind+'\',\''+n.replace(/'/g,"\\'")+'\',this.checked)">'+esc(n)+'</label>').join('')+'</div>'}
function togglePlan(kind,name,on){const a=S.plan[kind];S.plan[kind]=on?[...new Set([...a,name])]:a.filter(x=>x!==name);save();render()}
function viewCardapio(){const p=S.profile,c=calc(p,p.goal,p.delta,p.protChoice);
 const visible=FOODS.filter(f=>allowed(f,S.plan.restrictions)).map(f=>f[0]);
 let h=header('Cardápio pela sua taxa: '+r0(c.kcal)+' kcal/dia');
 h+='<section class="card"><h2>Planejar cardápio</h2><p class="mut">Tudo começa em branco, nada pré-selecionado. Restrições só valem se você marcar. Depois marque o que você já tem em casa ou o que pode comprar, e gere o cardápio a partir disso.</p>'+errBox()
 +'<label class="lab">Restrições alimentares (só se marcar)</label><div class="chips">'+RESTR.map(r=>'<label class="chip"><input type="checkbox" '+(S.plan.restrictions.includes(r[0])?'checked':'')+' onchange="togglePlan(\'restrictions\',\''+r[0]+'\',this.checked)">'+r[1]+'</label>').join('')+'</div>'
 +'<label class="lab">O que eu já tenho em casa</label>'+chipList('have',visible)
 +'<label class="lab">O que eu posso comprar</label>'+chipList('buy',visible)
 +'<button class="btn sec" style="margin-top:14px" onclick="suggestCheap()">'+ic('sparkles')+' Usar sugestão econômica (marcar por mim)</button>'
 +'<div class="grid3" style="margin-top:10px"><button class="btn sm" onclick="genMenu(\'have\')">Gerar do que tenho</button><button class="btn sm" onclick="genMenu(\'buy\')">Gerar do que posso comprar</button><button class="btn sm" onclick="genMenu(\'both\')">Gerar dos dois</button></div></section>';
 if(S.plan.menu&&S.plan.menu.length){const all=S.plan.menu.flatMap(m=>m.items),t=totals(all);
  h+='<section class="card"><div class="row"><div class="grow"><h2>Seu cardápio do dia</h2><p class="mut">Total: <b>'+r0(t.kcal)+' kcal</b> de '+r0(c.kcal)+' kcal · proteína '+r0(t.prot)+' g · carboidrato '+r0(t.carb)+' g · gordura '+r0(t.fat)+' g · água '+r0(c.water)+' ml.</p></div><button class="btn sec sm" onclick="menuSeed++;genMenu(S.plan.mode||\'both\',true)">'+ic('refresh-cw')+' Variar</button></div>';
  S.plan.menu.forEach((m,mi)=>{const mt=totals(m.items);h+='<details class="meal" '+(mi===0?'open':'')+'><summary>'+ic(MEALS[mi][3])+' '+m.name+' <span class="tag">'+r0(mt.kcal)+' kcal</span><span class="chev">'+ic('chevron-down')+'</span></summary><div class="mealbody">'
   +m.items.map(i=>'<div class="item"><div class="grow"><b>'+esc(i.name)+'</b><div class="small">P '+r0(i.prot)+' g · C '+r0(i.carb)+' g · G '+r0(i.fat)+' g</div></div><span>'+r0(i.grams)+' g</span><b>'+r0(i.kcal)+' kcal</b></div>').join('')
   +'<button class="btn sec sm" onclick="menuToDiary('+mi+')">'+ic('plus')+' Lançar no diário</button></div></details>'});
  h+='</section>';
  const shop={};all.forEach(i=>{if(S.plan.mode==='have')return;if(S.plan.mode==='both'&&S.plan.have.includes(i.name)&&!S.plan.buy.includes(i.name))return;shop[i.name]=(shop[i.name]||0)+i.grams});
  h+='<section class="card"><h2>'+ic('shopping-cart')+' Lista de compras</h2>'+(Object.keys(shop).length?Object.keys(shop).sort().map(n=>'<label class="opt"><input type="checkbox" '+(S.plan.shopping[n]?'checked':'')+' onchange="S.plan.shopping[\''+n.replace(/'/g,"\\'")+'\']=this.checked;save()"><span><b>'+esc(n)+'</b><span>cerca de '+r0(shop[n])+' g para o dia (multiplique pelos dias da semana)</span></span></label>').join(''):'<p class="mut">Nada para comprar: o cardápio usa só o que você já tem.</p>')+'</section>'}
 return h}
function suggestCheap(){const base=['Ovo inteiro','Frango (peito)','Arroz branco cozido','Feijão carioca cozido','Aveia','Banana','Batata-doce cozida','Brócolis','Cenoura','Leite integral','Atum em lata','Mandioca cozida'];
 S.plan.buy=base.filter(n=>{const f=foodByName(n);return f&&allowed(f,S.plan.restrictions)});err='';save();render()}
function genMenu(mode,keep){const p=S.profile,c=calc(p,p.goal,p.delta,p.protChoice);
 let names=mode==='have'?S.plan.have:mode==='buy'?S.plan.buy:[...new Set([...S.plan.have,...S.plan.buy])];
 const pool=names.map(foodByName).filter(f=>f&&allowed(f,S.plan.restrictions));
 const byCat=cat=>pool.filter(f=>f[1]===cat);
 if(!byCat('proteina').length&&!byCat('laticinio').length)return fail('Marque pelo menos um alimento de proteína (frango, ovo, atum, soja...) em "tenho" ou "posso comprar".');
 if(!byCat('carboidrato').length)return fail('Marque pelo menos um carboidrato (arroz, aveia, batata...) em "tenho" ou "posso comprar".');
 const pick=(cats,seed)=>{let opts=cats.flatMap(byCat);if(!opts.length)opts=pool;return opts[(seed+menuSeed)%opts.length]};
 const portion=(f,kcal)=>{const cap=f[1]==='vegetal'?180:f[1]==='fruta'?150:400,g=Math.max(20,Math.min(cap,Math.round(kcal/f[2]*100/5)*5));return{name:f[0],grams:g,kcal:f[2]*g/100,prot:f[3]*g/100,carb:f[4]*g/100,fat:f[5]*g/100}};
 S.plan.menu=MEALS.map((m,i)=>{const target=c.kcal*m[2];let items;
  if(m[0]==='cafe')items=[portion(pick(['laticinio','proteina'],i),target*0.35),portion(pick(['carboidrato'],i+1),target*0.45),portion(pick(['fruta','gordura'],i+2),target*0.20)];
  else if(m[0]==='lanche')items=[portion(pick(['proteina','laticinio'],i+3),target*0.55),portion(pick(['fruta','carboidrato'],i+4),target*0.45)];
  else items=[portion(pick(['proteina'],i),target*0.38),portion(pick(['carboidrato'],i+1),target*0.42),portion(pick(['vegetal','fruta'],i+2),target*0.20)];
  return{name:m[1],key:m[0],items}});
 S.plan.mode=mode;S.plan.shopping={};err='';save();render();window.scrollTo(0,0)}
function menuToDiary(mi){const m=S.plan.menu[mi];diaryDay().meals[m.key].push(...m.items.map(i=>({...i})));save();tab='diario';render()}
