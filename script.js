const $=s=>document.querySelector(s);
function tab(t){document.querySelectorAll('.pane').forEach(p=>p.hidden=p.id!==t);document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));if(location.hash!=='#'+t)location.hash=t}
addEventListener('hashchange',()=>tab(location.hash==='#ativos'?'ativos':'hotel'));
const fmt=v=>v.toFixed(2).replace('.',',');

/* ---------- HOTEL ---------- */
let n=4,adj,ev=[],step=0,hall,timer=null;
const C=i=>'C'+(i+1),Q=q=>'Q'+(q+1);
const all=k=>Array.from({length:k},(_,i)=>i+1);
const rows=(m,l)=>Array.from({length:m},(_,i)=>Array.from({length:m},(_,q)=>l[i].includes(q+1)));
const PR=[
['Viável 4×4',4,[[1,2],[1],[2,3],[3,4]]],
['B: 2 casais, 1 quarto',3,[[1],[1],[2,3]]],
['D: parece ok, falha',4,[[1,2],[1,2],[1,2],[2,3,4]]],
['6×6 A: viável',6,[[1,2],[1],[3],[4],[5],[6]]],
['6×6 B: gargalo',6,[[1,2],[1,2],[1,2],[3,4],[4,5],[5,6]]],
['6×6 C: A sem C1–Q2',6,[[1],[1],[3],[4],[5],[6]]],
['6×6 falha tardia',6,[all(5),all(5),all(5),all(5),all(5),[1]]],
['7×7 em anel',7,[[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,1]]],
['8×8 viável',8,Array.from({length:8},(_,i)=>[...new Set([i+1,(i+1)%8+1,(i+3)%8+1])])],
['8×8 falha tardia',8,[...Array(7).fill(all(7)),[1]]]];
function load(k){const p=PR[k];n=p[1];adj=rows(n,p[2]);fillSel();reset()}
function fillSel(){$('#nsel').innerHTML=[3,4,5,6,7,8].map(v=>`<option${v===n?' selected':''}>${v}</option>`).join('')}
function resize(m){const o=adj;n=m;adj=Array.from({length:n},(_,i)=>Array.from({length:n},(_,q)=>!!(o[i]&&o[i][q])));reset()}
function rnd(m){const p=.25+Math.random()*.3;return Array.from({length:m},()=>Array.from({length:m},()=>Math.random()<p))}
function randomH(){adj=rnd(n);reset()}
function trace(){const e=[],u=Array(n).fill(-1);
 (function rec(i){if(i===n){e.push({t:'done'});return true}
  const o=[...Array(n).keys()].filter(q=>adj[i][q]);
  if(!o.length){e.push({t:'none',i});return false}
  for(const q of o){
   if(u[q]>=0){e.push({t:'busy',i,q,by:u[q]});continue}
   u[q]=i;e.push({t:'place',i,q});
   if(rec(i+1))return true;
   u[q]=-1;e.push({t:'back',i,q})}
  e.push({t:'dead',i});return false})(0);
 if(e[e.length-1].t!=='done')e.push({t:'fail'});return e}
function say(e){switch(e.t){
 case'place':return`${C(e.i)} fica com ${Q(e.q)}.`;
 case'busy':return`${C(e.i)} quer ${Q(e.q)}, mas ${C(e.by)} já está nele.`;
 case'back':return`Retrocesso: ${C(e.i)} devolve ${Q(e.q)}.`;
 case'dead':return`${C(e.i)} esgotou as opções. Volta ao casal anterior.`;
 case'none':return`${C(e.i)} não aceita nenhum quarto.`;
 case'done':return'Todos os casais têm quarto: atribuição completa.';
 default:return'Todas as combinações testadas: sem atribuição completa.'}}
function assignAt(s){const a=Array(n).fill(-1);for(let k=0;k<s;k++){const e=ev[k];if(e.t==='place')a[e.i]=e.q;if(e.t==='back')a[e.i]=-1}return a}
let tot=0;
function reset(){stop();ev=trace();tot=ev.reduce((c,x)=>c+(x.t==='place'),0);step=0;hall=undefined;buildH()}
function go(v){step=Math.max(0,Math.min(ev.length,v));updateH()}
function next(){if(step<ev.length)go(step+1);else stop()}
function stop(){clearInterval(timer);timer=null;$('#play').textContent='▶'}
function startT(){clearInterval(timer);timer=setInterval(()=>{if(step>=ev.length)stop();else go(step+1)},+$('#spd').value)}
function togglePlay(){if(timer){stop();return}if(step>=ev.length)go(0);$('#play').textContent='⏸';startT()}
function spdChange(){if(timer)startT()}
function hallOf(A,m){for(let k=1;k<=m;k++)for(let b=1;b<(1<<m);b++){let c=0;const S=[],N=new Set();
 for(let i=0;i<m;i++)if(b>>i&1){c++;S.push(i);A[i].forEach((v,q)=>v&&N.add(q))}
 if(c===k&&N.size<k)return{S,N:[...N]}}return null}
function solve(A,m){const u=Array(m).fill(0);let t=0;
 const r=i=>{if(i===m)return 1;if(t>3e5)return 0;for(let q=0;q<m;q++)if(A[i][q]&&!u[q]){u[q]=1;t++;if(r(i+1))return 1;u[q]=0}return 0};
 return{ok:!!r(0),t}}
function doHall(){stop();hall=hallOf(adj,n)||{ok:true};updateH()}
const PS=['rec(i)','  se i == n: devolve verdadeiro','  para cada q em pref(ci):','    se q está livre:','      ocupa q; atrib[ci] = q','      se rec(i+1): devolve verdadeiro','      libera q  (retrocesso)','  devolve falso'];
const LN={done:1,busy:3,place:4,back:6,dead:7,none:7,fail:7};
function buildH(){
 const sp=n>6?54:66,H=44+n*sp,y=i=>34+i*sp,r=n>6?19:22;
 let s=`<svg viewBox="0 0 520 ${H}" role="img" aria-label="Grafo bipartido de casais e quartos">`;
 for(let i=0;i<n;i++)for(let q=0;q<n;q++)if(adj[i][q])s+=`<line class="e" data-i="${i}" data-q="${q}" x1="${90+r}" y1="${y(i)}" x2="378" y2="${y(q)}"/>`;
 for(let i=0;i<n;i++)s+=`<circle class="nd cn" id="c${i}" cx="90" cy="${y(i)}" r="${r}"/><text x="90" y="${y(i)+5}" text-anchor="middle" style="fill:#fff;font-weight:700;pointer-events:none">${C(i)}</text>`;
 for(let q=0;q<n;q++)s+=`<rect class="nd qn" id="q${q}" x="${400-r}" y="${y(q)-r}" width="${2*r}" height="${2*r}" rx="7"/><text x="400" y="${y(q)+5}" text-anchor="middle" style="fill:#1b1b1b;font-weight:700;pointer-events:none">${Q(q)}</text>`;
 $('#hsvg').innerHTML=s+'</svg>';
 let t='<table class="mx"><tr><th></th>'+[...Array(n).keys()].map(q=>`<th>${Q(q)}</th>`).join('')+'</tr>';
 for(let i=0;i<n;i++){t+=`<tr><th>${C(i)}</th>`;for(let q=0;q<n;q++)t+=`<td><button class="cell${adj[i][q]?' on':''}" data-i="${i}" data-q="${q}" aria-label="${C(i)} aceita ${Q(q)}">${adj[i][q]?'✓':''}</button></td>`;t+='</tr>'}
 $('#mx').innerHTML=t+'</table>';updateH()}
function updateH(){
 const a=assignAt(step),e=ev[step-1];
 document.querySelectorAll('#hsvg .e').forEach(l=>{const i=+l.dataset.i,q=+l.dataset.q;let c='e';if(a[i]===q)c+=' ok';
  if(e&&e.i===i&&e.q===q){if(e.t==='busy')c+=' try';if(e.t==='back')c+=' bad'}l.setAttribute('class',c)});
 for(let i=0;i<n;i++)$('#c'+i).setAttribute('class','nd cn'+(hall&&hall.S&&hall.S.includes(i)?' hs':'')+(e&&e.i===i&&e.t!=='done'&&e.t!=='fail'?' cur':''));
 for(let q=0;q<n;q++)$('#q'+q).setAttribute('class','nd qn'+(hall&&hall.N&&hall.N.includes(q)?' hn':'')+(a.includes(q)?' used':''));
 const fin=step===ev.length,ok=fin&&ev[ev.length-1].t==='done';let tr=0;for(let k=0;k<step;k++)if(ev[k].t==='place')tr++;
 $('#hchips').innerHTML=`<span class="chip ok">Bipartido: sim</span><span class="chip ${fin?(ok?'ok':'no'):''}">Atribuição: ${fin?(ok?'sim':'não'):'?'}</span><span class="chip">Tentativas: ${tr.toLocaleString('pt-BR')} de ${tot.toLocaleString('pt-BR')}</span>`;
 let m='Use ▶ para animar, ‹ › para avançar passo a passo, ou “Verificar Hall”.',cls='msg';
 if(hall&&hall.ok)m='Hall satisfeito: existe atribuição completa.';
 else if(hall){m=`Gargalo: ${hall.S.map(C).join(', ')} só aceitam ${hall.N.length?hall.N.map(Q).join(', '):'nenhum quarto'} (${hall.S.length} casais para ${hall.N.length} quarto(s)).`;cls+=' bad'}
 else if(e){m=say(e);if(e.t==='done')cls+=' good';if(e.t==='fail'||e.t==='none')cls+=' bad'}
 const M=$('#hmsg');M.className=cls;M.textContent=m;
 const sc=$('#scr');sc.max=ev.length;sc.value=step;$('#cnt').textContent=step.toLocaleString('pt-BR')+' / '+ev.length.toLocaleString('pt-BR');
 document.querySelectorAll('#pc div').forEach(d=>d.classList.toggle('on',!!e&&LN[e.t]===+d.dataset.l));
 $('#log').innerHTML=ev.slice(Math.max(0,step-30),step).reverse().map(x=>`<li>${say(x)}</li>`).join('')}
function battery(){
 let h='<table class="tt"><tr><th>Caso (clique para ver)</th><th>n</th><th>Hall</th><th>Busca</th><th>Tentativas</th></tr>';
 PR.forEach((p,k)=>{const A=rows(p[1],p[2]),hl=hallOf(A,p[1]),s=solve(A,p[1]);
  h+=`<tr onclick="load(${k})"><td>${p[0]}</td><td>${p[1]}</td><td class="${hl?'bad':'good'}">${hl?'violada':'ok'}</td><td class="${s.ok?'good':'bad'}">${s.ok?'achou':'sem solução'}</td><td>${s.t.toLocaleString('pt-BR')}</td></tr>`});
 let v=0,ag=0;const N=300;
 for(let k=0;k<N;k++){const m=3+Math.floor(Math.random()*6),A=rnd(m),s=solve(A,m);if(s.ok)v++;if(!hallOf(A,m)===s.ok)ag++}
 h+=`<tr><td colspan="5"><b>${N} instâncias aleatórias (n de 3 a 8):</b> ${v} viáveis, ${N-v} inviáveis · Hall e busca concordam em ${ag}/${N}</td></tr></table>`;
 $('#tests').innerHTML=h}
$('#mx').addEventListener('click',x=>{const b=x.target.closest('.cell');if(!b)return;adj[+b.dataset.i][+b.dataset.q]^=1;reset()});
$('#pr').innerHTML=PR.map((p,k)=>`<button class="b" onclick="load(${k})">${p[0]}</button>`).join('');

/* ---------- ATIVOS ---------- */
const SLIDE={names:['BANCO1','BANCO2','BANCO3','ENERG1','ENERG2','VAREJ1','VAREJ2','OURO'],sh:['B1','B2','B3','E1','E2','V1','V2','Ou'],
R:[[1,.87,.68,.15,.58,.29,.23,.02],[.87,1,.67,.13,.53,.35,.29,-.01],[.68,.67,1,.14,.41,.33,.22,.04],[.15,.13,.14,1,.59,.24,.18,-.10],[.58,.53,.41,.59,1,.27,.21,-.04],[.29,.35,.33,.24,.27,1,.64,.04],[.23,.29,.22,.18,.21,.64,1,.06],[.02,-.01,.04,-.10,-.04,.04,.06,1]]};
const COL=['#1d6fb5','#c76a12','#1a9a52','#8a55c9','#d6336c','#138f8f','#6b7480','#9c5a1a','#9a8300','#2f4f9f','#c0392b','#4d7c0f','#7a3e9d','#0f766e','#a16207','#475569'];
function mul(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gen(sp,seed){const r=mul(seed),g=()=>Math.sqrt(-2*Math.log(r()||1e-9))*Math.cos(2*Math.PI*r()),T=250,M=Array.from({length:T},g),F={};
 const f=s=>F[s]||(F[s]=Array.from({length:T},g));
 const X=sp.map(a=>{const s=f(a.s),x=a.x?f(a.x):null;return M.map((v,t)=>a.bm*v+a.bs*s[t]+(x?a.bx*x[t]:0)+a.n*g())});
 const z=X.map(v=>{const mu=v.reduce((p,c)=>p+c)/T,sd=Math.sqrt(v.reduce((p,c)=>p+(c-mu)**2,0)/T);return v.map(c=>(c-mu)/sd)});
 return{names:sp.map(a=>a.name),sh:sp.map(a=>a.sh),R:z.map(p=>z.map(q=>p.reduce((s,c,t)=>s+c*q[t],0)/T))}}
const SEC={BANCO:'B',ENERG:'E',VAREJ:'V',TECNO:'T',SAUDE:'S'};
function specs(plan){const o=[];plan.forEach(([s,k,x])=>{for(let i=1;i<=k;i++)o.push({name:s+i,sh:SEC[s]+i,s,bm:.5,bs:.9,n:.5,...(x&&i===k?{x,bx:.7}:{})})});
 o.push({name:'OURO',sh:'Ou',s:'OURO',bm:.02,bs:0,n:1});return o}
const AMP=()=>gen(specs([['BANCO',4],['ENERG',4,'BANCO'],['VAREJ',4],['TECNO',3]]),2026);
function RND(){const l=Object.keys(SEC).sort(()=>Math.random()-.5).slice(0,4);
 return gen(specs(l.map((s,k)=>[s,2+Math.floor(Math.random()*3),k===1?l[0]:null])),Math.floor(Math.random()*1e9))}
let D,N,tau=.4,sel=[],sw=null,dk='slide';
let hov=-1,lastR=null;
function setData(k){dk=k;D=k==='slide'?SLIDE:k==='amp'?AMP():RND();N=D.names.length;sel=[];hov=-1;
 const rad=N>10?190:140;D.rad=rad;D.nr=N>10?20:26;D.pos=D.names.map((_,i)=>{const g=(-90+i*360/N)*Math.PI/180;return[320+rad*Math.cos(g),255+rad*Math.sin(g),g]});
 D.E=[];D.K=[];D.B=[];for(let q=0;q<=20;q++){const z=analyze(q/20);D.E.push(z.m);D.K.push(z.c);D.B.push(!z.cyc)}
 D.mono=D.E.every((v,q)=>!q||v<=D.E[q-1])&&D.K.every((v,q)=>!q||v>=D.K[q-1])&&D.B.every((v,q)=>!q||!D.B[q-1]||v);
 document.querySelectorAll('[data-d]').forEach(b=>b.classList.toggle('on',b.dataset.d===k));
 let s='<svg viewBox="0 0 640 510" role="img" aria-label="Grafo de correlação entre ativos">';
 for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)s+=`<line class="e2" id="l${i}_${j}" x1="${D.pos[i][0]}" y1="${D.pos[i][1]}" x2="${D.pos[j][0]}" y2="${D.pos[j][1]}" style="stroke-width:${1+Math.max(0,D.R[i][j])*5}"/>`;
 for(let i=0;i<N;i++){const[x,y,g]=D.pos[i],d=D.rad+D.nr+14,lx=320+d*Math.cos(g),ly=255+d*Math.sin(g)+4,an=Math.cos(g)>.3?'start':Math.cos(g)<-.3?'end':'middle';
  s+=`<g class="an" data-k="${i}"><circle class="nd" id="n${i}" cx="${x}" cy="${y}" r="${D.nr}"/><text x="${x}" y="${y+4}" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:${N>10?12:14}px;pointer-events:none">${D.sh[i]}</text><text x="${lx}" y="${ly}" text-anchor="${an}" style="font-size:11px;fill:var(--mut)">${D.names[i]}</text></g>`}
 $('#asvg').innerHTML=s+'</svg>';updateA()}
function analyze(t){const A=D.names.map(()=>[]);let m=0;
 for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)if(D.R[i][j]>=t-1e-9){A[i].push(j);A[j].push(i);m++}
 const comp=Array(N).fill(-1),lv=[],par=[];let c=0,cyc=null;
 for(let s=0;s<N;s++)if(comp[s]<0){comp[s]=c;lv[s]=0;par[s]=-1;const q=[s];
  while(q.length){const u=q.shift();for(const v of A[u]){
   if(comp[v]<0){comp[v]=c;lv[v]=lv[u]+1;par[v]=u;q.push(v)}
   else if(lv[v]===lv[u]&&!cyc){let a=u,b=v;const pu=[u],pv=[v];while(a!==b){a=par[a];b=par[b];pu.push(a);pv.push(b)}
    cyc=pu.concat(pv.slice(0,-1).reverse())}}}c++}
 const sz=Array(c).fill(0);comp.forEach(x=>sz[x]++);
 return{A,m,comp,c,cyc,big:Math.max(...sz)}}
function path(A,s,t){const p={[s]:-1},q=[s];while(q.length){const u=q.shift();if(u===t)break;for(const v of A[u])if(!(v in p)){p[v]=u;q.push(v)}}
 if(!(t in p))return null;const r=[];for(let x=t;x!==-1;x=p[x])r.unshift(x);return r}
function setT(v){tau=Math.round(v*100)/100;$('#ts').value=tau;updateA()}
function sweep(){if(sw){clearInterval(sw);sw=null;return}let v=0;setT(0);sw=setInterval(()=>{v+=.05;if(v>1.001){clearInterval(sw);sw=null;return}setT(v)},1600)}
function paintA(){const r=lastR;if(!r)return;const key=(u,w)=>Math.min(u,w)+'-'+Math.max(u,w),cy=new Set(),pe=new Set();
 if(r.cyc)r.cyc.forEach((u,k)=>cy.add(key(u,r.cyc[(k+1)%r.cyc.length])));
 const pp=sel.length===2?path(r.A,sel[0],sel[1]):null;if(pp)pp.forEach((u,k)=>{if(k)pe.add(key(u,pp[k-1]))});
 const nb=hov>=0?new Set([hov,...r.A[hov]]):null;
 for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const on=D.R[i][j]>=tau-1e-9,k=key(i,j);let c='e2';
  if(on)c+=' on';if(on&&cy.has(k))c+=' cyc';if(pe.has(k))c+=' path';if(nb&&i!==hov&&j!==hov)c+=' dim';$('#l'+i+'_'+j).setAttribute('class',c)}
 for(let k=0;k<N;k++){const c=$('#n'+k);c.style.fill=COL[r.comp[k]%COL.length];c.setAttribute('class','nd'+(sel.includes(k)?' sel':''));
  c.parentNode.setAttribute('class','an'+(nb&&!nb.has(k)?' dim':''))}}
function updateA(){
 const r=lastR=analyze(tau);paintA();$('#tv').textContent=fmt(tau);
 $('#achips').innerHTML=`<span class="chip">${r.m} arestas</span><span class="chip">${r.c} componentes</span><span class="chip">maior bloco: ${r.big}</span><span class="chip ${r.cyc?'no':'ok'}">${r.cyc?'não bipartido · ciclo '+r.cyc.map(x=>D.sh[x]).join('–'):'bipartido'}</span>`;
 const ym=Math.max(...D.E,1),Y=v=>120-v*100/ym,pl=(d,c)=>`<polyline fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" points="${d.map((v,k)=>`${30+k*14},${Y(v)}`).join(' ')}"/>`;
 $('#chart').innerHTML=`<svg viewBox="0 0 330 150"><line x1="30" y1="120" x2="310" y2="120" stroke="var(--mut)"/><line x1="30" y1="14" x2="30" y2="120" stroke="var(--mut)"/>${pl(D.E,'var(--blue)')}${pl(D.K,'var(--red)')}<line x1="${30+tau*280}" y1="10" x2="${30+tau*280}" y2="120" stroke="var(--ink)" stroke-dasharray="4 3"/><text x="30" y="138" text-anchor="middle" style="font-size:11px">0</text><text x="170" y="138" text-anchor="middle" style="font-size:11px">0,5</text><text x="310" y="138" text-anchor="middle" style="font-size:11px">1</text><text x="24" y="24" text-anchor="end" style="font-size:11px">${ym}</text><text x="24" y="124" text-anchor="end" style="font-size:11px">0</text></svg>`;
 $('#mono').innerHTML=`<span class="chip ${D.mono?'ok':'no'}">Teste de monotonia (0 a 1, passo 0,05): ${D.mono?'passou':'falhou'}</span>`;
 let t='<table class="tt"><tr><th>τ</th><th>Arestas</th><th>Componentes</th><th>Maior</th><th>Bipartido</th></tr>';
 for(let k=1;k<=9;k++){const v=k/10,q=analyze(v);t+=`<tr class="${Math.abs(v-tau)<.001?'cur':''}" onclick="setT(${v})"><td>${fmt(v)}</td><td>${q.m}</td><td>${q.c}</td><td>${q.big}</td><td class="${q.cyc?'bad':'good'}">${q.cyc?'não':'sim'}</td></tr>`}
 $('#att').innerHTML=t+'</table>';
 let h='<table class="hm"><tr><th></th>'+D.sh.map(x=>`<th>${x}</th>`).join('')+'</tr>';
 for(let i=0;i<N;i++){h+=`<tr><th>${D.sh[i]}</th>`;for(let j=0;j<N;j++){const v=D.R[i][j],hit=i!==j&&v>=tau-1e-9;
  h+=`<td class="${hit?'hit':''}" style="font-size:${N>10?'.6':'.74'}rem;background:rgba(29,111,181,${Math.max(0,v)*.85});color:${v>.45?'#fff':'var(--ink)'}">${i===j?'1':(N>10?fmt(v).slice(1):fmt(v))}</td>`}h+='</tr>'}
 $('#hm').innerHTML=h+'</table>';pair(r)}
function pick(k){sel=sel.includes(k)?sel.filter(x=>x!==k):[...sel,k].slice(-2);updateA()}
function pair(r){const el=$('#pair');if(sel.length<2){el.textContent=sel.length?`${D.names[sel[0]]} selecionado. Escolha outro.`:'Clique em dois ativos no grafo.';return}
 const[a,b]=sel,v=D.R[a][b],p=path(r.A,a,b);
 el.innerHTML=`<b>ρ(${D.names[a]}, ${D.names[b]}) = ${fmt(v)}</b>: ${v>=tau-1e-9?'ligação direta':'sem ligação direta'}.<br>`+(p?`Mesmo bloco, caminho: ${p.map(x=>D.names[x]).join(' → ')}`:'Blocos diferentes: sem caminho.')}
const AS=$('#asvg');
AS.addEventListener('mouseover',e=>{const g=e.target.closest('.an'),k=g?+g.dataset.k:-1;if(k!==hov){hov=k;paintA()}});
AS.addEventListener('mouseleave',()=>{hov=-1;paintA()});
AS.addEventListener('click',e=>{const g=e.target.closest('.an');if(g)pick(+g.dataset.k)});
$('#pc').innerHTML=PS.map((l,k)=>`<div data-l="${k}">${l.replace(/ /g,'&nbsp;')}</div>`).join('');
load(0);battery();setData('slide');tab(location.hash==='#ativos'?'ativos':'hotel');
