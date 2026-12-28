// Seasons of 4 races, 6 dogs, decks carried over. Usage: node sim.mjs <what> <seasons> ['{"number":value}'] [set of courses, such as speed]
import './engine.js';
const A=globalThis.Agility,R=Math.random,K=Object.keys(A.DOGS);
export const LOG={credit:[],sold:{}};
export function season(kinds,N,plan=[0,1,2,3],styles){
 let decks=[];const pts=kinds.map(()=>0),races=[];let m=A.newMarket(N,R);
 for(const course of plan){m=A.newMarket(N,R);
  const ds=kinds.map((k,i)=>{const d=A.newDog(N,R,k,course,decks[i]);if(styles&&styles[i])d.style=styles[i];return d});
  for(let g=0;g<60&&ds.some(d=>!A.done(d));g++){
   for(const i of A.order(ds,pts,R)){const d=ds[i];A.takeTurn(d,N,R,N.buying==='on'?m:null);LOG.credit.push(d.credit);
    if(N.buying==='on'&&d.credit){const q=A.shop(d,m,N,R);LOG.visits=(LOG.visits||0)+1;LOG.many=(LOG.many||0)+(q.bought.length>1);for(const c of q.bought)LOG.sold[c.name||c.cost+' '+c.v+c.icons]=(LOG.sold[c.name||c.cost+' '+c.v+c.icons]||0)+1}d.credit=0}
   A.endRound(m,N,R)}
  decks=ds.map(A.allCards);
  const place=ds.map(d=>{const b=ds.filter(o=>A.compare(o,d)<0).length,e=ds.filter(o=>A.compare(o,d)===0).length;return b+(e+1)/2});
  ds.forEach((d,i)=>{const b=Math.round(place[i]*2);if(!d.out)pts[i]+=(A.POINTS[Math.floor(place[i])-1]+A.POINTS[Math.ceil(place[i])-1])/2});
  races.push({ds,place,left:m.deck.length+m.row.length});
 }
 return{pts,races}}
const [,,what='dogs',g='400',o='{}',set='classic']=process.argv,G=+g,N={...A.NUMBERS,...JSON.parse(o)};
const avg=(a)=>a.reduce((x,y)=>x+y,0)/a.length,f=(x,n=2)=>x.toFixed(n);
export function dogs(G,N,plan){const st={};K.forEach(k=>st[k]={win:0,n:0,place:[[],[],[],[]],t:[[],[],[],[]],r:[[],[],[],[]],out:0,b:[],x:[]});let left=[];
 for(let s=0;s<G;s++){const ks=K.map(k=>[R(),k]).sort((a,b)=>a[0]-b[0]).slice(0,6).map(x=>x[1]); // six breeds race, the others sit out
  const q=season(ks,N,plan);const mx=Math.max(...q.pts),w=q.pts.filter(p=>p===mx).length;left.push(q.races.at(-1).left);
  ks.forEach((k,i)=>{const z=st[k];z.n++;if(q.pts[i]===mx)z.win+=1/w;q.races.forEach((r,j)=>{z.place[j].push(r.place[i]);z.t[j].push(r.ds[i].turns);z.r[j].push(r.ds[i].refusals);z.out+=r.ds[i].out});z.b.push(avg(q.races.map(r=>r.ds[i].bought))*q.races.length);z.x.push(A.allCards(q.races.at(-1).ds[i]).filter(c=>c.x).length)})}
 let out='';for(const k of K){const z=st[k],h=a=>a.filter(x=>x.length).map(x=>f(avg(x),1)).join('/');out+=`${k.padEnd(8)} wins ${f(100*z.win/z.n,1)}% (even 16.7)  place ${h(z.place)}  turns ${h(z.t)}  refusals ${z.r.filter(x=>x.length).map(x=>f(avg(x))).join('/')}  DQ/race ${f(z.out/z.n/z.place.filter(x=>x.length).length)}  bought/season ${f(avg(z.b),1)}  Excited at end ${f(avg(z.x),1)}\n`}
 return out+`market cards left ${f(avg(left),1)}\n`}
if(what==='dogs'){console.log(o,'\n'+dogs(G,N,A.SETS.find(s=>s.key===set).plan));const c=LOG.credit,t=c.length;console.log('Bond per go: share of goes with at least 1..8:',[1,2,3,4,5,6,7,8].map(k=>(100*c.filter(x=>x>=k).length/t).toFixed(1)+'%').join(' '));console.log('visits buying 2 or more',(LOG.many/LOG.visits).toFixed(2));console.log('sold per season',Object.entries(LOG.sold).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+': '+(v/G).toFixed(2)).join(', '))}
if(what==='tune'){ // best push and bond weight for each kind, against the standard field
 for(const k of K){const res=[];for(const push of [1.5,2,2.5,3,4,5])for(const bond of [.6,1,1.6]){let w=0,p=0;for(let s=0;s<G;s++){const q=season([k,...K,K[s%4]],N,undefined,[{push,bond}]);const mx=Math.max(...q.pts);if(q.pts[0]===mx)w+=1/q.pts.filter(x=>x===mx).length;p+=q.pts[0]}res.push([p/G,w/G,push,bond])}
 res.sort((a,b)=>b[0]-a[0]);console.log(k,res.slice(0,4).map(r=>`push ${r[2]} bond ${r[3]}: ${f(r[0],1)}pts ${f(100*r[1],0)}%`).join(' | '),' worst',f(res.at(-1)[0],1),res.at(-1).slice(2).join())}}
