/* bateria: percorre telas, temas, contas e larguras. Uso no console: await QA() */
window.QA=async function(larg=[360,390,430]){
 const {F,E,vai}=GLOW,r=[],ap=document.querySelector('#aparelho'),W=ms=>new Promise(o=>setTimeout(o,ms));GLOW.S.calmo=true;
 const cor=c=>{const m=c.match(/[\d.]+/g).map(Number);return m.length<4?[...m,1]:m},lum=c=>{const f=c.slice(0,3).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]},ct=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const fundo=e=>{const p=[];for(let q=e;q&&q!==document.body;q=q.parentElement){const c=cor(getComputedStyle(q).backgroundColor);if(c[3]>0){p.push(c);if(c[3]===1)break}if(q.querySelector?.(':scope>.fundo'))return null}if(!p.length||p.at(-1)[3]<1)return null;return p.reverse().reduce((b,c)=>[0,1,2].map(i=>c[i]*c[3]+b[i]*(1-c[3])).concat(1))};
 for(const w of larg)for(const tema of ['claro','escuro'])for(const conta of w===390?['first','spax','dark']:['first'])for(const n in T){
  ap.style.cssText=`width:${w}px;max-width:none;border-radius:0`;GLOW.S.conta=conta;F.tema(tema);if(n==='perfil-inv')GLOW.S.resp=[];GLOW.S.pix.v=45;vai(n,'dir',{semHist:true});await W(0);
  const t=document.querySelector('.tela:not(.saindo)'),R0=ap.getBoundingClientRect(),id=`${n}|${tema}|${conta}|${w}`,add=(x,e)=>r.push(`${x} ${id} ${(e?.textContent||e?.className||'').trim().slice(0,34)}`);
  for(const e of t.querySelectorAll('p,h1,h2,button,input,[role=button]')){
   const b=e.getBoundingClientRect();if(!b.width||e.closest('.corre,.cartao,[style*="display: none"]'))continue;
   if(b.right>R0.right+1||b.left<R0.left-1)add('FORA',e);
   if(e.matches('button,[role=button]')&&(b.height<43.5||b.width<43.5))add('TOQUE '+Math.round(b.width)+'x'+Math.round(b.height),e);
   if(e.matches('button')&&!e.dataset.go&&!e.dataset.do&&!e.dataset.aba)add('MUDO',e);if(e.matches('button')&&!e.textContent.trim()&&!e.getAttribute('aria-label'))add('SEM NOME',e);
   if(e.matches('p,h1,h2')){if(e.clientWidth&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')add('CORTA',e);const f=fundo(e);if(f&&!e.closest('[aria-disabled=true],.aba[aria-current]')){const s=getComputedStyle(e),k=ct(cor(s.color),f),g=parseFloat(s.fontSize)>=24;if(k<(g?3:4.5))add('CONTRASTE '+k.toFixed(2),e)}
    const pr=e.parentElement.getBoundingClientRect();if(b.right>pr.right+1.5&&!e.classList.contains('abs'))add('VAZA',e)}}
  for(const s of t.querySelectorAll('svg[data-ic] path'))if(!s.getAttribute('d'))add('ICONE',s.parentElement);
  for(const i of t.querySelectorAll('img')){if(i.complete&&!i.naturalWidth)add('IMAGEM '+i.src)}
  if(!t.querySelector('[data-do=volta],[data-aba],[data-do=inicio],[data-go],[data-do^=fim],[data-do=entra]'))add('BECO');
 }
 ap.style.cssText='';GLOW.S.calmo=false;const m={};r.forEach(x=>{const k=x.replace(/\|(claro|escuro)\|\w+\|\d+/,'');m[k]=(m[k]||0)+1});return {total:r.length,itens:m,ex:r.slice(0,6)}};
/* toca em tudo: cada botão de cada tela, a partir do estado inicial, procurando erro de execução e toque sem efeito */
window.MACACO=async function(){const er=[],mortos=[];const h=e=>er.push(E1+': '+(e.message||e.reason));let E1='';addEventListener('error',h);addEventListener('unhandledrejection',h);const W=ms=>new Promise(o=>setTimeout(o,ms));let k=0;
 for(const n in T){const limpa=()=>{S=NOVO();S.logado=true;S.calmo=true;S.pix.v=45;S.disp={v:60,n:'Theo Prado'};if(n==='feito')S.feito={t:'a',s:'b',o:'marca'};GLOW.E.hist=['home'];GLOW.E.tela=null;document.querySelector('.tela')?.remove();document.querySelector('.veu')?.remove();GLOW.E.veu=null;modo();vai(n,'dir',{semHist:true})};
  limpa();const q=document.querySelectorAll('#app .tela button').length;
  for(let i=0;i<q;i++){limpa();const b=document.querySelectorAll('#app .tela button')[i];if(!b||b.disabled||b.getAttribute('aria-disabled')==='true')continue;E1=n+' > '+(b.textContent.trim()||b.getAttribute('aria-label')).slice(0,30);const a=document.querySelector('#app').innerHTML.length+document.querySelector('#app').innerHTML.slice(0,99999);b.click();k++;await W(0);const d=document.querySelector('#app').innerHTML;if(a===d.length+d.slice(0,99999)&&!b.closest('[aria-current]')&&b.getAttribute('aria-current')!=='page')mortos.push(E1);
   for(const x of document.querySelectorAll('.veu button')){}}}
 S=NOVO();modo();return {toques:k,er,mortos}};
