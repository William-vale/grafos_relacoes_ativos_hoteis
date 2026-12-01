function mulberry32(seed){return function(){let t=seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,1|t);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296;}}
const rand=mulberry32(202611);
function normal(){const u=Math.max(rand(),1e-12),v=rand();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
const names=['BANCO1','BANCO2','BANCO3','ENERG1','ENERG2','VAREJ1','VAREJ2','OURO','ENERG3','TECNO1'];
const sectors={bank:[],energy:[],retail:[],tech:[],gold:[]};
const rows=[];
for(let t=0;t<250;t++){
 const market=normal(),bank=normal(),energy=normal(),retail=normal(),tech=normal(),gold=normal();
 const eps=()=>normal();
 const z={
  BANCO1:0.006*(0.48*market+0.92*bank+0.48*eps()),
  BANCO2:0.006*(0.50*market+0.88*bank+0.50*eps()),
  BANCO3:0.006*(0.46*market+0.90*bank+0.52*eps()),
  ENERG1:0.006*(0.48*market+0.90*energy+0.48*bank+0.50*eps()),
  ENERG2:0.006*(0.52*market+0.92*energy+0.50*eps()),
  VAREJ1:0.006*(0.48*market+0.91*retail+0.50*eps()),
  VAREJ2:0.006*(0.45*market+0.88*retail+0.52*eps()),
  OURO:0.006*(0.02*market-0.18*gold+0.96*eps()),
  ENERG3:0.006*(0.50*market+0.88*energy+0.48*eps()),
  TECNO1:0.006*(0.52*market+0.92*tech+0.50*eps())
 };
 rows.push(names.map(name=>z[name]));
}
const csv=['observacao,'+names.join(','),...rows.map((row,i)=>(i+1)+','+row.map(v=>v.toFixed(8)).join(','))].join('\n')+'\n';
require('fs').writeFileSync('dados_simulados.csv', csv, 'utf8');
function corr(j,k){let a=rows.map(r=>r[j]),b=rows.map(r=>r[k]);let ma=a.reduce((s,x)=>s+x,0)/a.length,mb=b.reduce((s,x)=>s+x,0)/b.length;let num=0,da=0,db=0;for(let i=0;i<a.length;i++){let x=a[i]-ma,y=b[i]-mb;num+=x*y;da+=x*x;db+=y*y;}return num/Math.sqrt(da*db)}
const R=names.map((_,i)=>names.map((_,j)=>corr(i,j)));
for(const count of [8,10]){
 console.log('N',count);
 for(const tau of [.2,.4,.8]){
  const A=Array.from({length:count},()=>[]);let m=0;
  for(let i=0;i<count;i++)for(let j=i+1;j<count;j++)if(R[i][j]>=tau){A[i].push(j);A[j].push(i);m++;}
  let seen=new Set(),sizes=[];
  for(let i=0;i<count;i++)if(!seen.has(i)){let q=[i],s=0;seen.add(i);for(let h=0;h<q.length;h++){let u=q[h];s++;for(let v of A[u])if(!seen.has(v)){seen.add(v);q.push(v)}}sizes.push(s)}
  console.log(tau,'edges',m,'components',sizes.length,'largest',Math.max(...sizes));
 }
}
console.log('CSV chars',csv.length);
