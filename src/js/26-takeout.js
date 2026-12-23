/* ---------- 9-dart takeout: one number, 9 darts to finish it on a double ----------
   Auto keeps a level (P.tk.lv) that follows you between sessions: up when you finish, more if you were quick, down when you miss. */
const TKR={easy:[41,80],med:[61,120],hard:[101,170]},TKMAX=230;
function tkLv(){return Math.round((P.tk&&P.tk.lv)||{new:45,beginner:60,intermediate:85,expert:120}[LVL()]||60)}
function tkMin(n){return (n<=170&&minOut(n)||[0,0,0,0]).length}
function tkNum(d){const [lo,hi]=d.t==='auto'?[Math.max(41,Math.round(d.lv)-8),Math.min(TKMAX,Math.round(d.lv)+8)]:TKR[d.t];let n,g=0;do n=lo+Math.floor(Math.random()*(hi-lo+1));while(d.log.slice(-4).some(x=>x.n===n)&&g++<20);return n}
function tkStep(lv,k){return Math.max(45,Math.min(TKMAX-8,lv+(!k?-6:k<=6?12:7)))}
function tkSum(d){const o=d.log.filter(x=>x.k);return {n:d.log.length,hit:o.length,darts:o.reduce((a,x)=>a+x.k,0),top:o.reduce((a,x)=>Math.max(a,x.n),0)}}
function tkGo(){const q=S.tks??={n:10,t:'auto'};S.dr={k:'take',t:q.t,tot:q.n,lv:tkLv(),log:[],cur:0};S.dr.cur=tkNum(S.dr);S.view='dr';render();try{scrollTo(0,0)}catch(e){}}
// Finished, or stopped early with at least one number played
function tkEnd(d){if(d.over)return;if(!d.log.length){H.drx();return}d.over=true;const s=tkSum(d),q=P.tk??={n:0,hit:0,darts:0,top:0};q.n+=s.n;q.hit+=s.hit;q.darts+=s.darts;q.top=Math.max(q.top||0,s.top);if(d.t==='auto')q.lv=d.lv;
  dlog('take',Math.round(100*s.hit/s.n),`${s.hit} of ${s.n}${s.hit?` · avg ${(s.darts/s.hit).toFixed(1)} darts · high ${s.top}`:''} · ${{auto:'Auto',easy:'Easy',med:'Medium',hard:'Hard'}[d.t]}`);render()}
function tkView(d){const s=tkSum(d),bt=(a,l,c)=>`<button class="btn${c||''}" data-a="${a}" data-v="take" style="margin-top:8px">${l}</button>`;
  if(d.over)return `<div class="hub"><h1 class="h">${s.hit} of ${s.n} finished</h1><p class="sub">${d.t==='auto'?`Next time starts around ${Math.round(d.lv)}`:'9 darts per number'}</p>
   <section class="card"><div class="tiles2"><div><b>${Math.round(100*s.hit/s.n)}%</b><span>Finished</span></div><div><b>${s.hit?(s.darts/s.hit).toFixed(1):'–'}</b><span>Avg darts per finish</span></div><div><b>${s.top||'–'}</b><span>Highest today</span></div><div><b>${P.tk&&P.tk.top||'–'}</b><span>Highest ever</span></div></div></section>
   <section class="card"><div class="ccl">${d.log.map(x=>`<div><b>${x.n}</b><span class="${x.k?'ok':'no'}">${x.k?x.k+' darts':'Not in 9'}</span></div>`).join('')}</div></section>
   ${drillCmp('take')}${bt('drgo','Go again')}${bt('drnext','Next drill',' alt')}${bt('drshare','Share',' alt')}${bt('drx','Back to Train',' alt')}</div>`;
  const n=d.cur,mn=tkMin(n);
  return `<div class="hub cc chv tkv"><div class="ch"><h1 class="h">9-dart takeout</h1><span class="sub">${s.n+1} of ${d.tot}${s.n?` · ${s.hit} out`:''}</span><button class="k q" data-a="drend" style="min-height:44px">End</button></div>
  <section class="card chnum"><span>Finish on a double</span><b>${n}</b><em>9 darts</em><p>Stay at the board and count your darts.</p></section>
  <p class="lbl tkq">How many darts did it take?</p>
  <div class="chpad">${[1,2,3,4,5,6,7,8,9].map(k=>`<button class="k hitk" data-a="tkin" data-v="${k}" ${k<mn?'disabled':''} aria-label="${k} darts">${k}</button>`).join('')}</div>
  <div class="row chrow">${s.n?'<button class="k q" data-a="tkundo">Undo</button>':''}<button class="k miss" data-a="tkin" data-v="0">Not in 9</button></div></div>`}
Object.assign(H,{
  tkn(v){S.tks.n=+v;render()},tkt(v){S.tks.t=v;render()},
  tkin(v){const d=S.dr,k=+v;if(!d||d.k!=='take'||d.over||k&&k<tkMin(d.cur))return;d.log.push({n:d.cur,k,lv:d.lv});if(d.t==='auto')d.lv=tkStep(d.lv,k);if(d.log.length>=d.tot){tkEnd(d);return}d.cur=tkNum(d);render()},
  tkundo(){const d=S.dr;if(!d||d.over)return;const x=d.log.pop();if(!x)return;d.cur=x.n;d.lv=x.lv;render()}
});
