/* Recomposição Fitness v3.0.0 - parte A: base, cálculos e cadastro */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const r0=n=>Math.round(n), r1=n=>Math.round(n*10)/10;
const today=()=>new Date().toISOString().slice(0,10);
const KEY='recomposicao_fitness_v3';
let S; try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||typeof S!=='object')S={};
S.plan=S.plan||{restrictions:[],have:[],buy:[],menu:[],shopping:{}};
S.diary=S.diary||{}; S.history=S.history||[]; S.photos=S.photos||[]; S.workouts=S.workouts||[];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){alert('Espaço local cheio. Apague fotos antigas em Evolução.')}};
let tab='diario', step=1, err='', measureFocus='cintura', photoUnlocked=false, ghostA='', ghostB='';
let D={name:'',email:'',pass:'',pass2:'',sex:'',month:'',day:'',year:'',activity:'',weight:'',height:'',neck:'',waist:'',hip:'',goal:'',delta:'',protChoice:''};
const MONTHS=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const ACT=[[1.2,'Sedentária','Pouco ou nenhum exercício'],[1.375,'Leve','Exercício leve 1 a 3 dias por semana'],[1.55,'Moderada','Exercício moderado 3 a 5 dias por semana'],[1.725,'Intensa','Exercício intenso 6 a 7 dias por semana']];
const GOALS={recomposicao:['Recomposição corporal','Perder gordura e ganhar massa ao mesmo tempo','proteína à escolha: 1,6 ou 1,8 g/kg'],perder:['Perder peso','Déficit calórico com proteína alta para preservar massa','proteína 2,2 g/kg'],ganhar:['Ganhar massa','Superávit calórico para construir massa muscular','proteína 1,8 g/kg'],manter:['Manter o peso','Comer na manutenção, com macros equilibrados','GET · proteína 1,6 g/kg']};
const RESTR=[['lactose','Sem lactose'],['gluten','Sem glúten'],['vegetariana','Vegetariana'],['vegana','Vegana'],['ovo','Sem ovo'],['amendoim','Sem amendoim']];
const FOODS=[
['Frango (peito)','proteina',165,31,0,3.6,'carne'],['Carne moída magra','proteina',180,26,0,8,'carne'],['Ovo inteiro','proteina',143,13,1,10,'ovo'],['Atum em lata','proteina',132,28,0,1,'peixe'],['Sardinha','proteina',208,25,0,11,'peixe'],['Tilápia','proteina',128,26,0,2.7,'peixe'],['Soja cozida','proteina',173,17,10,9,''],['Lentilha cozida','proteina',116,9,20,0.4,''],['Grão-de-bico cozido','proteina',164,9,27,2.6,''],['Tofu','proteina',76,8,2,4.8,''],
['Arroz branco cozido','carboidrato',130,2.7,28,0.3,''],['Arroz integral cozido','carboidrato',124,2.6,26,1,''],['Batata-doce cozida','carboidrato',86,1.6,20,0.1,''],['Batata inglesa cozida','carboidrato',87,1.9,20,0.1,''],['Aveia','carboidrato',389,17,66,7,'gluten'],['Pão integral','carboidrato',247,13,41,4,'gluten'],['Macarrão cozido','carboidrato',158,6,31,0.9,'gluten'],['Mandioca cozida','carboidrato',160,1.4,38,0.3,''],['Feijão carioca cozido','carboidrato',76,4.8,14,0.5,''],['Tapioca (goma)','carboidrato',240,0.2,60,0,''],
['Banana','fruta',89,1.1,23,0.3,''],['Maçã','fruta',52,0.3,14,0.2,''],['Laranja','fruta',47,0.9,12,0.1,''],['Mamão','fruta',43,0.5,11,0.3,''],['Morango','fruta',32,0.7,8,0.3,''],
['Brócolis','vegetal',34,2.8,7,0.4,''],['Cenoura','vegetal',41,0.9,10,0.2,''],['Abobrinha','vegetal',17,1.2,3,0.3,''],['Alface e tomate','vegetal',15,1,3,0.2,''],['Couve refogada','vegetal',49,3,9,0.6,''],
['Leite integral','laticinio',61,3.2,5,3.3,'lactose'],['Iogurte natural','laticinio',63,3.5,4.7,3.3,'lactose'],['Queijo minas','laticinio',264,17,3,20,'lactose'],['Requeijão light','laticinio',180,9,4,14,'lactose'],
['Azeite de oliva','gordura',884,0,0,100,''],['Amendoim','gordura',567,26,16,49,'amendoim'],['Castanha-de-caju','gordura',553,18,30,44,''],['Abacate','gordura',160,2,9,15,'']];
const foodByName=n=>FOODS.find(f=>f[0]===n);
function allowed(f,restr){const t=f[6].split(' ');for(const r of restr||[]){if(r==='vegana'&&['carne','ovo','lactose','peixe'].some(x=>t.includes(x)))return false;if(r==='vegetariana'&&['carne','peixe'].some(x=>t.includes(x)))return false;if(t.includes(r))return false}return true}
function ageFrom(y,m,d){const n=new Date(),b=new Date(y,m-1,d);let a=n.getFullYear()-b.getFullYear();if(n<new Date(n.getFullYear(),m-1,d))a--;return a}
function calc(p,goal,delta,protChoice){const w=+p.weight,h=+p.height,age=p.age??ageFrom(p.year,p.month,p.day);
 const bmr=10*w+6.25*h-5*age+(p.sex==='masculino'?5:-161); const get=bmr*(+p.activity);
 const recDelta=(delta===''||delta===undefined||delta===null)?-200:+delta; const cfg={recomposicao:[recDelta,protChoice?+protChoice:(recDelta<0?1.8:1.6)],perder:[+(delta||-500),2.2],ganhar:[+(delta||300),1.8],manter:[0,1.6]}[goal||'manter'];
 const kcal=Math.max(1000,get+cfg[0]),prot=cfg[1]*w,fat=0.8*w,carb=Math.max(0,(kcal-prot*4-fat*9)/4);
 let bf=null;const neck=+p.neck,waist=+p.waist,hip=+p.hip;
 if(p.sex==='feminino'&&waist+hip-neck>0)bf=495/(1.29579-0.35004*Math.log10(waist+hip-neck)+0.22100*Math.log10(h))-450;
 if(p.sex==='masculino'&&waist-neck>0)bf=495/(1.0324-0.19077*Math.log10(waist-neck)+0.15456*Math.log10(h))-450;
 if(bf!==null&&(bf<2||bf>70))bf=null;
 return{age,bmr,get,kcal,prot,fat,carb,water:35*w,bf,delta:cfg[0],protPerKg:cfg[1]}}

/* Botao salvar fixo embaixo da tela, sempre visivel sem rolar */
setInterval(()=>{document.querySelectorAll('button').forEach(b=>{if(b.textContent.includes('Salvar e Calcular')&&!b.dataset.fixo){b.dataset.fixo='1';b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));width:min(640px,calc(100% - 32px));padding:14px 16px;z-index:60;box-shadow:0 8px 24px rgba(4,120,87,.35);border-radius:14px'}})},400);

/* Peso na mesma lateral das medidas + folha compacta com salvar visivel */
setInterval(()=>{const rot=[...document.querySelectorAll('label')].find(l=>l.textContent.trim()==='Peso atual');const pesc=[...document.querySelectorAll('label')].find(l=>l.textContent.includes('Pescoço'));if(!rot||!pesc||rot.dataset.lateral)return;let col=pesc;while(col&&!col.textContent.includes('Cintura'))col=col.parentElement;if(!col)return;let linha=rot;while(linha.parentElement&&!linha.parentElement.textContent.includes('Dica de medição')&&linha.parentElement!==col)linha=linha.parentElement;rot.dataset.lateral='1';linha.style.cssText='display:flex;align-items:center;gap:8px;border:1px solid #E2E8F0;border-radius:14px;padding:9px 12px;background:#fff;margin:0';rot.innerHTML='<span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:#059669;color:#fff;font-size:12px;font-weight:700;margin-right:2px">5</span>Peso atual';rot.style.cssText='font-weight:700;font-size:14px;white-space:nowrap';const inp=linha.querySelector('input');if(inp)inp.style.cssText='flex:1;min-width:0;height:36px;text-align:right';col.appendChild(linha);col.style.gap='8px';[...col.children].forEach(c=>{c.style.padding='9px 12px';c.querySelectorAll('p').forEach(p=>p.style.cssText='margin:3px 0 6px;font-size:12.5px;line-height:1.35');c.querySelectorAll('input').forEach(i=>i.style.height='36px')});const fig=document.querySelector('.silfig');if(fig)fig.style.width='190px';const h=document.querySelector('h2');if(h&&h.textContent.includes('Taxa de Gordura')){h.style.cssText='font-size:22px;margin:8px 0 4px';if(h.nextElementSibling)h.nextElementSibling.style.cssText='margin:0 0 8px;font-size:13.5px;line-height:1.4'}document.querySelectorAll('button').forEach(b=>{if(b.textContent.includes('Salvar e Calcular'))b.style.cssText='padding:12px;margin-top:8px';if(b.textContent.trim()==='Voltar')b.style.cssText='padding:9px;margin-top:6px'});[...document.querySelectorAll('div,p')].forEach(d=>{if(d.children.length===0&&d.textContent.includes('Dica de medição')){d.style.cssText='font-size:12.5px;line-height:1.4;padding:9px 12px;margin-top:8px'}})},400);

/* Recorte exato das silhuetas Gemini enviadas, sem redesenhar */
setInterval(()=>{document.querySelectorAll('svg[aria-label^="Silhueta"],img[alt^="Manequim"]').forEach(el=>{const ehSvg=el.tagName.toLowerCase()==='svg';const wrap=ehSvg?el.parentElement:el;const p=wrap.parentElement;if(!p||p.dataset.recorteGemini)return;p.dataset.recorteGemini='1';const mulher=/feminina|feminino/i.test(el.getAttribute('aria-label')||el.alt||'');const escala=p.clientWidth/(mulher?400:500);const d=document.createElement('div');d.style.cssText='position:absolute;inset:0;overflow:hidden;background:#fff';const im=document.createElement('img');im.src=mulher?'6132_0_o92n.jpg':'6136_2_55nw.jpg';im.alt=mulher?'Silhueta feminina Gemini':'Silhueta masculina Gemini';im.style.cssText='position:absolute;max-width:none;width:'+(1536*escala)+'px;left:'+(p.clientWidth/2-760*escala)+'px;top:'+(-660*escala)+'px';d.appendChild(im);const sb=document.createElement('div');sb.style.cssText='position:absolute;left:0;right:0;bottom:0;top:'+(970*escala)+'px;background:#F8FAFC';d.appendChild(sb);if(!mulher)['left','right'].forEach(lado=>{const s=document.createElement('div');s.style.cssText='position:absolute;top:0;bottom:0;width:13%;background:#fff;'+lado+':0';d.appendChild(s)});if(ehSvg){wrap.replaceWith(d)}else{p.querySelectorAll(':scope > div').forEach(x=>x.remove());el.replaceWith(d)}const pos=mulher?{'Medida 1':[829,841],'Medida 2':[819,1046],'Medida 3':[850,1138],'Medida 4':[635,707]}:{'Medida 1':[819,836],'Medida 2':[819,1045],'Medida 4':[635,717]};p.querySelectorAll('button[aria-label^="Medida"]').forEach(b=>{const q=pos[b.getAttribute('aria-label')];if(q){b.style.left=(p.clientWidth/2+(q[0]-760)*escala)+'px';b.style.top=((q[1]-660)*escala)+'px';b.style.transform='translate(-50%,-50%)';b.style.zIndex='3'}})})},400);

/* Silhueta Gemini limpa: so o sexo escolhido, sem nomes, so locais certos */
setInterval(()=>{document.querySelectorAll('img[alt^="Manequim"]').forEach(im=>{const p=im.parentElement;if(!p||p.dataset.silhuetaGemini)return;p.dataset.silhuetaGemini='1';const mulher=/feminino/i.test(im.alt);let ticks='';for(let y=28;y<=628;y+=20)ticks+='<path d="M18 '+y+'h10"/>';const corpo=mulher?'M88 104C72 110 60 118 56 132C50 160 48 210 50 255C51 285 54 305 58 312C64 318 68 310 68 295L66 220C66 200 68 185 72 175C70 205 74 235 78 252C72 275 66 295 68 320C70 370 74 430 76 475C77 530 78 575 80 602L68 622C64 630 72 636 84 635L92 634C96 634 96 626 94 618L92 600C90 540 90 460 94 385C96 365 98 355 100 350C102 355 104 365 106 385C110 460 110 540 108 600L106 618C104 626 104 634 108 634L116 635C128 636 136 630 132 622L120 602C122 575 123 530 124 475C126 430 130 370 132 320C134 295 128 275 122 252C126 235 130 205 128 175C132 185 134 200 134 220L132 295C132 310 136 318 142 312C146 305 149 285 150 255C152 210 150 160 144 132C140 118 128 110 112 104C106 112 94 112 88 104Z':'M86 104C64 108 50 116 46 132C40 165 40 220 44 260C46 290 50 308 56 312C62 316 66 308 66 292L64 215C64 195 68 180 72 172C72 205 74 238 78 258C74 280 70 298 72 322C74 375 76 435 78 478C79 532 80 578 82 602L70 622C66 630 74 636 86 635L92 634C96 634 96 626 94 618L92 600C90 540 90 460 94 385C96 365 98 355 100 350C102 355 104 365 106 385C110 460 110 540 108 600L106 618C104 626 104 634 108 634L114 635C126 636 134 630 130 622L118 602C120 578 121 532 122 478C124 435 126 375 128 322C130 298 126 280 122 258C126 238 128 205 128 172C132 180 136 195 136 215L134 292C134 308 138 316 144 312C150 308 154 290 156 260C160 220 160 165 154 132C150 116 136 108 114 104C108 112 92 112 86 104Z';const detalhe=mulher?'<path d="M72 178C80 192 92 192 98 182M128 178C120 192 108 192 102 182" fill="none"/>':'<path d="M68 178C82 190 118 190 132 178M100 205V245M82 225h36" fill="none"/>';const cintura=mulher?252:262;const d=document.createElement('div');d.style.cssText='position:absolute;inset:0;background:#F8FAFC';d.innerHTML='<svg viewBox="0 0 200 640" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-label="Silhueta '+(mulher?'feminina':'masculina')+'"><g stroke="#8fa9b8" stroke-width="1.4"><path d="M24 28V628" fill="none"/>'+ticks+'</g><ellipse cx="100" cy="52" rx="23" ry="38" fill="#eef3f6" stroke="#8fa9b8" stroke-width="2"/><path d="M89 82v26c0 10 22 10 22 0V82" fill="#eef3f6" stroke="#8fa9b8" stroke-width="2"/><path d="'+corpo+'" fill="#eef3f6" stroke="#8fa9b8" stroke-width="2" stroke-linejoin="round"/><g stroke="#a7bcc9" stroke-width="1.6">'+detalhe+'</g><g stroke="#159a6c" stroke-width="1.8" stroke-dasharray="5 4"><path d="M62 102H140"/><path d="M62 '+cintura+'H140"/>'+(mulher?'<path d="M62 305H140"/>':'')+'</g></svg>';p.querySelectorAll(':scope > div').forEach(x=>x.remove());im.replaceWith(d);const pos={'Medida 1':[57,16],'Medida 2':[57,mulher?39.5:41],'Medida 3':[57,47.5],'Medida 4':[12,4.5]};p.querySelectorAll('button[aria-label^="Medida"]').forEach(b=>{const q=pos[b.getAttribute('aria-label')];if(q){b.style.left=q[0]+'%';b.style.top=q[1]+'%';b.style.transform='translate(-50%,-50%)';b.style.zIndex='3'}})})},400);

/* Cobertura inferior feminino: esconde texto da imagem */
setInterval(()=>{document.querySelectorAll('img[alt^="Manequim feminino"]').forEach(im=>{const p=im.parentElement;if(p&&!p.querySelector('[data-bottomcover]')){const d=document.createElement('div');d.dataset.bottomcover='1';d.style.cssText='position:absolute;left:0;top:88%;width:100%;height:12%;background:#F8FAFC;z-index:1';p.appendChild(d)}})},400);
async function hash(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('rf3:'+t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const icons=()=>{if(window.lucide)lucide.createIcons()};
const ic=n=>'<i data-lucide="'+n+'"></i>';
function header(sub){return '<div class="top"><div class="logo">'+ic('activity')+'</div><div><h1>Recomposição Fitness</h1><p>'+esc(sub||'')+'</p></div><span class="ver">v3.0.0</span></div>'}
function stepsBar(){return '<div class="steps">'+[1,2,3,4,5].map(i=>'<i class="'+(i<=step?'on':'')+'"></i>').join('')+'</div>'}
function pwField(id,label,ph){return '<label class="lab" for="'+id+'">'+label+'</label><div class="pw"><input id="'+id+'" type="password" autocomplete="new-password" placeholder="'+ph+'"><button type="button" class="eye" aria-label="Mostrar ou ocultar a senha" onclick="togglePw(\''+id+'\',this)">'+ic('eye')+'</button></div>'}
function togglePw(id,btn){const i=document.getElementById(id);i.type=i.type==='password'?'text':'password';btn.innerHTML=ic(i.type==='password'?'eye':'eye-off');icons();i.focus()}
function errBox(){return err?'<div class="err">'+esc(err)+'</div>':''}
function viewOnboarding(){
 let h=header('Vamos montar seu plano, passo a passo')+stepsBar();
 if(step===1){h+='<section class="card"><h2>Criar sua conta</h2><p class="mut">Tudo começa em branco: nada vem pré-selecionado. Sua conta e seus dados ficam salvos neste aparelho.</p>'+errBox()
 +'<label class="lab">Nome</label><input id="f-name" type="text" autocomplete="name" placeholder="Seu nome" value="'+esc(D.name)+'">'
 +'<label class="lab">E-mail</label><input id="f-email" type="email" autocomplete="email" placeholder="voce@email.com" value="'+esc(D.email)+'">'
 +pwField('f-pass','Senha','Crie uma senha')+pwField('f-pass2','Confirmar a senha','Digite a senha de novo')
 +'<p class="small" style="margin:12px 0">O olhinho fica ao lado da senha: toque para mostrar ou ocultar.</p><button class="btn" onclick="next1()">Continuar '+ic('arrow-right')+'</button></section>'}
 if(step===2){const yrs=[];for(let y=new Date().getFullYear()-10;y>=new Date().getFullYear()-90;y--)yrs.push(y);
  const wheel=(kind,label,items,sel)=>'<div class="wheelbox"><b>'+label+'</b><div class="wheel" id="w-'+kind+'" onscroll="wheelScroll(this,\''+kind+'\')"><div class="wsp"></div><div class="witem'+(!sel?' sel':'')+'" data-v="">—</div>'+items.map(v=>'<div class="witem'+(String(sel)===String(v.v)?' sel':'')+'" data-v="'+v.v+'" onclick="wheelPick(\''+kind+'\','+v.v+')">'+v.t+'</div>').join('')+'<div class="wsp"></div></div></div>';
  h+='<section class="card"><h2>Seus dados</h2><p class="mut">Gire os seletores de mês, dia e ano da sua data de nascimento. A idade é calculada automaticamente.</p>'+errBox()
  +'<div class="wheels">'+wheel('month','Mês',MONTHS.map((m,i)=>({v:i+1,t:m})),D.month)+wheel('day','Dia',Array.from({length:31},(_,i)=>({v:i+1,t:i+1})),D.day)+wheel('year','Ano',yrs.map(y=>({v:y,t:y})),D.year)+'</div>'
  +'<p class="ok" id="agebox" style="'+(D.month&&D.day&&D.year?'':'display:none')+'">Idade: <b id="ageval">'+(D.month&&D.day&&D.year?ageFrom(+D.year,+D.month,+D.day)+' anos':'')+'</b></p>'
  +'<label class="lab">Sexo (para as fórmulas)</label>'+[['feminino','Feminino'],['masculino','Masculino']].map(o=>'<label class="opt"><input type="radio" name="sex" value="'+o[0]+'" '+(D.sex===o[0]?'checked':'')+'><span><b>'+o[1]+'</b></span></label>').join('')
  +'<label class="lab">Nível de atividade</label>'+ACT.map(a=>'<label class="opt"><input type="radio" name="act" value="'+a[0]+'" '+(String(D.activity)===String(a[0])?'checked':'')+'><span><b>'+a[1]+' · fator '+String(a[0]).replace('.',',')+'</b><span>'+a[2]+'</span></span></label>').join('')
  +'<div class="grid2" style="margin-top:14px"><button class="btn sec" onclick="goStep(1)">Voltar</button><button class="btn" onclick="next2()">Continuar</button></div></section>'}
 if(step===3){const dots=[['neck','Pescoço',50,21],['waist','Cintura',50,50],['hip','Quadril',50,62]];
  const how={neck:['Pescoço','Passe a fita logo abaixo do pomo de adão, sem apertar. Anote em centímetros.'],waist:['Cintura','Meça na altura do umbigo, com a barriga relaxada e depois de soltar o ar. Anote em centímetros.'],hip:['Quadril','Meça na parte mais larga do quadril e dos glúteos, com os pés juntos. Anote em centímetros.']};
  const key=measureFocus;
  h+='<section class="card"><h2>Suas medidas</h2><p class="mut">Logo no começo, para calcular sua taxa de gordura. Toque nos pontinhos da silhueta e coloque os centímetros de cada medida.</p>'+errBox()
  +'<div class="grid2"><div><label class="lab">Peso (kg)</label><input id="f-weight" type="number" inputmode="decimal" placeholder="Ex.: 65" value="'+esc(D.weight)+'"></div>'
  +'<div><label class="lab">Altura (cm)</label><input id="f-height" type="number" inputmode="decimal" placeholder="Ex.: 165" value="'+esc(D.height)+'"><p class="small">Preencha a altura em centímetros. Exemplo: quem tem 1,65 m preenche 165.</p></div></div>'
  +'<div class="sil" style="margin-top:14px"><div class="silfig"><svg viewBox="0 0 100 220" width="100%" aria-label="Silhueta do corpo"><circle cx="50" cy="18" r="13" fill="#E2E8F0"/><path d="M38 36 Q50 30 62 36 L66 78 Q64 96 60 108 L62 150 L58 205 L50 205 L47 140 L44 205 L36 205 L38 150 L40 108 Q36 96 34 78 Z" fill="#E2E8F0" stroke="#CBD5E1"/></svg>'
  +dots.map(d=>'<button type="button" class="dot '+(measureFocus===d[0]?'on':'')+(D[d[0]]?' done':'')+'" style="left:'+d[2]+'%;top:'+d[3]+'%" aria-label="Medir '+d[1]+'" onclick="focusMeasure(\''+d[0]+'\')"></button>').join('')+'</div>'
  +'<div class="grow"><div class="stat hl"><h3>'+ic('ruler')+' Como medir: '+how[key][0]+'</h3><p class="mut" style="margin:0">'+how[key][1]+'</p>'
  +'<label class="lab">'+how[key][0]+' (cm)</label><input id="f-'+key+'" type="number" inputmode="decimal" placeholder="Ex.: '+(key==='neck'?'34':key==='waist'?'75':'100')+'" value="'+esc(D[key])+'" oninput="D.'+key+'=this.value"></div>'
  +'<p class="small">Pescoço: '+(D.neck?esc(D.neck)+' cm':'a medir')+' · Cintura: '+(D.waist?esc(D.waist)+' cm':'a medir')+' · Quadril: '+(D.hip?esc(D.hip)+' cm':'a medir')+'</p></div></div>'
  +'<div class="grid2" style="margin-top:14px"><button class="btn sec" onclick="readMeasures();goStep(2)">Voltar</button><button class="btn" onclick="next3()">Ver meus resultados</button></div></section>'}
 if(step===4){const c=calc(D,'manter');h+='<section class="card"><h2>Seus resultados</h2><p class="mut">Antes de escolher o objetivo, veja seus números. As calorias e os macros abaixo são os de manutenção; eles se ajustam ao objetivo na próxima tela.</p>'
  +'<div class="grid2"><div class="stat hl"><div class="v">'+(c.bf===null?'—':r1(c.bf).toString().replace('.',',')+'%')+'</div><div class="k">Taxa de gordura corporal (método US Navy: pescoço, cintura, quadril e altura)</div></div>'
  +'<div class="stat"><div class="v">'+r0(c.bmr)+' kcal</div><div class="k">Taxa metabólica basal (Mifflin-St Jeor)</div></div>'
  +'<div class="stat"><div class="v">'+r0(c.get)+' kcal</div><div class="k">Gasto energético total por dia (basal × '+String(D.activity).replace('.',',')+')</div></div>'
  +'<div class="stat hl"><div class="v">'+r0(c.kcal)+' kcal</div><div class="k">Calorias de manutenção por dia</div></div></div>'
  +'<h3 style="margin-top:16px">Macros de manutenção</h3><div class="grid3"><div class="stat"><div class="v">'+r0(c.prot)+' g</div><div class="k">Proteína (1,6 g/kg)</div></div><div class="stat"><div class="v">'+r0(c.carb)+' g</div><div class="k">Carboidrato (restante)</div></div><div class="stat"><div class="v">'+r0(c.fat)+' g</div><div class="k">Gordura (0,8 g/kg)</div></div></div>'
  +'<div class="waterbox" style="margin-top:12px"><div class="waterfill" style="height:55%"></div><b>'+ic('droplets')+' Água: '+r0(c.water)+' ml por dia</b><p class="small" style="margin:4px 0 0">35 ml por quilo de peso corporal.</p></div>'
  +'<div class="grid2" style="margin-top:14px"><button class="btn sec" onclick="goStep(3)">Voltar</button><button class="btn" onclick="goStep(5)">Escolher meu objetivo</button></div></section>'}
 if(step===5){const c=D.goal?calc(D,D.goal,D.delta,D.protChoice):null;
  h+='<section class="card"><h2>Seu objetivo</h2><p class="mut">Escolha um dos quatro. Não há meta de peso geral: só quem quer perder ou ganhar escolhe um déficit ou superávit alcançável.</p>'+errBox()
  +Object.keys(GOALS).map(g=>'<label class="opt"><input type="radio" name="goal" value="'+g+'" '+(D.goal===g?'checked':'')+' onchange="D.goal=this.value;D.delta=\'\';render()"><span><b>'+GOALS[g][0]+'</b><span>'+GOALS[g][1]+' · '+GOALS[g][2]+'</span></span></label>').join('');
  if(D.goal==='recomposicao'){const rec=(D.delta===''||+D.delta<0);h+='<label class="lab">Calorias na recomposição</label>'+[[-200,'Com déficit calórico','GET − 200 kcal · proteína recomendada: 1,8 g/kg'],[0,'Sem déficit (manutenção)','GET · proteína recomendada: 1,6 g/kg']].map(o=>'<label class="opt"><input type="radio" name="delta" value="'+o[0]+'" '+(String(D.delta)===String(o[0])?'checked':'')+' onchange="D.delta=this.value;render()"><span><b>'+o[1]+'</b><span>'+o[2]+'</span></span></label>').join('')+'<label class="lab">Proteína na recomposição (você escolhe)</label><div class="note">Aviso: <b>1,8 g/kg protege mais o músculo, principalmente com déficit calórico.</b> Com 1,6 g/kg, a proteção muscular é menor.</div>'+[[1.8,'1,8 g/kg','Protege mais o músculo'+(rec?' · recomendado com déficit calórico':'')],[1.6,'1,6 g/kg','Proteína moderada'+(!rec?' · recomendado sem déficit/manutenção':'')]].map(o=>'<label class="opt"><input type="radio" name="prot" value="'+o[0]+'" '+(String(D.protChoice)===String(o[0])?'checked':'')+' onchange="D.protChoice=this.value;render()"><span><b>'+o[1]+'</b><span>'+o[2]+'</span></span></label>').join('')+'<p class="small">Se você não escolher, usamos o padrão recomendado: 1,8 g/kg com déficit calórico e 1,6 g/kg sem déficit/manutenção.</p>'}   if(D.goal==='perder')h+='<label class="lab">Déficit alcançável</label>'+[[-300,'Leve','−300 kcal/dia · cerca de 0,3 kg por semana'],[-500,'Recomendado','−500 kcal/dia · cerca de 0,5 kg por semana'],[-700,'Intenso','−700 kcal/dia · cerca de 0,7 kg por semana']].map(o=>'<label class="opt"><input type="radio" name="delta" value="'+o[0]+'" '+(String(D.delta)===String(o[0])?'checked':'')+' onchange="D.delta=this.value;render()"><span><b>'+o[1]+'</b><span>'+o[2]+'</span></span></label>').join('');
  if(D.goal==='ganhar')h+='<label class="lab">Superávit alcançável</label>'+[[200,'Leve','+200 kcal/dia'],[300,'Recomendado','+300 kcal/dia'],[500,'Intenso','+500 kcal/dia']].map(o=>'<label class="opt"><input type="radio" name="delta" value="'+o[0]+'" '+(String(D.delta)===String(o[0])?'checked':'')+' onchange="D.delta=this.value;render()"><span><b>'+o[1]+'</b><span>'+o[2]+'</span></span></label>').join('');
  if(c&&(D.goal==='recomposicao'||D.goal==='manter'||D.delta))h+='<div class="ok">Sua meta: <b>'+r0(c.kcal)+' kcal/dia</b> · proteína '+r0(c.prot)+' g ('+String(c.protPerKg).replace('.',',')+' g/kg) · carboidrato '+r0(c.carb)+' g · gordura '+r0(c.fat)+' g · água '+r0(c.water)+' ml.</div>';
  h+='<button class="btn" style="margin-top:12px" onclick="finishOnboarding(true)">'+ic('utensils')+' Planejar meu cardápio</button>'
  +'<div class="grid2" style="margin-top:10px"><button class="btn sec" onclick="goStep(4)">Voltar</button><button class="btn sec" onclick="finishOnboarding(false)">Ir para o diário</button></div></section>'}
 return h}
function goStep(n){step=n;err='';render();window.scrollTo(0,0)}
function fail(m){err=m;render()}
function next1(){D.name=$('#f-name').value.trim();D.email=$('#f-email').value.trim();D.pass=$('#f-pass').value;D.pass2=$('#f-pass2').value;
 if(!D.name)return fail('Informe seu nome.');if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(D.email))return fail('Informe um e-mail válido.');
 if(D.pass.length<6)return fail('A senha precisa ter pelo menos 6 caracteres.');if(D.pass!==D.pass2)return fail('As senhas não conferem. Digite a mesma senha duas vezes.');goStep(2)}
let wheelTimers={};
function wheelScroll(el,kind){clearTimeout(wheelTimers[kind]);wheelTimers[kind]=setTimeout(()=>{const items=[...el.querySelectorAll('.witem')];const i=Math.max(0,Math.min(items.length-1,Math.round(el.scrollTop/40)));items.forEach((x,j)=>x.classList.toggle('sel',j===i));D[kind]=items[i].dataset.v;const ok=D.month&&D.day&&D.year;const box=$('#agebox');if(box){box.style.display=ok?'':'none';if(ok)$('#ageval').textContent=ageFrom(+D.year,+D.month,+D.day)+' anos'}},90)}
function wheelPick(kind,v){const el=$('#w-'+kind);const items=[...el.querySelectorAll('.witem')];const i=items.findIndex(x=>String(x.dataset.v)===String(v));el.scrollTo({top:i*40,behavior:'smooth'})}
function next2(){const sex=document.querySelector('input[name=sex]:checked'),act=document.querySelector('input[name=act]:checked');
 if(!D.month||!D.day||!D.year)return fail('Gire os seletores e escolha mês, dia e ano de nascimento.');
 const d=new Date(+D.year,+D.month-1,+D.day);if(d.getMonth()!==+D.month-1)return fail('Essa data não existe. Confira o dia e o mês.');
 if(!sex)return fail('Selecione o sexo para as fórmulas.');if(!act)return fail('Selecione seu nível de atividade.');
 D.sex=sex.value;D.activity=act.value;goStep(3)}
function readMeasures(){const w=$('#f-weight'),h=$('#f-height');if(w)D.weight=w.value;if(h)D.height=h.value;const m=$('#f-'+measureFocus);if(m)D[measureFocus]=m.value}
function focusMeasure(k){readMeasures();measureFocus=k;render()}
function next3(){readMeasures();const w=+D.weight,h=+D.height;
 if(!(w>=30&&w<=350))return fail('Informe seu peso em quilos. Exemplo: 65.');
 if(!(h>=100&&h<=230))return fail('Informe sua altura em centímetros. Exemplo: quem tem 1,65 m preenche 165.');
 for(const k of['neck','waist','hip'])if(!(+D[k]>=15&&+D[k]<=250))return fail('Toque nos pontinhos da silhueta e preencha pescoço, cintura e quadril em centímetros.');
 goStep(4)}
async function finishOnboarding(plan){if(!D.goal)return fail('Escolha um objetivo.');
 if((D.goal==='perder'||D.goal==='ganhar')&&!D.delta)return fail('Escolha uma opção alcançável de '+(D.goal==='perder'?'déficit':'superávit')+'.');
 S.user={name:D.name,email:D.email,passHash:await hash(D.pass)};
 S.profile={sex:D.sex,month:+D.month,day:+D.day,year:+D.year,activity:+D.activity,weight:+D.weight,height:+D.height,neck:+D.neck,waist:+D.waist,hip:+D.hip,goal:D.goal,delta:D.goal==='recomposicao'?(D.delta===''?-200:+D.delta):(D.delta?+D.delta:''),protChoice:D.goal==='recomposicao'?(D.protChoice?+D.protChoice:((D.delta===''||+D.delta<0)?1.8:1.6)):''};
 S.history=[{date:today(),weight:+D.weight,waist:+D.waist,hip:+D.hip,neck:+D.neck}];
 S.plan={restrictions:[],have:[],buy:[],menu:[],shopping:{}};S.done=true;save();sessionStorage.setItem('rf_unlocked','1');
 tab=plan?'cardapio':'diario';err='';render();window.scrollTo(0,0)}

/* Terceira parte (web): medidas necessarias para as taxas, sem emoji. */
const _viewOnboardingBase=viewOnboarding;
function _semEmoji(s){return String(s).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu,'')}
function _campoMedida(k,label,help,ph){return '<div style="margin-top:14px"><label class="lab" for="f-'+k+'">'+label+'</label><input id="f-'+k+'" type="number" inputmode="decimal" step="0.1" placeholder="'+ph+'" value="'+esc(D[k]||'')+'"><p class="small" style="margin:6px 2px 0">'+help+'</p></div>'}
viewOnboarding=function(){
if(step!==3)return _semEmoji(_viewOnboardingBase()).replace('Escolher meu objetivo','Continuar para o objetivo');
const mulher=D.sex==='feminino';
const aviso=mulher?'Para calcular suas taxas, precisamos das suas medidas. A taxa de gordura corporal da mulher usa pescoço, cintura e quadril, junto com peso e altura. Preencha todos os campos abaixo.':'Para calcular suas taxas, precisamos das suas medidas. A taxa de gordura corporal do homem usa pescoço e cintura, junto com peso e altura. Preencha todos os campos abaixo.';
let h='<section class="card"><h2>Suas medidas</h2><p class="mut">Passo 3 de 5</p>'+errBox()
+'<div class="ok" role="alert" style="margin-top:12px"><b>Aviso:</b> '+aviso+' Sem essas medidas, as taxas da próxima tela não podem ser calculadas.</div>'
+'<img src="media-generation-manequins-feminino-e-masculino-0-5e0df74d-8058-4b32-8c01-bf7a169189ee.webp" alt="Manequim limpo, sem roupa, para mostrar onde medir pescoço, cintura'+(mulher?' e quadril':'')+'" style="display:block;width:100%;max-width:340px;height:auto;margin:16px auto 4px;border-radius:16px">'
+'<p class="small" style="text-align:center">Use o manequim como guia dos pontos de medida. Meça com fita métrica sobre a pele, com a fita reta e encostada no corpo, sem apertar e sem prender a respiração.</p>'
+'<div class="grid2">'
+_campoMedida('weight','Peso (kg)','Pese-se de preferência pela manhã, depois de ir ao banheiro e antes de comer. Exemplo: 65.','Ex.: 65')
+_campoMedida('height','Altura (cm)','Meça descalça ou descalço, encostado na parede, olhando para a frente. Quem tem 1,65 m preenche 165.','Ex.: 165')
+'</div>'
+_campoMedida('neck','Pescoço (cm)','Onde: ao redor do pescoço, logo abaixo do pomo de adão, na parte mais fina. Como: cabeça reta, ombros relaxados e fita reta, sem apertar.','Ex.: 34')
+_campoMedida('waist','Cintura (cm)',mulher?'Onde: na parte mais fina da cintura, entre as costelas e o umbigo. Como: fita reta ao redor do corpo, depois de soltar o ar normalmente, sem encolher a barriga.':'Onde: na altura do umbigo. Como: fita reta ao redor do corpo, depois de soltar o ar normalmente, sem encolher a barriga.','Ex.: 78');
if(mulher)h+=_campoMedida('hip','Quadril (cm)','Onde: na parte mais larga do quadril e do bumbum. Como: pés juntos e fita reta e horizontal ao redor dessa parte mais larga, sem apertar.','Ex.: 98');
h+='<div class="grid2" style="margin-top:18px"><button class="btn sec" onclick="readMeasures();goStep(2)">Voltar</button><button class="btn" onclick="next3()">Ver minhas taxas</button></div></section>';
return _semEmoji(h)};
readMeasures=function(){['weight','height','neck','waist','hip'].forEach(k=>{const el=$('#f-'+k);if(el)D[k]=el.value});if(D.sex!=='feminino')D.hip=''};
next3=function(){readMeasures();const w=+D.weight,h=+D.height;
if(!(w>=30&&w<=350))return fail('Informe seu peso em quilos. Exemplo: 65.');
if(!(h>=100&&h<=230))return fail('Informe sua altura em centímetros. Exemplo: quem tem 1,65 m preenche 165.');
const campos=D.sex==='feminino'?['neck','waist','hip']:['neck','waist'];
const nomes={neck:'o pescoço',waist:'a cintura',hip:'o quadril'};
for(const k of campos)if(!(+D[k]>=15&&+D[k]<=250))return fail('Preencha '+nomes[k]+' em centímetros para calcular a taxa de gordura corporal.');
goStep(4)};

/* Versao alternativa: cardzinho ao lado do manequim + campos embaixo. */
const _viewAltBase=viewOnboarding;
function _miniCard(k,n,label,help,unit){return '<div style="border:1px solid #BBF7D0;background:#F0FDF4;border-radius:12px;padding:8px"><label for="m-'+k+'" style="display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:800"><span style="background:#059669;color:#fff;border-radius:99px;width:18px;height:18px;display:inline-flex;align-items:center;justify-content:center;font-size:11px;flex:none">'+n+'</span>'+label+'</label><input id="m-'+k+'" type="number" inputmode="decimal" step="0.1" value="'+esc(D[k]||'')+'" oninput="var o=document.getElementById(\'f-'+k+'\');if(o)o.value=this.value" style="margin-top:6px;padding:8px;font-size:15px"><p style="margin:5px 0 0;font-size:11px;line-height:1.35;color:#475569">'+help+' ('+unit+')</p></div>'}
viewOnboarding=function(){let h=_viewAltBase();if(step!==3)return h;const mulher=D.sex==='feminino';
let cards=_miniCard('weight','P','Peso','Pela manhã, antes de comer','kg')+_miniCard('height','A','Altura','Descalça, na parede; 1,65 m = 165','cm')+_miniCard('neck','1','Pescoço','Logo abaixo do pomo de adão, parte mais fina','cm')+_miniCard('waist','2','Cintura',mulher?'Parte mais fina, entre costelas e umbigo':'Na altura do umbigo','cm');
if(mulher)cards+=_miniCard('hip','3','Quadril','Parte mais larga do quadril/bumbum, fita reta mais embaixo','cm');
h=h.replace(/<img [^>]*>/,function(img){return '<div style="display:flex;gap:10px;align-items:stretch;margin-top:14px"><div style="width:52%;flex:none">'+img.replace(/style="[^"]*"/,'style="display:block;width:100%;height:100%;object-fit:contain;background:#fff;border-radius:16px"')+'</div><div style="flex:1;display:flex;flex-direction:column;gap:8px;justify-content:space-between">'+cards+'</div></div>'});
['weight','height','neck','waist','hip'].forEach(k=>{h=h.replace('id="f-'+k+'"','id="f-'+k+'" oninput="var o=document.getElementById(\'m-'+k+'\');if(o)o.value=this.value"')});
return h};

/* Correcao: pontinhos clicaveis no manequim; painel embaixo explica e preenche. */
const _viewDotsBase=_viewAltBase;
const _medidaInfo={neck:{n:'1',t:'Pescoço (cm)',h:'Onde: ao redor do pescoço, logo abaixo do pomo de adão, na parte mais fina. Como: cabeça reta, ombros relaxados, fita reta e encostada, sem apertar.',ph:'Ex.: 34'},waist:{n:'2',t:'Cintura (cm)',h:'Onde: na parte mais fina da cintura, entre as costelas e o umbigo (homem: na altura do umbigo). Como: fita reta ao redor do corpo, depois de soltar o ar normalmente, sem encolher a barriga.',ph:'Ex.: 78'},hip:{n:'3',t:'Quadril (cm)',h:'Onde: na parte mais larga do quadril e do bumbum, com a fita mais embaixo. Como: pés juntos e fita reta e horizontal ao redor dessa parte mais larga, sem apertar.',ph:'Ex.: 98'}};
function selecionarMedida(k){const i=_medidaInfo[k];if(!i)return;const f=document.getElementById('f-'+k);const v=f?f.value:(D[k]||'');const p=document.getElementById('medida-painel');if(!p)return;p.innerHTML='<div style="display:flex;align-items:center;gap:8px"><span style="background:#059669;color:#fff;border-radius:99px;width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;font-weight:800;flex:none">'+i.n+'</span><b style="font-size:16px">'+i.t+'</b></div><p style="margin:8px 0;font-size:13.5px;line-height:1.45;color:#334155">'+i.h+'</p><label class="lab" for="p-'+k+'">Preencha aqui a medida da '+i.t.split(' ')[0].toLowerCase()+'</label><input id="p-'+k+'" type="number" inputmode="decimal" step="0.1" placeholder="'+i.ph+'" value="'+v+'" oninput="var o=document.getElementById(\'f-'+k+'\');if(o)o.value=this.value">';document.querySelectorAll('.ponto-medida').forEach(b=>{b.style.background=b.dataset.k===k?'#047857':'#059669';b.style.transform=b.dataset.k===k?'translate(-50%,-50%) scale(1.25)':'translate(-50%,-50%)'});const inp=document.getElementById('p-'+k);if(inp)inp.focus({preventScroll:true})}
function _ponto(k,x,y,label){return '<button type="button" class="ponto-medida" data-k="'+k+'" aria-label="Medir '+label+'" title="'+label+'" onclick="selecionarMedida(\''+k+'\')" style="position:absolute;left:'+x+'%;top:'+y+'%;transform:translate(-50%,-50%);width:28px;height:28px;border-radius:99px;border:3px solid #fff;background:#059669;color:#fff;font-weight:800;font-size:13px;box-shadow:0 2px 8px rgba(0,0,0,.35);cursor:pointer;padding:0">'+_medidaInfo[k].n+'</button>'}
viewOnboarding=function(){let h=_viewDotsBase();if(step!==3)return h;const mulher=D.sex==='feminino';
let pontos=_ponto('neck',37,29,'pescoço')+_ponto('waist',37,47,'cintura')+_ponto('neck',68,29,'pescoço')+_ponto('waist',68,47,'cintura');
if(mulher)pontos+=_ponto('hip',37,54,'quadril');
h=h.replace(/<img [^>]*>/,function(img){return '<div style="position:relative;width:100%;max-width:340px;margin:16px auto 4px">'+img.replace(/style="[^"]*"/,'style="display:block;width:100%;height:auto;border-radius:16px"')+pontos+'</div><p class="small" style="text-align:center;margin-top:8px"><b>Toque em um pontinho no manequim</b> (1 pescoço, 2 cintura'+(mulher?', 3 quadril':'')+') para ver embaixo como medir e preencher aquela medida.</p><div id="medida-painel" style="border:2px solid #059669;background:#F0FDF4;border-radius:16px;padding:14px;margin-top:10px"><b>Toque em um pontinho do manequim</b><p style="margin:6px 0 0;font-size:13.5px;color:#334155">Aqui embaixo vai aparecer a explicação de onde e como medir, com o espaço para preencher aquela medida.</p></div>'});
['neck','waist','hip'].forEach(k=>{h=h.replace('id="f-'+k+'"','id="f-'+k+'" oninput="var o=document.getElementById(\'p-'+k+'\');if(o)o.value=this.value"')});
return h};

/* Painel embaixo ja aberto e visivel (cintura); pontinho so destaca/troca. */
const _viewOpenBase=viewOnboarding;
viewOnboarding=function(){let h=_viewOpenBase();if(step!==3)return h;const i=_medidaInfo.waist;const aberto='<div style="display:flex;align-items:center;gap:8px"><span style="background:#059669;color:#fff;border-radius:99px;width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;font-weight:800;flex:none">2</span><b style="font-size:16px">Cintura (cm)</b></div><p style="margin:8px 0;font-size:13.5px;line-height:1.45;color:#334155">'+i.h+'</p><label class="lab" for="p-waist">Coloque aqui a medida da cintura</label><input id="p-waist" type="number" inputmode="decimal" step="0.1" placeholder="Ex.: 78" value="'+esc(D.waist||'')+'" oninput="var o=document.getElementById(\'f-waist\');if(o)o.value=this.value"><p style="margin:8px 0 0;font-size:12.5px;color:#475569">Este espaço já fica aberto para colocar a medida. Toque em outro pontinho no manequim para trocar a explicação e a medida.</p>';h=h.replace(/<div id="medida-painel"[^>]*>[\s\S]*?<\/div>/,function(m){return m.replace(/<b>Toque[\s\S]*$/,aberto+'</div>')});return h};

/* So um manequim: feminino ou masculino, nunca os dois. */
const _viewSexoBase=viewOnboarding;
viewOnboarding=function(){let h=_viewSexoBase();if(step!==3)return h;const mulher=D.sex==='feminino';
h=h.replace('position:relative;width:100%;max-width:340px;margin:16px auto 4px','position:relative;width:100%;max-width:300px;margin:16px auto 4px;overflow:hidden;border-radius:16px');
h=h.replace('display:block;width:100%;height:auto;border-radius:16px','display:block;width:200%;max-width:none;height:auto;border-radius:16px'+(mulher?'':';transform:translateX(-50%)'));
if(mulher){h=h.replace(/<button type="button" class="ponto-medida"[^>]*left:68%[^>]*>[0-9]<\/button>/g,'');h=h.split('left:37%').join('left:74%')}
else{h=h.replace(/<button type="button" class="ponto-medida"[^>]*left:37%[^>]*>[0-9]<\/button>/g,'');h=h.split('left:68%').join('left:36%')}
return h};

/* Terceira parte igual a referencia Gemini, adaptada ao celular. */
const _viewRefBase=viewOnboarding;
function trocarSexo(s){readMeasures();D.sex=s;if(s!=='feminino')D.hip='';goStep(3)}
function destacarMedida(k){document.querySelectorAll('.card-medida').forEach(c=>{c.style.borderColor=c.id==='card-'+k?'#059669':'#E2E8F0';c.style.boxShadow=c.id==='card-'+k?'0 0 0 2px #A7F3D0':'0 2px 10px rgba(15,23,42,.06)'});document.querySelectorAll('.ponto-medida').forEach(b=>{b.style.background=b.dataset.k===k?'#047857':'#10B981'});const i=document.getElementById('f-'+k);if(i)i.focus({preventScroll:true})}
function _cardRef(k,n,t,h,ex){return '<div class="card-medida" id="card-'+k+'" style="background:#fff;border:1.5px solid #E2E8F0;border-radius:16px;padding:10px 12px;box-shadow:0 2px 10px rgba(15,23,42,.06)"><div style="display:flex;align-items:center;gap:7px"><span style="background:#059669;color:#fff;border-radius:99px;width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:800;flex:none">'+n+'</span><label for="f-'+k+'" style="font-weight:800;font-size:15px">'+t+'</label></div><p style="margin:6px 0 8px;font-size:12px;line-height:1.4;color:#334155"><b>Como medir:</b> '+h+'</p><div style="position:relative"><input id="f-'+k+'" type="number" inputmode="decimal" step="0.1" placeholder="Ex: '+ex+'" value="'+esc(D[k]||'')+'" style="padding:9px 42px 9px 10px;font-size:15px;text-align:right"><span style="position:absolute;right:10px;top:50%;transform:translateY(-50%);color:#64748B;font-size:13px">cm</span></div></div>'}
function _pontoRef(k,n,x,y){return '<button type="button" class="ponto-medida" data-k="'+k+'" aria-label="Medida '+n+'" onclick="destacarMedida(\''+k+'\')" style="position:absolute;left:'+x+'%;top:'+y+'%;transform:translate(-50%,-50%);width:24px;height:24px;border-radius:99px;border:2.5px solid #fff;background:#10B981;color:#fff;font-weight:800;font-size:12px;box-shadow:0 2px 8px rgba(0,0,0,.3);cursor:pointer;padding:0;z-index:2">'+n+'</button>'}
viewOnboarding=function(){if(step!==3)return _viewRefBase();const mulher=D.sex!=='masculino';
const img=mulher?'<img src="silhueta-gemini.png" alt="Silhueta feminina" style="display:block;width:200%;max-width:none;height:100%;object-fit:cover;object-position:left center">':'<img src="silhueta-gemini.png" alt="Silhueta masculina" style="display:block;width:200%;max-width:none;height:100%;object-fit:cover;object-position:right center;transform:translateX(-50%)">';
let cards=_cardRef('neck','1','Pescoço','Logo abaixo da proeminência laríngea (pomo de adão), fita inclinada.','32.5')+_cardRef('waist','2','Cintura',mulher?'Menor circunferência abdominal, geralmente acima do umbigo.':'Na altura do umbigo, sem encolher a barriga.','73.5');
if(mulher)cards+=_cardRef('hip','3','Quadril','Parte de maior circunferência dos glúteos, fita paralela ao chão.','101.5');
cards+=_cardRef('height','4','Altura','Descalço(a), costas e calcanhares encostados na parede, olhando em frente.','165');
const tog=s=>'<button type="button" onclick="trocarSexo(\''+s+'\')" style="flex:1;border:0;border-radius:99px;padding:9px;font-weight:800;font-size:14px;cursor:pointer;background:'+((mulher===(s==='feminino'))?'#059669':'transparent')+';color:'+((mulher===(s==='feminino'))?'#fff':'#475569')+'">'+(s==='feminino'?'Feminino':'Masculino')+'</button>';
return '<section class="card" style="padding:18px 16px">'
+'<div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:#64748B"><span>Passo 3 de 4</span><span>Medidas Corporais</span></div>'
+'<div style="height:6px;background:#E2E8F0;border-radius:99px;margin:8px 0 16px;overflow:hidden"><div style="width:75%;height:100%;background:#059669;border-radius:99px"></div></div>'
+errBox()
+'<h2 style="margin:0;font-size:23px;line-height:1.2">Medidas para Taxa de Gordura</h2>'
+'<p style="margin:8px 0 14px;font-size:14px;line-height:1.5;color:#334155">Para calcular sua taxa de gordura corporal com precisão, precisamos de algumas medidas. Use uma fita métrica flexível.</p>'
+'<div style="display:flex;background:#F1F5F9;border-radius:99px;padding:4px;margin-bottom:14px">'+tog('feminino')+tog('masculino')+'</div>'
+'<div style="display:flex;gap:10px;align-items:stretch">'
+'<div style="position:relative;width:36%;flex:none;background:#F8FAFC;border-radius:16px;overflow:hidden;min-height:430px">'+img+_pontoRef('neck','1',58,16)+_pontoRef('waist','2',58,38)+(mulher?_pontoRef('hip','3',58,45):'')+_pontoRef('height','4',82,93)+'</div>'
+'<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:10px;justify-content:space-between">'+cards+'</div></div>'
+'<div style="display:flex;align-items:center;gap:10px;margin-top:12px"><label class="lab" for="f-weight" style="margin:0;flex:none">Peso atual</label><div style="position:relative;flex:1"><input id="f-weight" type="number" inputmode="decimal" step="0.1" placeholder="Ex: 65" value="'+esc(D.weight||'')+'" style="padding:9px 42px 9px 10px;text-align:right"><span style="position:absolute;right:10px;top:50%;transform:translateY(-50%);color:#64748B;font-size:13px">kg</span></div></div>'
+'<div style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:14px;padding:12px 14px;margin-top:12px;font-size:13.5px;line-height:1.5"><b>Dica de medição:</b> Use fita métrica flexível. Para decimais, digite com vírgula ou ponto (ex: 73,5 cm). Não encolha a barriga.</div>'
+'<button class="btn" style="width:100%;margin-top:14px;padding:15px;font-size:16px" onclick="next3()">Salvar e Calcular Resultados</button>'
+'<button class="btn sec" style="width:100%;margin-top:8px" onclick="readMeasures();goStep(2)">Voltar</button></section>'};

/* So marcas da taxa de gordura; aba do outro sexo travada. */
const _viewLimpoBase=viewOnboarding;
function _silhuetaLimpa(mulher){const ombro=mulher?58:46,quadril=mulher?62:54;return '<svg viewBox="0 0 200 520" role="img" aria-label="Silhueta '+(mulher?'feminina':'masculina')+'" style="display:block;width:100%;height:100%" fill="#E8EEF3" stroke="#94A3B8" stroke-width="2"><circle cx="100" cy="42" r="27"/><rect x="88" y="64" width="24" height="24" rx="8"/><path d="M'+ombro+',92 Q100,78 '+(200-ombro)+',92 L'+(100+quadril-18)+',205 Q100,222 '+(100-quadril+18)+',205 Z"/><rect x="'+(ombro-18)+'" y="98" width="19" height="155" rx="9" transform="rotate(7 '+(ombro-8)+' 100)"/><rect x="'+(200-ombro-1)+'" y="98" width="19" height="155" rx="9" transform="rotate(-7 '+(200-ombro+8)+' 100)"/><rect x="68" y="212" width="26" height="255" rx="12"/><rect x="106" y="212" width="26" height="255" rx="12"/><ellipse cx="78" cy="478" rx="18" ry="8"/><ellipse cx="122" cy="478" rx="18" ry="8"/></svg>'}
viewOnboarding=function(){let h=_viewLimpoBase();if(step!==3)return h;const mulher=D.sex!=='masculino';
h=h.replace(/<img src="silhueta-gemini\.png"[^>]*>/,_silhuetaLimpa(mulher));
const outro=mulher?'masculino':'feminino';
h=h.replace('onclick="trocarSexo(\''+outro+'\')"','disabled aria-disabled="true" title="Sexo escolhido na segunda parte"');
h=h.replace('cursor:pointer;background:transparent','cursor:not-allowed;opacity:.45;background:transparent');
return h};

/* Manequim bonitinho anterior, recortado so no sexo escolhido. */
const _viewBonitoBase=viewOnboarding;
viewOnboarding=function(){let h=_viewBonitoBase();if(step!==3)return h;const mulher=D.sex!=='masculino';
const img='<img src="media-generation-manequins-feminino-e-masculino-0-5e0df74d-8058-4b32-8c01-bf7a169189ee.webp" alt="Manequim '+(mulher?'feminino':'masculino')+'" style="display:block;width:380%;max-width:none;height:auto;transform:translate('+(mulher?'-23.8%':'-54.7%')+',-7%)">';
h=h.replace(/<svg viewBox="0 0 200 520"[\s\S]*?<\/svg>/,img);
const x='58%';
h=h.split('left:58%;top:16%').join('left:'+x+';top:29%');
h=h.split('left:58%;top:38%').join('left:'+x+';top:47%');
h=h.split('left:58%;top:45%').join('left:'+x+';top:54%');
return h};

/* Sem nomes escritos: cobrir textos da imagem, so pontinhos. */
const _viewSemNomeBase=viewOnboarding;
viewOnboarding=function(){let h=_viewSemNomeBase();if(step!==3)return h;
const patches='<div style="position:absolute;left:0;top:0;width:100%;height:21%;background:#F8FAFC;z-index:1"></div><div style="position:absolute;left:0;top:21%;width:36%;height:52%;background:#F8FAFC;z-index:1"></div><div style="position:absolute;right:0;top:21%;width:18%;height:52%;background:#F8FAFC;z-index:1"></div>';
h=h.replace(/(<img src="media-generation-manequins[^"]*"[^>]*>)/,'$1'+patches);
h=h.split('top:29%').join('top:38%');h=h.split('top:47%').join('top:63%');h=h.split('top:54%').join('top:70%');
return h};

/* Zoom menor: manequim inteiro, nomes cobertos. */
const _viewZoomBase=viewOnboarding;
viewOnboarding=function(){let h=_viewZoomBase();if(step!==3)return h;const mulher=D.sex!=='masculino';
h=h.replace(/width:380%;max-width:none;height:auto;transform:translate\([^)]*\)/,'width:260%;max-width:none;height:auto;transform:translate('+(mulher?'-11%':'-48.5%')+',-4%)');
h=h.replace('height:21%','height:17%');h=h.replace('top:21%;width:36%;height:52%','top:17%;width:38%;height:52%');h=h.replace('top:21%;width:18%;height:52%','top:14%;width:'+(mulher?18:10)+'%;height:52%');
h=h.split('top:38%').join('top:28%');h=h.split('top:63%').join('top:45%');h=h.split('top:70%').join('top:51%');
return h};
