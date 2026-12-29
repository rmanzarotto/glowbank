'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],R=document.documentElement,app=$('#app'),apar=$('#aparelho');
const Q=new URLSearchParams(location.hash.slice(1)),ALTO=Q.has('alto'),cel=matchMedia('(max-width:767px),(max-width:960px) and (max-height:500px)'),calmoSis=matchMedia('(prefers-reduced-motion:reduce)');
const calmo=()=>S.calmo||calmoSis.matches||ALTO;
const E={tela:null,hist:[],veu:null,i:0};
const RAIZ=['home','cartoes','pix','guardar','menu'];
const NOME={};for(const g in GRUPOS)Object.assign(NOME,GRUPOS[g]);
const voz=t=>{const v=$('#voz');v.textContent='';setTimeout(()=>v.textContent=t.replace(/\u00a0/g,' '),40)};
const treme=(ms=8)=>{try{if(!S.calmo)navigator.vibrate?.(ms)}catch(e){}};
const html=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
/* o voltar do aparelho anda junto com o app: cada passo possível é uma entrada no histórico, nem mais nem menos */
const fundura=()=>(E.veu?1:0)+E.hist.length+(E.tela==='perfil-inv'&&S.resp.length<3?S.resp.length:0)+(E.tela==='cad-doc'?S.cadPasso:0)+(!E.hist.length&&E.tela!==(S.logado?'home':'abertura')?1:0);
const sinc=()=>{if(ALTO||E.pend)return;E.pend=1;queueMicrotask(()=>{E.pend=0;if(E.anda||!E.tela)return;const n=fundura();try{if(n>E.i)while(E.i<n)history.pushState({g:++E.i},'');else if(n<E.i){const d=n-E.i;E.i=n;E.anda=setTimeout(()=>{E.anda=0;sinc()},600);history.go(d)}}catch(e){}})};
/* a faixa do navegador segue a cor da tela */
const faixa=()=>{const t=cx();if(!t)return;const cima=$('.rola>.noite',t)||t;$('meta[name=theme-color]').content=getComputedStyle(cima).backgroundColor;document.body.style.backgroundColor=cel.matches?getComputedStyle(t).backgroundColor:''};
const cx=()=>$('.tela:not(.saindo)',app);

/* atualiza a tela sem recriar o que não mudou: é o que deixa barras, chaves e metades se moverem */
function morph(a,b){
 /* peÃ§a com gesto prÃ³prio nunca vira outra peÃ§a: os ouvidos ficariam presos no elemento errado */
 const gesto=n=>n.nodeType===1?["gira","puxa","plx","troca"].map(k=>k in n.dataset).join():"";
 if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName||gesto(a)!==gesto(b)||(a.nodeType===1&&a.dataset.k!==b.dataset.k)){a.replaceWith(b);return}
 if(a.nodeType===3){if(a.data!==b.data)a.data=b.data;return}
 if(a.nodeName==='svg'){if(a.dataset.ic!==b.dataset.ic||a.dataset.arte!==b.dataset.arte||a.dataset.qr)a.replaceWith(b);return}
 const foco=a===document.activeElement;
 for(const t of [...a.attributes])if(!b.hasAttribute(t.name))a.removeAttribute(t.name);
 for(const t of b.attributes)if(a.getAttribute(t.name)!==t.value)a.setAttribute(t.name,t.value);
 if(a.nodeName==='INPUT'){if(!foco&&a.value!==b.value)a.value=b.value;return}
 const x=[...a.childNodes],y=[...b.childNodes];
 if([...x,...y].some(n=>n.dataset?.k)){
  const m=new Map(x.filter(n=>n.dataset?.k).map(n=>[n.dataset.k,n])),fica=new Set();let ant=null;
  for(const n of y){const v=n.dataset?.k&&m.get(n.dataset.k);let e=n;if(v){morph(v,n);e=v}fica.add(e);if(ant)ant.after(e);else a.prepend(e);ant=e}
  [...a.childNodes].forEach(n=>fica.has(n)||n.remove());return}
 y.forEach((n,i)=>x[i]?morph(x[i],n):a.append(n));x.slice(y.length).forEach(n=>n.remove());
}
function conta(el,de,ate){
 if(calmo()||de===ate)return;const t0=performance.now(),d=650;
 el.classList.add('contando');(function q(t){const k=Math.min(1,Math.max(0,(t-t0)/d)),e=1-Math.pow(1-k,4);if(k<1&&el.isConnected&&+el.dataset.num===ate){el.textContent=rs(de+(ate-de)*e);requestAnimationFrame(q)}else{el.classList.remove('contando');if(S.ver)el.textContent=rs(+el.dataset.num)}})(t0);
}
function pinta(){
 const t=cx();if(!t)return;const antes=$$('[data-num]',t).map(e=>+e.dataset.num);
 const n=html(T[E.tela]());for(const c of t.classList)if(/^(entra-|sobe|esmaece|chega)/.test(c))n.classList.add(c);
 morph(t,n);$$('[data-num]',cx()).forEach((e,i)=>{if(antes[i]!==undefined&&antes[i]!==+e.dataset.num)conta(e,antes[i],+e.dataset.num)});monta(cx(),true);guarda();sinc();faixa();
}
function guarda(){try{sessionStorage.glow=JSON.stringify({S,tela:E.tela,hist:E.hist})}catch(e){}}
function modo(){
 apar.dataset.tema=S.tema;for(const e of [app,document.body])e.dataset.conta=S.conta;app.style.setProperty('--zt',S.texto);
 $$('#painel [data-tema]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tema===S.tema));$$('#painel [data-conta]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.conta===S.conta));
 $('#logo-painel').innerHTML='<div class="noite">'+marca(26,'tinta')+'</div>';guarda();
}
const ANIMA={dir:['entra-dir','sai-esq'],esq:['entra-esq','sai-dir'],aba:['esmaece','vai-se'],sobe:['sobe',''],surge:['esmaece','vai-se']};
function vai(n,como='dir',{semHist}={}){
 if(!T[n])return;fecha(true);const v=cx();
 if(como!=="esq"&&n!==E.tela){if(n==="menu")S.q2="";if(n==="pix")S.q="";if(n==="extrato"){S.busca="";S.filtro="Tudo"}}
if(E.tela===n&&v){pinta();return}
 if(v&&E.tela&&!semHist)E.hist.push(E.tela);
 if(RAIZ.includes(n)&&(n==='home'||como==='aba'))E.hist=n==='home'?[]:['home'];
 E.tela=n;const t=html(T[n]()),abaA=v&&$('.trilho',v)?.style.left;
 $$('.tela.saindo',app).forEach(x=>x.remove());app.append(t);
 if(v&&!calmo()){
  const[a,b]=ANIMA[como];t.classList.add(a);if(como==='aba'||como==='surge')t.classList.add('chega');
  v.classList.add('saindo');if(b)v.classList.add(b);v.inert=true;
  setTimeout(()=>{v.remove();t.classList.remove(a)},como==='esq'?330:460);setTimeout(()=>t.classList.remove('chega'),900);
  const tr=$('.trilho',t);if(tr&&abaA){const f=tr.style.left;tr.style.left=abaA;tr.getBoundingClientRect();requestAnimationFrame(()=>tr.style.left=f)}
 }else v?.remove();
 monta(t);guarda();$('#ir').value=n;voz(NOME[n]||'');
 sinc();faixa();if(!ALTO&&v){t.tabIndex=-1;t.focus({preventScroll:true})}
}
function volta(){
 if(E.veu)return fecha();if(E.enviando)return sinc();if(E.tela==='perfil-inv'&&S.resp.length&&S.resp.length<3)return F.respVolta();if(E.tela==='cad-doc'&&S.cadPasso){S.cadPasso--;return pinta()}
 const n=E.hist.pop();
 if(n)vai(n,'esq',{semHist:true});else if(S.logado){if(E.tela!=='home')vai('home','esq',{semHist:true})}else if(E.tela!=='abertura')vai('abertura','esq',{semHist:true});
}
/* folha por cima da tela */
function folha(t,h){
 fecha(true);const v=html(`<div class="veu" role="dialog" aria-modal="true" aria-label="${t}"><div class="folha bg-papel" tabindex="-1"><i class="puxador bg-contorno"></i><div class="x entre"><h2 class="t-titulo c-tinta">${t}</h2>${b44('x','Fechar',{do:'fecha'})}</div>${h}</div></div>`);
 E.antes=document.activeElement;app.append(v);E.veu=v;cx().inert=true;const f=$('.folha',v);f.focus({preventScroll:true});monta(v,true);sinc();
 v.addEventListener('click',e=>{if(e.target===v)fecha()});let y0=null;
 f.addEventListener('pointerdown',e=>{if(f.scrollTop<=0&&!e.target.closest('button,input'))y0=e.clientY});
 f.addEventListener('pointermove',e=>{if(y0!==null){f.style.animation='none';f.style.transform=`translateY(${Math.max(0,e.clientY-y0)}px)`}});
 const fim=e=>{if(y0===null)return;const d=e.clientY-y0;y0=null;if(d>90)fecha();else{f.style.transition='transform .3s var(--mola)';f.style.transform=''}};
 f.addEventListener('pointerup',fim);f.addEventListener('pointercancel',fim);
}
function fecha(ja){
 const v=E.veu;if(!v)return;E.veu=null;sinc();const t=cx();if(t)t.inert=false;
 if(ja||calmo())v.remove();else{v.classList.add('fecha');const f=$('.folha',v);if(f.style.transform){f.style.transition='transform .2s';f.style.transform='translateY(100%)'}setTimeout(()=>v.remove(),210)}
 if(E.antes?.isConnected)E.antes.focus({preventScroll:true});
}
const erro=(id,t)=>{
 const e=$(`[data-erro="${id}"]`),i=$(`[data-in="${id}"]`)?.closest('.campo');if(e){e.textContent=t||'';e.style.display=t?'block':'none'}
 if(i){i.classList.toggle('bd-erro',!!t);i.classList.toggle('bd-contorno',!t);if(t&&!calmo()){i.classList.remove('treme');void i.offsetWidth;i.classList.add('treme')}}return !t};
const clarao=()=>{if(calmo())return;const c=html('<i class="clarao"></i>');app.append(c);setTimeout(()=>c.remove(),720)};
const feito=(t,s,o='marca',b)=>{S.feito={t,s,o,b};treme([10,40,14]);clarao();vai('feito','surge');E.hist=[]};
const cent=v=>Math.round(v*100)/100;
const novoMov=m=>S.mov.unshift({id:'n'+Date.now(),q:'Hoje',h:'8h47',...m});
const tiraDest=id=>{S.destinos=S.destinos.filter(d=>d.id!==id)};
const salta=s=>{const e=$(s,app);if(e&&!calmo())e.animate([{transform:'scale(1.045)'},{transform:'scale(1)'}],{duration:220,easing:'cubic-bezier(.2,1.25,.35,1)'})};
const troca=(s,t)=>{const e=$(s,app);if(!e)return;const o=e.textContent;e.textContent=t;voz(t);setTimeout(()=>{if(e.isConnected&&e.textContent===t)e.textContent=o},1700)};
const gira=g=>$('.cena',cx())?.style.setProperty('--ry',g+'deg');
const passa=d=>{const t=cx(),n=html(T[E.tela]());t.replaceWith(n);if(!calmo())$('.rola',n).animate([{transform:`translateX(${60*d}px)`,opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.16,.9,.25,1)'});monta(n);guarda();sinc()};
const fimChat=()=>{const r=$('.rola',cx());r&&r.scrollTo({top:99999,behavior:calmo()?'auto':'smooth'})};
const digita=(v,k)=>{const c=Math.round(v*100),n=k==='x'?Math.floor(c/10):+(String(c)+k);if(n>9999999){treme(30);return v}treme(5);return n/100};
const mascara={cpf:v=>v.replace(/\D/g,'').slice(0,11).replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d{1,2})$/,'$1-$2'),cel:v=>v.replace(/\D/g,'').slice(0,11).replace(/^(\d{2})(\d)/,'($1) $2').replace(/^(\(\d{2}\) \d)(\d{4})(\d)/,'$1 $2-$3')};
const cpfOk=c=>{c=c.replace(/\D/g,'');if(c.length!==11||/^(\d)\1+$/.test(c))return false;for(const n of[9,10]){let s=0;for(let i=0;i<n;i++)s+=c[i]*(n+1-i);if((s*10%11)%10!=c[n])return false}return true};
const ASK=['Posso gastar R$ 200?','Quanto gastei com mercado?','Falar com uma pessoa'];

/* o que cada toque faz */
const F={
 volta:()=>volta(),
 fecha:()=>fecha(),
 inicio:()=>{E.hist=[];vai('home','surge',{semHist:true})},
 entra:()=>{S.logado=true;clarao();E.hist=[];vai('home','surge',{semHist:true})},
 digital:()=>{if(!S.seguro.digital)return FOLHAS.senha();treme(20);const e=$('#dg');if(e)e.style.gap='0px';voz('Digital reconhecida');setTimeout(F.entra,calmo()?50:380)},
 senha:k=>{E.pin=k==='x'?E.pin.slice(0,-1):(E.pin+k).slice(0,4);$$('.pino',E.veu).forEach((d,i)=>{d.classList.toggle('bg-tinta',i<E.pin.length);d.classList.toggle('bg-folha2',i>=E.pin.length)});if(E.pin.length===4){E.pin='';setTimeout(F.entra,200)}},
 cadDados:()=>{const c=S.cad,a=erro('n',c.n.trim().split(/\s+/).length<2?'Escreva nome e sobrenome':''),b=erro('cpf',cpfOk(c.cpf)?'':c.cpf.replace(/\D/g,'').length<11?'O CPF tem 11 números':'Confira os números do CPF'),d=erro('cel',c.cel.replace(/\D/g,'').length<11?'Inclua o DDD e os 9 números':'');if(a&&b&&d)vai('cad-doc');else treme(30)},
 cadExemplo:()=>{S.cad={n:'Mariana Souza',cpf:'529.982.247-25',cel:'(11) 9 9120-4821'};pinta();['n','cpf','cel'].forEach(k=>erro(k,''))},
 docFoto:()=>{clarao();S.cadPasso++;pinta()},docRefaz:()=>{S.cadPasso=0;pinta()},cadFim:()=>{clarao();vai('cad-pronta','surge')},
 conta:k=>{S.conta=k;modo();treme();pinta();const c=$('.cartao',cx());if(c&&!calmo())c.animate([{transform:'rotateX(8deg) rotateY(156deg)'},{transform:'rotateX(8deg) rotateY(-24deg)'}],{duration:800,easing:'cubic-bezier(.16,.9,.25,1)'});voz('Conta '+CONTAS[k].n)},
 ficaConta:()=>feito('Sua conta agora é '+CONTAS[S.conta].n,CONTAS[S.conta].t+'. O cartão novo chega em até 8 dias, e o atual funciona até lá.','cartoes2'),
 veConta:k=>{fecha(true);S.conta=k;modo();vai('cad-conta')},
 olho:()=>{S.ver=!S.ver;pinta();voz(S.ver?'Valores visíveis':'Valores escondidos')},
 rede:()=>{S.semRede=false;const n=html(T['home-carregando']());cx().replaceWith(n);setTimeout(()=>{if(E.tela==='home'&&n.isConnected){n.replaceWith(html(T.home()));monta(cx())}},900)},
 verMov:id=>{S.mv=id;vai('transacao')},verMeta:id=>{S.meta=id;vai('meta')},verProd:id=>{S.prod=id;S.apl=Math.max(S.apl,160);vai('produto')},
 filtro:f=>{S.filtro=f;pinta()},limpaFiltro:()=>{S.filtro='Tudo';S.busca='';pinta()},mercado:()=>{vai("extrato");S.busca="mercado";pinta()},
 racharMov:id=>{S.rachar.v=Math.abs(S.mov.find(m=>m.id===id).v);vai('rachar')},
 contesta:id=>{const m=id==='novo'?S.mov[0]:S.mov.find(x=>x.id===id);S.disp={v:Math.abs(m.v),n:m.n};S.risco=null;if(m.t==='Pix')return vai('pix-contestar');folha('Não reconhece esta compra?',p(`${m.n}, ${rs(Math.abs(m.v))}. Ao confirmar, bloqueamos o cartão e o valor fica suspenso enquanto analisamos.`)+bt('Bloquear e contestar','lock-simple',{do:'contestaCart'})+bs('Lembrei desta compra','check',{do:'fecha'}))},
 contestaCart:()=>{S.card.bloq=true;feito('Cartão bloqueado','A compra está em análise. Você recebe a resposta em até 10 dias, e um cartão novo já foi pedido.','pausa',['Ver meus cartões','credit-card','cartoes'])},
 para:k=>{S.pix={para:k,v:0,msg:''};S.q='';vai('pix-valor')},
 tecla:k=>{S.pix.v=digita(S.pix.v,k);pinta();salta('#visor')},cob:k=>{S.cobrar=digita(S.cobrar,k);pinta();salta('#visor')},
 soma:x=>{S.pix.v=cent(S.pix.v+ +x);treme(5);pinta();salta('#visor')},
 confere:()=>{if(preso())return;const v=S.pix.v,q=PESSOAS[S.pix.para];if(q.novo&&S.seguro.estranho)return vai('pix-pausa','sobe');vai(v>livre()?'pix-falta':'pix-conferir')},
 soLivre:()=>{S.pix.v=Math.max(0,livre());vai('pix-conferir')},adiaEnvia:id=>{tiraDest(id);vai('pix-conferir')},
 paraPix:()=>feito('Nada foi enviado','Seu dinheiro continua na conta. Se quiser, denuncie a chave para proteger outras pessoas.','marca',['Denunciar a chave','shield-warning','','denuncia']),
 denuncia:()=>{S.feito={t:'Denúncia recebida',s:'A chave entrou em análise. Obrigado por avisar.',o:'pausa'};pinta()},
 envia:()=>{
  if(E.enviando||preso())return;if(S.pix.v>S.saldo||!S.pix.v)return vai('pix-valor');E.enviando=true;const enc=$('#encaixe');
  if(enc&&!calmo()){$('#dica').style.opacity=0;enc.style.transition='gap .32s cubic-bezier(.5,0,.2,1)';enc.style.gap='0px'}treme([12,50,24]);
  setTimeout(()=>{const q=S.pix;S.saldo=cent(S.saldo-q.v);novoMov({n:PESSOAS[q.para].n,v:-q.v,c:'Pix enviado',p:q.para==='nova'?null:q.para,i:'paper-plane-tilt',t:'Pix'});clarao();E.enviando=false;vai('pix-enviado','surge');E.hist=[];voz(`Pix de ${rs(q.v)} enviado para ${PESSOAS[q.para].n}`)},calmo()?60:420)},
 repete:()=>F.para(S.pix.para),leQR:()=>{treme(20);S.pix={para:'davi',v:45,msg:''};clarao();vai('pix-conferir','surge')},
 copia:()=>{navigator.clipboard?.writeText('GLOWBANK-PIX-EXEMPLO').catch(()=>{});troca('[data-do="copia"] p','Copiado')},
 salvaLimite:()=>{const s=S.limiteAnt??1000,b=S.limiteNoite<=s;S.limiteAnt=S.limiteNoite;feito(b?'Limite novo valendo':'Pedido recebido',b?`À noite, até ${ri(S.limiteNoite)}.`:`O limite de ${ri(S.limiteNoite)} vale amanhã, às 8h50. Dá para cancelar até lá.`)},
 motivo:i=>{S.risco=+i;pinta()},
 abreDisputa:()=>{if(S.risco===3)return vai('assistente');if(S.risco===1)return feito('Pedido enviado',`${um(S.disp?.n||'Theo Prado')} recebeu um aviso com a opção de devolver. Você sabe assim que houver resposta.`,'pausa');clarao();vai('pix-disputa','surge');E.hist=[]},
 verifica:()=>{troca('.bt .a p','Verificando');setTimeout(()=>{if(E.tela==='pix-pendente'){S.pix.v=S.pix.v||45;clarao();vai('pix-enviado','surge');E.hist=[]}},900)},
 tipoCart:i=>{S.ad=i==='1'?'virtual':null;S.confere=false;pinta();gira(-18);const c=$('#cart');if(c&&!calmo())c.animate([{transform:`rotateX(6deg) rotateY(${i==='1'?162:-198}deg)`},{transform:'rotateX(6deg) rotateY(-18deg)'}],{duration:760,easing:'cubic-bezier(.16,.9,.25,1)'})},
 verDados:()=>{S.confere=!S.confere;pinta();gira(S.confere?180:-18);voz(S.confere?'Dados do cartão visíveis no verso':'Dados escondidos');clearTimeout(E.esc);if(S.confere)E.esc=setTimeout(()=>{if(S.confere&&E.tela==='cartoes')F.verDados()},20000)},
 novoVirtual:()=>{gira(342);troca('[data-do="novoVirtual"] p','Trocado')},
 bloqueia:()=>{if(preso())return;S.card.bloq=!S.card.bloq;treme(18);pinta();voz(S.card.bloq?'Cartão bloqueado':'Cartão liberado')},
 card:k=>{S.card[k]=!S.card[k];treme();pinta()},seg:k=>{S.seguro[k]=!S.seguro[k];treme();pinta()},calmo:()=>{S.calmo=!S.calmo;pinta()},
 salvaCartao:()=>feito('Limite ajustado',`Agora é de ${ri(S.card.limite)}. Vale na próxima compra.`,'cartoes2'),
 pedeCart:v=>feito('Cartão pedido',`Limite de ${ri(+v)}. Chega em até 8 dias.`,'cartoes2'),
 parc:k=>{S.parc=+k;pinta()},
 parcelaOk:()=>{const x=cent(pmt(742.6,.0799,S.parc));tiraDest('fat');S.destinos.push({id:'pfat',n:'Fatura, 1 de '+S.parc,d:28,q:'quinta, 28 jan',v:x,i:'credit-card',tipo:'Débito automático'});feito('Fatura parcelada',`${S.parc}x de ${rs(x)}, a primeira em 28 de janeiro.`)},
 pagar:id=>{const d=S.destinos.find(x=>x.id===id);if(!d)return;S.saldo=cent(S.saldo-d.v);tiraDest(id);if(id==='fat')S.card.usado=0;novoMov({n:d.n,v:-d.v,c:'Conta paga',i:d.i,t:'Conta'});feito('Conta paga',`${d.n}, ${rs(d.v)}. O livre não mudou, porque este valor já estava separado.`)},
 adiar:id=>{const d=S.destinos.find(x=>x.id===id);tiraDest(id);fecha();pinta();voz(`${d.n} adiada. Livre agora: ${rs(livre())}`)},
 agenda:v=>{S.destinos.push({id:'a'+Date.now(),n:'Conta de luz',d:29,q:'sexta, 29 jan',v:+v,i:'lightning',tipo:'Boleto'});fecha();pinta();$('.rola',cx()).scrollTo({top:9999,behavior:'smooth'})},
 cat:c=>{S.mov.find(x=>x.id===S.mv).c=c;fecha();pinta()},recado:t=>{S.pix.msg=t;fecha();pinta()},
 mete:v=>{const m=S.metas.find(x=>x.id===S.meta);v=+v;if(v>S.saldo)return;if(m.tem+v<0)v=-m.tem;m.tem=cent(m.tem+v);S.saldo=cent(S.saldo-v);fecha();treme([8,30,10]);pinta();const o=$('.obj',cx());if(o&&!calmo())o.animate([{transform:'scale(1)'},{transform:v>0?'scale(1.12)':'scale(.94)'},{transform:'scale(1)'}],{duration:620,easing:'cubic-bezier(.2,1.25,.35,1)'});voz(`${m.n}: ${rs(m.tem)}`)},
 novaMeta:n=>feito('Meta criada',`${n} começa com R$ 0. Escolha quanto guardar quando quiser.`,'reserva'),ritmo:v=>{S.metas.find(m=>m.id===S.meta).mes=+v;fecha();pinta()},
 comecaPerfil:()=>{S.resp=[];if(E.tela==='perfil-inv')pinta();else vai('perfil-inv')},
 resp:k=>{S.resp.push(+k);if(S.resp.length===3){const t=soma(S.resp);S.perfil=S.resp[0]===0||t<=2?'conservador':t<=4?'moderado':'arrojado';clarao()}passa(1)},
 arred:()=>{const m=S.metas.find(x=>x.id===S.meta);m.arr=!m.arr;treme();fecha();pinta();voz('Arredondar compras '+(m.arr?'ligado':'desligado'))},
 respVolta:()=>{S.resp.pop();passa(-1)},opcoes:()=>{E.hist=['home','guardar'];vai('produtos','dir',{semHist:true})},fimPerfil:()=>{S.resp=[];vai('guardar','aba')},
 aplica:()=>{const i=S.inv.find(x=>x.id===S.prod);if(S.apl>livre())return falta(`Aplicar ${ri(S.apl)} usaria dinheiro de contas que vencem até 1 de fevereiro.`);S.saldo=cent(S.saldo-S.apl);i.v=cent(i.v+S.apl);novoMov({n:i.n,v:-S.apl,c:'Investimento',i:'bank',t:'Aplicação'});feito('Aplicado',`${ri(S.apl)} em ${i.n}. Você pode retirar ${i.id==='cdb'?'hoje mesmo':'em 1 dia útil'}.`,'reserva',['Ver investimentos','piggy-bank','guardar'])},
 credN:k=>{S.cred.n=+k;pinta()},
 contrata:()=>{const {v,n}=S.cred;S.saldo=cent(S.saldo+v);novoMov({n:'Empréstimo Glowbank',v,c:'Crédito',i:'hand-coins',t:'Crédito'});feito(`${ri(v)} na conta`,`${n}x de ${rs(pmt(v,TX,n))}, a primeira em 5 de março. Dá para desistir até 27 de janeiro.`)},
 rv:d=>{S.rachar.v=Math.max(1,S.rachar.v+ +d);pinta()},racha:k=>{const q=S.rachar.quem,i=q.indexOf(k);if(i>=0)q.splice(i,1);else if(q.length<4)q.push(k);treme();pinta()},
 pedeRacha:()=>{const q=S.rachar.quem;feito('Pedido enviado',`${q.map(k=>um(PESSOAS[k].n)).join(', ').replace(/, ([^,]*)$/,' e $1')} ${q.length>1?'receberam':'recebeu'} a cobrança de ${rs(S.rachar.v/(q.length+1))}.`)},
 pergunta:i=>fala(ASK[i]),manda:()=>{const i=$('[data-in="msg"]');if(i.value.trim()){fala(i.value.trim());i.value=''}else i.focus()},
 moeda:k=>{S.moeda=k;pinta()},
 converte:()=>{if(S.camb>livre())return falta('Diminua o valor para não mexer nas contas.');const r=$('#rec').textContent;S.saldo=cent(S.saldo-S.camb);novoMov({n:'Conta global '+S.moeda,v:-S.camb,c:'Câmbio',i:'globe',t:'Câmbio'});feito('Convertido',`${ri(S.camb)} viraram ${r} na sua conta global.`,'viagem')},
 aviso:(i,d,x)=>{S.avisos[i]=0;if(d==='meta')F.verMeta(x);else vai(d)},tema:t=>{S.tema=t;modo();pinta()},texto:v=>{S.texto=+v;modo();pinta()},
 sai:()=>{fecha(true);S.logado=false;E.hist=[];vai('entrar','surge',{semHist:true})},
 solta:()=>{S.travado=false;S.card.bloq=false;fecha();treme(18);pinta();voz('Cartões e Pix liberados')},
 perdiOk:()=>{S.card.bloq=true;S.travado=true;feito('Tudo bloqueado','Cartões e Pix estão parados neste e em outros aparelhos. Para voltar, confirme seu rosto.','pausa',['Falar com uma pessoa','headset','assistente'])},
 compartilha:()=>{if(navigator.share&&cel.matches)navigator.share({title:'Glowbank',text:'Exemplo do navegável Glowbank'}).catch(()=>{});else troca('.veu .bt .a p','Copiado')},
 folha:(n,x)=>FOLHAS[n](x)};
const preso=()=>S.travado&&(folha('Cartões e Pix estão parados',p('Você bloqueou tudo em Segurança. Para voltar a usar, confirme que é você.')+bt('Liberar com o rosto','user',{do:'solta'})),true);
const falta=t=>folha('Passa do que está livre',p(`Você tem ${rs(Math.max(0,livre()))} livres. ${t}`)+bt('Mudar o valor','sliders-horizontal',{do:'fecha'}));
function fala(t){
 S.chat.push({t:esc(t)});const q=liso(t),n=(q.match(/\d+/)||[])[0];let r;
 if(/pessoa|atend|humano/.test(q))r={t:'Chamei a equipe. A espera agora é de uns 2 minutos, e a conversa continua aqui.'};
 else if(/mercado|gastei/.test(q)){const g=-soma(S.mov.filter(m=>m.c==='Mercado').map(m=>m.v));r={t:`Em janeiro foram ${rs(g)} em duas idas ao Mercado do Bairro.`,b:['Ver no extrato','receipt','','mercado']}}
 else if(n&&/gast|posso|compr/.test(q)){const l=livre();r=+n<=l?{t:`Pode. Você tem ${rs(l)} livres até 5 de fevereiro. Gastando ${ri(+n)}, sobram ${ri((l-n)/dias)} por dia.`,b:['Ver o que tem destino','calendar-blank','destinos']}:{t:`Hoje não cabe sem mexer nas contas. Estão livres ${rs(l)}. Dá para adiar uma delas.`,b:['Ver contas','calendar-blank','destinos']}}
 else if(/golpe|contest|errad/.test(q))r={t:'Vamos resolver já. Abra o movimento e toque em Tem algo errado.',b:['Abrir extrato','receipt','extrato']};
 else r={t:'Ainda não sei responder isso. Posso chamar uma pessoa da equipe.',b:['Chamar uma pessoa','headset','','pergunta:2']};
 pinta();fimChat();setTimeout(()=>{S.chat.push({d:1,...r});if(E.tela==='assistente'){pinta();fimChat();voz(r.t)}},calmo()?50:700);
}
const opc=(l,d)=>`<div class="x" style="gap:8px">${l.map(v=>`<button class="x f meio bg-folha2 toca" style="height:56px;border-radius:20px" data-do="${d}:${v}">${p(ri(Math.abs(v)),'forte')}</button>`).join('')}</div>`;
const dest=id=>S.destinos.find(x=>x.id===id);
const FOLHAS={
 senha:()=>{E.pin='';folha('Sua senha',`<div class="x meio" style="gap:14px;padding:4px 0 8px">${'<i class="pino bg-folha2" style="width:18px;height:18px;border-radius:9px"></i>'.repeat(4)}</div>${p('No navegável, quaisquer 4 números entram.','apoio','tinta2','tc')}${teclado('senha')}`)},
 contas:()=>folha('Sua conta',`<div class="y" style="gap:8px">${Object.keys(CONTAS).map(k=>{const on=k===S.conta;return `<button class="x ${on?'bg-tinta':'bg-folha'} toca" data-do="${on?'fecha':'veConta:'+k}" style="border-radius:24px;padding:14px 18px;gap:14px;width:100%"><span class="y" data-conta="${k}"><i class="bg-acento" style="display:block;width:34px;height:20px;border-radius:5px 5px 12px 12px"></i><i class="bg-contorno" style="display:block;width:34px;height:20px;border-radius:12px 12px 5px 5px"></i></span><span class="y f">${p(CONTAS[k].n,'forte',on?'papel':'tinta')}${p(on?'Sua conta hoje':CONTAS[k].f,'apoio',on?'papel':'tinta2')}</span><span class="x c-${on?'papel':'tinta'}">${ic(on?'check':'caret-right',20)}</span></button>`}).join('')}</div>`),
 pagar:id=>{const d=dest(id);d&&folha('Pagar agora',p(`${d.n}, ${rs(d.v)}. Vence ${d.q}.`)+dado('Saldo depois',rs(S.saldo-d.v))+dado('Livre depois',rs(livre()))+bt('Pagar '+rs(d.v),'check',{do:'pagar:'+id}))},
 adiar:id=>{const d=dest(id);folha('Adiar '+d.n,p(`${rs(d.v)} voltam para o livre agora.`)+nota('warning',d.tipo==='Boleto'?'Pagar depois do vencimento cobra 2% de multa e juros por dia.':id==='fat'?'Sem pagar no dia 28, a fatura entra no rotativo, com juros altos. Parcelar costuma sair mais barato.':'Combine a nova data com quem recebe antes de adiar.')+bt('Adiar para 5 de fevereiro','calendar-blank',{do:'adiar:'+id})+(id==='fat'?bs('Ver parcelamento','receipt',{go:'parcelar'}):''))},
 agendar:()=>folha('Encontramos uma conta no seu CPF',linha({e:selo('lightning'),t:'Conta de luz',s:'Vence sexta, 29 jan',v:rs(138.42)})+p('Ao agendar, o valor sai do livre e fica separado.','apoio','tinta2')+bt('Agendar','calendar-blank',{do:'agenda:138.42'})+bs('Agora não','x',{do:'fecha'})),
 comprovante:id=>{const m=id==='novo'?S.mov[0]:S.mov.find(x=>x.id===id);folha('Comprovante',`<div class="y bg-folha" style="border-radius:24px;padding:12px 18px">${dado('Valor',rs(Math.abs(m.v)))}${dado(m.v<0?'Para':'De',m.n)}${dado('Quando',m.q+', '+m.h)}${dado('Código','E2027 0120 4821')}</div>`+bt('Compartilhar','share-network',{do:'compartilha'}))},
 categoria:()=>folha('Mudar categoria',`<div class="x" style="flex-wrap:wrap;gap:8px">${['Alimentação','Mercado','Transporte','Lazer','Casa','Saúde','Trabalho'].map(c=>chip(c,S.mov.find(m=>m.id===S.mv).c===c,'cat:'+c)).join('')}</div>`),
 exportar:()=>folha('Exportar janeiro',p('Um PDF com os movimentos que estão na tela.')+bt('Compartilhar PDF','file-text',{do:'compartilha'})),
 recado:()=>folha('Recado',`<div class="x" style="flex-wrap:wrap;gap:8px">${['Jantar de ontem','Presente da Bia','Aluguel','Obrigada!'].map(c=>chip(c,S.pix.msg===c,'recado:'+c)).join('')}</div>${S.pix.msg?bs('Tirar recado','trash',{do:'recado:'}):''}`),
 compartilhar:()=>folha('Compartilhar cobrança',dado('Valor',S.cobrar?rs(S.cobrar):'Quem paga escolhe')+dado('Vale até','amanhã, 23h59')+bt('Enviar código','share-network',{do:'compartilha'})),
 chave:()=>folha('Chave Pix',p('Quem usa esta chave paga você direto. Se ela sair daqui, as pessoas vão precisar da nova.')+bt('Copiar chave','copy',{do:'compartilha'})),
 adicional:()=>folha('Cartão adicional',p('Para alguém de confiança usar com um limite que você define. As compras aparecem na sua fatura.')+opc([200,500,1000],'pedeCart')),
 parcela:()=>{const x=pmt(742.6,.0799,S.parc);folha('Confirmar parcelamento',dado('Parcelas',`${S.parc}x de ${rs(x)}`)+dado('Juros no total',rs(x*S.parc-742.6))+dado('Total',rs(x*S.parc))+bt('Parcelar','check',{do:'parcelaOk'}))},
 guarda:()=>folha('Guardar mais',p(`Livre agora: ${rs(Math.max(0,livre()))}`,'corpo','tinta2')+opc([50,100,200],'mete')),
 tira:()=>folha('Tirar da meta',p('Cai na conta na hora. A data da meta pode mudar.','corpo','tinta2')+opc([-50,-100,-200],'mete')),
 editaMeta:()=>folha('Guardar por mês',opc([200,450,700],'ritmo')),
 arredonda:()=>{const on=S.metas.find(m=>m.id===S.meta).arr;folha('Arredondar compras',p('Cada compra no cartão sobe para o próximo real, e a diferença vai para esta meta. No seu ritmo, dá uns R$ 14 por mês.')+bt(on?'Desligar':'Ligar',on?'x':'check',{do:'arred'}))},
 meta:()=>folha('Nova meta',`<div class="x" style="flex-wrap:wrap;gap:8px">${['Curso','Mudança','Presente','Bicicleta'].map(c=>chip(c,0,'novaMeta:'+c)).join('')}</div>`),
 contrato:()=>folha('Contrato em resumo',p('Valor, parcelas e CET são os da proposta. Atraso cobra 2% de multa e 1% ao mês. Pagar antes reduz os juros.')+bt('Entendi','check',{do:'fecha'})),
 desistir:()=>folha('Desistir em até 7 dias',p('Devolva o valor recebido pelo app. O contrato é cancelado sem juros nem multa.')+bt('Entendi','check',{do:'fecha'})),
 aparelhos:()=>folha('Aparelhos conectados',linha({e:selo('device-mobile'),t:'Este celular',s:'Ativo agora'})),
 perdi:()=>folha('Bloquear tudo?',p('Cartões e Pix param na hora, em todos os aparelhos. Você libera depois com o rosto.')+bt('Bloquear cartões e Pix','lock-simple',{do:'perdiOk',tipo:'erro'})+bs('Voltar','arrow-left',{do:'fecha'})),
 sair:()=>folha('Sair da conta?',p('Você entra de novo com a digital.')+bt('Sair','sign-out',{do:'sai'}))};
const FAIXA={
 limite:v=>{S.card.limite=Math.max(v,Math.ceil(S.card.usado/100)*100);return ri(S.card.limite)},limiteNoite:v=>{S.limiteNoite=v;return ri(v)},
 apl:v=>{S.apl=v;$('#rend').textContent=rs(v+v*.1465*.825);return ri(v)},camb:v=>{S.camb=v;setTimeout(pinta);return ri(v)},
 cred:v=>{S.cred.v=v;const n=S.cred.n,x=pmt(v,TX,n);$('#cpar').textContent=rs(x);$('#ctot').textContent=`Total de ${rs(x*n)}, sendo ${rs(x*n-v)} de juros`;$('#cliv').textContent=`A parcela leva ${Math.round(x/3200*100)}% do seu salário de R$ 3.200.`;return ri(v)}};

/* toques */
app.addEventListener('click',e=>{
 const b=e.target.closest('[data-aba],[data-go],[data-do]');if(!b||!app.contains(b))return;if(b.getAttribute('aria-disabled')==='true'){treme(30);return}
 if(b.dataset.aba){treme(6);if(b.dataset.aba===E.tela)$('.rola',cx()).scrollTo({top:0,behavior:calmo()?'auto':'smooth'});else vai(b.dataset.aba,'aba')}
 else if(b.dataset.do){const[f,...a]=b.dataset.do.split(':');F[f]?.(...a)}else vai(b.dataset.go)});
app.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button][data-go]')){e.preventDefault();e.target.click()}if(e.key==='Enter'&&e.target.dataset?.in){const k=e.target.dataset.in;if(k==='msg')F.manda();else if(k in S.cad){const l=$$('input[data-in]',cx()),n=l[l.indexOf(e.target)+1];n?n.focus():(e.target.blur(),F.cadDados())}else e.target.blur()}});
addEventListener('keydown',e=>{R.classList.remove('ponteiro');if(e.key==='Escape')return volta();const k={'pix-valor':'tecla','pix-cobrar':'cob'}[E.tela];if(E.veu&&$('.pino',E.veu)){if(/^\d$/.test(e.key))F.senha(e.key);else if(e.key==='Backspace')F.senha('x');return}if(k&&!E.veu&&!e.target.closest?.('#painel')){if(/^\d$/.test(e.key))F[k](e.key);else if(e.key==='Backspace')F[k]('x')}});
addEventListener('pointerdown',()=>R.classList.add('ponteiro'),true);document.addEventListener('touchstart',()=>{},{passive:true});
app.addEventListener('input',e=>{
 const i=e.target,k=i.dataset.in;
 if(i.dataset.faixa){const t=FAIXA[i.dataset.faixa](+i.value);i.style.setProperty('--v',(i.value-i.min)/(i.max-i.min)*100+'%');const v=$('#vlim');if(v)v.textContent=t;return}
 if(!k||k==='msg')return;if(mascara[k])i.value=mascara[k](i.value);if(k in S.cad){S.cad[k]=i.value;erro(k,'');return}
 S[k]=i.value;if(k==='busca')$('#lista').innerHTML=listaMov();if(k==='q')$('#quem').innerHTML=quem();if(k==='q2')$('#menu').innerHTML=listaMenu()});

/* cartão que gira, metades que se juntam e fundo que acompanha */
function monta(t,parcial){
 if(!t)return;
 $$('[data-gira]',t).forEach(c=>{
  if(c._g)return;c._g=1;let x0=0,g0=0,vx=0,anda=false;const g=()=>parseFloat(c.style.getPropertyValue('--ry'))||0,pos=(k,v)=>c.style.setProperty(k,v);
  c.addEventListener('pointerdown',e=>{x0=e.clientX;g0=g();anda=true;vx=0;try{c.setPointerCapture(e.pointerId)}catch(_){}});
  c.addEventListener('pointermove',e=>{
   if(!anda){if(e.pointerType==='mouse'&&!calmo()){const r=c.getBoundingClientRect();pos('--rx',6-((e.clientY-r.top)/r.height-.5)*14+'deg');pos('--br',((e.clientX-r.left)/r.width-.5)*40+'%')}return}
   const d=e.clientX-x0;if(Math.abs(d)>6)c.classList.add('pega');vx=e.movementX||0;const a=g0+d*.7;pos('--ry',a+'deg');pos('--br',Math.sin(a*Math.PI/90)*30+'%')});
  const f=e=>{if(!anda)return;anda=false;c.classList.remove('pega');
   if(Math.abs(e.clientX-x0)<=6&&e.type==='pointerup'){if(c.closest('[data-troca]')){const k=Object.keys(CONTAS);F.conta(k[(k.indexOf(S.conta)+1)%3]);return}const lado=Math.round((g()+18)/180)+1;pos('--ry',lado*180-18+'deg');treme(6);return}
   pos('--ry',Math.round((g()+vx*3+18)/180)*180-18+'deg')};
  c.addEventListener('pointerup',f);c.addEventListener('pointercancel',f)});
 const pl=$('[data-plx]',t),r=$('.rola',t);
 if(pl&&r&&!r._p){r._p=1;r.addEventListener('scroll',()=>{if(!calmo())pl.style.transform=`translateY(${r.scrollTop*.35}px) scale(${1+r.scrollTop*.0006})`},{passive:true})}
 const m=$('#meu',t);
 if(m&&!m._a){
  m._a=1;const enc=$('#encaixe',t),dica=$('#dica',t),G=40;let y0=null,d=0;
  m.addEventListener('pointerdown',e=>{y0=e.clientY;d=0;m.setPointerCapture(e.pointerId);m.style.cursor='grabbing';enc.style.transition='none'});
  m.addEventListener('pointermove',e=>{if(y0===null)return;const n=Math.max(0,Math.min(G,(e.clientY-y0)*.5));if(n>=G&&d<G)treme(14);d=n;enc.style.gap=G-d+'px';dica.style.opacity=1-d/G*1.6});
  const fim=e=>{if(y0===null)return;y0=null;m.style.cursor='grab';if(d>=G-2&&e.type==='pointerup')return F.envia();enc.style.transition='gap .4s var(--mola)';enc.style.gap=G+'px';dica.style.opacity=1};
  m.addEventListener('pointerup',fim);m.addEventListener('pointercancel',fim)}
 if(!parcial&&E.tela==='assistente')fimChat();
}
app.addEventListener('pointermove',e=>{if(calmo())return;const b=e.target.closest?.('.brilha');if(b){const r=b.getBoundingClientRect();b.style.setProperty('--lx',e.clientX-r.left+'px');b.style.setProperty('--ly',e.clientY-r.top+'px')}},{passive:true});
let gi=0;addEventListener('deviceorientation',e=>{if(e.gamma==null||gi||calmo())return;gi=requestAnimationFrame(()=>{gi=0;const x=Math.max(-30,Math.min(30,e.gamma)),y=Math.max(-30,Math.min(30,(e.beta||0)-45));$$('.cena',app).forEach(c=>{c.style.setProperty('--rx',6-y*.3+'deg');c.style.setProperty('--br',x+'%')});$$('.brilha',app).forEach(b=>{b.style.setProperty('--lx',50+x*1.4+'%');b.style.setProperty('--ly',20+y+'%')})})});

/* no computador, as listas de lado arrastam com o mouse */
let cor=null;app.addEventListener('pointerdown',e=>{const c=e.pointerType==='mouse'&&e.target.closest('.corre');cor=c&&c.scrollWidth>c.clientWidth?{c,x:e.clientX,s:c.scrollLeft,foi:0}:null});
addEventListener('pointermove',e=>{if(!cor)return;const d=e.clientX-cor.x;if(Math.abs(d)>5)cor.foi=1;if(cor.foi)cor.c.scrollLeft=cor.s-d});
addEventListener('pointerup',()=>{if(cor?.foi)app.addEventListener('click',e=>{e.stopPropagation();e.preventDefault()},{capture:true,once:true}),setTimeout(()=>cor=null);else cor=null});
/* sem rede, a Home avisa e guarda os últimos valores */
addEventListener('offline',()=>{S.semRede=true;if(E.tela==='home')pinta()});addEventListener('online',()=>{if(S.semRede&&E.tela==='home')F.rede();S.semRede=false});

/* altura visível, teclado e voltar do aparelho */
let maior=0;
function mede(){
 const vv=window.visualViewport;if(vv&&vv.scale>1.01)return;R.style.setProperty('--vt',(vv&&cel.matches?Math.max(0,vv.offsetTop):0)+'px');const h=vv?vv.height:innerHeight;maior=Math.max(maior,h);R.style.setProperty('--vh',h+'px');
 const c=document.activeElement?.matches?.('input[data-in]')?document.activeElement:null,te=c&&cel.matches&&h<maior*.8;R.classList.toggle('teclado',!!te);
 if(cel.matches){scrollTo(0,0);if(te&&!c.closest('.pe')){const ve=()=>c.isConnected&&c.closest('.campo').scrollIntoView({block:'center'});ve();requestAnimationFrame(ve)}}}
window.visualViewport?.addEventListener('resize',mede);window.visualViewport?.addEventListener('scroll',()=>{const v=visualViewport;if(v.scale<=1.01&&cel.matches)R.style.setProperty('--vt',Math.max(0,v.offsetTop)+'px')});addEventListener('resize',mede);addEventListener('orientationchange',()=>{maior=0;mede()});
addEventListener('popstate',e=>{E.i=e.state?.g||0;if(E.anda){clearTimeout(E.anda);E.anda=0;return sinc()}let k=0;while(fundura()>E.i&&k++<20)volta();sinc()});

/* painel do computador */
for(const g in GRUPOS){const o=document.createElement('optgroup');o.label=g;for(const k in GRUPOS[g])o.append(new Option(GRUPOS[g][k],k));$('#ir').append(o)}
$('#ir').onchange=e=>{S.logado=!/^(abertura|entrar|cad-)/.test(e.target.value);E.hist=S.logado?['home']:[];vai(e.target.value,'surge',{semHist:true})};
$$('#painel [data-tema]').forEach(b=>b.onclick=()=>F.tema(b.dataset.tema));$$('#painel [data-conta]').forEach(b=>b.onclick=()=>{S.conta=b.dataset.conta;modo();pinta()});
$('#recomecar').onclick=()=>{const{tema}=S;S=NOVO();S.tema=tema;fecha(true);E.hist=[];E.tela=null;cx()?.remove();modo();vai('abertura','surge',{semHist:true})};

/* começo: #tela=home&tema=escuro&conta=spax */
if(ALTO)R.classList.add('alto');
if(Q.has('tema'))S.tema=Q.get('tema');else if(matchMedia('(prefers-color-scheme:dark)').matches)S.tema='escuro';
if(Q.has('conta'))S.conta=Q.get('conta');if(Q.has('j'))try{Object.assign(S,JSON.parse(Q.get('j')))}catch(e){}
E.i=history.state?.g||0;let volt=null;try{const n=performance.getEntriesByType('navigation')[0]?.type;if(!location.hash&&(n==='reload'||n==='back_forward')){const j=JSON.parse(sessionStorage.glow);if(T[j.tela]){volt=j;S=Object.assign(NOVO(),j.S)}}}catch(e){}
modo();mede();const ini=volt?volt.tela:T[Q.get('tela')]?Q.get('tela'):'abertura';
if(volt)E.hist=volt.hist;else if(!/^(abertura|entrar|cad-)/.test(ini)){S.logado=true;if(ini!=='home')E.hist=['home']}
if(ini==='feito'&&!S.feito)S.feito={t:'Aplicado',s:'R$ 200 em CDB Glowbank. Você pode retirar hoje mesmo.',o:'reserva',b:['Ver investimentos','piggy-bank','guardar']};
vai(ini,'surge',{semHist:true});
window.GLOW={get S(){return S},E,F,vai,volta,T,pinta,fundura};

/* A tela não estica: no iPhone, puxar além do começo ou do fim arrasta a página
   inteira, e o menu de baixo sobe junto. O gesto só passa se houver algo para
   rolar naquela direção. Vale também com o teclado aberto e quando o dedo começa
   num campo ou num controle deslizante. Só o zoom de pinça passa sempre. */
(function () {
  var dedo = null;
  function livre() { var v = window.visualViewport; return v && v.scale > 1.01; }
  function rola(alvo, dx, dy) {
    var deitado = Math.abs(dx) > Math.abs(dy), raiz = document.scrollingElement;
    for (var q = alvo; q && q.nodeType === 1; q = q.parentElement) {
      var c = getComputedStyle(q), max = deitado ? q.scrollWidth - q.clientWidth : q.scrollHeight - q.clientHeight;
      if (max <= 1 || !(q === raiz ? c.overflowY !== 'hidden' : /auto|scroll/.test(deitado ? c.overflowX : c.overflowY))) continue;
      var pos = deitado ? q.scrollLeft : q.scrollTop;
      if ((deitado ? dx : dy) > 0 ? pos > 0 : pos < max - 1) return true;
    }
    return false;
  }
  document.addEventListener('touchstart', function (e) {
    var t = e.touches[0];
    var i = e.target.closest && e.target.closest('input');
    dedo = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, vale: null, faixa: i && i.type === 'range' } : null;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!dedo || e.touches.length > 1 || !e.cancelable || livre()) return;
    var t = e.touches[0];
    if (dedo.vale === null && dedo.faixa && Math.abs(t.clientX - dedo.x) >= Math.abs(t.clientY - dedo.y)) dedo.vale = true;
    if (dedo.vale === null) dedo.vale = rola(e.target, t.clientX - dedo.x, t.clientY - dedo.y);
    if (!dedo.vale) e.preventDefault();
  }, { passive: false });
})();
