/* ---------- 9-dart takeout: one number, 9 darts to finish it on a double ----------
   Auto keeps a level (P.tk.lv) that follows you between sessions. The steps aim for about half finished, checked with
   simulated players averaging 45 to 65 (35 lands near 43%). Below a 30 average the double itself is the hard part, so most numbers get missed
   whatever their size: the app doesn't suggest this drill to members who are new to darts. The level is the progress number: finish % stays near half on Auto by design.
   P.tkr = an unfinished round on this device, so a closed app or a wandering thumb doesn't lose it. */
const TKR={easy:[20,60],med:[61,110],hard:[111,170]},TKN={auto:'Auto',easy:'Easy',med:'Medium',hard:'Hard',own:'Custom'},TKMAX=230,TKLO=20;
const TKA=[[18.6,20],[25.7,26],[36.9,52],[47.6,80],[58.7,120],[69.1,160],[84.5,205]]; // 01 average -> where Auto settles
function tkFrom(a){if(a<=TKA[0][0])return 20;for(let i=1;i<TKA.length;i++){const [x0,y0]=TKA[i-1],[x1,y1]=TKA[i];if(a<=x1)return y0+(y1-y0)*(a-x0)/(x1-x0)}return 205}
function tkLv(){const q=P.tk;if(q&&q.lv)return Math.round(q.lv);return Math.round(tkFrom(avgOf(myBotLv('x'))))}
// Settings are saved to the account and used by training sessions too
function tkSet(){return P.tks??={n:10,t:'auto',lo:41,hi:120}}
function tkMk(d){return d.t==='own'?d.lo+'–'+d.hi:d.t}
function tkNm(m){return TKN[m]||m}
// Auto also mixes in smaller everyday finishes, about 1 in 4 and never two in a row, once your level is above 70
function tkLow(d){if(d.t!=='auto'||d.lv<70)return false;let s=0;for(let i=d.log.length-1;i>=0&&!d.log[i].low;i--)s++;return s===0?false:s>=4||Math.random()<.25}
function tkMin(n){return (n<=170&&minOut(n)||[0,0,0,0]).length}
function tkNum(d){d.low=tkLow(d);const w=d.lv<40?6:8,[lo,hi]=d.low?[40,Math.round(d.lv)-20]:d.t==='own'?[d.lo,d.hi]:d.t==='auto'?[Math.max(12,Math.round(d.lv)-w),Math.min(TKMAX,Math.round(d.lv)+w)]:TKR[d.t];let n,g=0;do n=lo+Math.floor(Math.random()*(hi-lo+1));while(d.log.slice(-4).some(x=>x.n===n)&&g++<20);return n}
// the first 10 numbers ever move twice as fast, to find your level
// a smaller number moves your level less: finishing it is expected
function tkStep(lv,k,first,low){return Math.max(TKLO,Math.min(TKMAX-8,lv+(low?(k?1:-3):!k?-5:k<=6?6:4)*(first?2:1)))}
function tkSum(d){const o=d.log.filter(x=>x.k);return {n:d.log.length,hit:o.length,darts:o.reduce((a,x)=>a+x.k,0),top:o.reduce((a,x)=>Math.max(a,x.n),0)}}
function tkRun(){const r=P.tkr;return r&&r.e===ME_EMAIL&&Date.now()-r.at<12*3600e3&&r.d.log.length?r:null}
function tkKeep(d){P.tkr=d.log.length?{e:ME_EMAIL,at:Date.now(),d}:null;saveP()}
function tkGo(){const q=tkSet(),r=tkRun();if(r)tkSave(r.d);const m=S.sess&&S.sess.mins[S.sess.i];
  S.dr={k:'take',t:q.t,lo:q.lo,hi:q.hi,tot:m?Math.max(5,Math.min(20,Math.round(m))):q.n,lv:tkLv(),log:[],cur:0};S.dr.lv0=S.dr.lv;S.dr.cur=tkNum(S.dr);S.view='dr';render();try{scrollTo(0,0)}catch(e){}}
// Put a round into the stats. Undo on the results screen takes it back out.
function tkSave(d){P.tkr=null;if(d.over||!d.log.length)return;d.over=true;const s=tkSum(d),q0=P.tk?JSON.stringify(P.tk):'',q=P.tk??={n:0,hit:0,darts:0,top:0};d.top0=q.top||0;q.n+=s.n;q.hit+=s.hit;q.darts+=s.darts;q.top=Math.max(q.top||0,s.top);if(d.t==='auto')q.lv=d.lv;
  const L=((P.dlog||{}).take||[]).filter(x=>x.m===tkMk(d)&&d.t!=='auto').map(x=>x.v);d.best0=L.length?Math.max(...L):null;
  dlog('take',Math.round(100*s.hit/s.n),`${s.hit} of ${s.n}${s.hit?` · ${(s.darts/s.hit).toFixed(1)} darts avg · high ${s.top}`:''} · ${tkNm(tkMk(d))}`);const e=P.dlog.take[P.dlog.take.length-1];e.m=tkMk(d);e.s=s;if(d.t==='auto')e.lv=Math.round(d.lv);d.sv={q:q0,t:e.t};saveP()}
function tkEnd(d){if(d.over)return;if(!d.log.length){P.tkr=null;saveP();H.drx();return}tkSave(d);render()}
function tkRoute(n){if(n>170)return '';const r=simpleRoutes()?simpleOut(n)||checkout(n):checkout(n);return r&&r.length?routeLabel(n,r):''}
function tkSheet(){const q=tkSet(),r=!S.dsave&&tkRun();return `${r?`<button class="btn alt tkres" data-a="tkres">Resume: ${r.d.log.length} of ${r.d.tot} done</button>`:''}${S.dsave?'':`<p class="lbl">Numbers</p>${seg('tkn',q.n,[[5,'5'],[10,'10'],[20,'20']],'segf')}`}<p class="lbl">Difficulty</p>${seg('tkt',q.t,Object.entries(TKN),'segf four tkd')}<p class="sub">${q.t==='auto'?`Starts around ${tkLv()}. Follows how you're doing${tkLv()>=70?', with some smaller finishes mixed in':''}.`:q.t==='own'?'Any numbers from 2 to 230.':`Numbers from ${TKR[q.t].join(' to ')}.`}</p>${q.t==='own'?`<div class="tkown"><label>From <input type="number" data-tk="lo" inputmode="numeric" min="2" max="230" value="${q.lo}"></label><label>To <input type="number" data-tk="hi" inputmode="numeric" min="2" max="230" value="${q.hi}"></label></div>`:''}`}
function tkView(d){const s=tkSum(d),bt=(a,l,c)=>`<button class="btn${c||''}" data-a="${a}" data-v="take">${l}</button>`,last=d.log[d.log.length-1];
  if(d.over){const pc=Math.round(100*s.hit/s.n),l0=Math.round(d.lv0),l1=Math.round(d.lv),nh=s.top>d.top0,early=s.n<d.tot;
   const line=d.t==='auto'?(l1===l0?`Level steady at ${l1}`:l1>l0?`Level ${l0} → ${l1}. Bigger numbers next time.`:`Level ${l0} → ${l1}. Easier numbers next time.`):d.best0==null?`First time on ${tkNm(tkMk(d))}`:pc>d.best0?`Your best on ${tkNm(tkMk(d))} yet (was ${d.best0}%)`:`Your best on ${tkNm(tkMk(d))}: ${d.best0}%`;
   return `<div class="hub tkend"><h1 class="h">${s.hit} of ${s.n} finished</h1><p class="tkline">${line}</p>
   <section class="card"><div class="tiles2"><div><b>${pc}%</b><span>Finished</span></div><div><b>${s.hit?(s.darts/s.hit).toFixed(1):'–'}</b><span>Avg darts per finish</span></div><div${nh?' class="nh"':''}><b>${s.top||'–'}</b><span>${nh?(d.top0?'New highest ever':'Highest finish'):'Highest this round'}</span></div><div><b>${d.t==='auto'?l1:P.tk&&P.tk.top||'–'}</b><span>${d.t==='auto'?'Your level':'Highest ever'}</span></div></div></section>
   <section class="card tklog">${d.log.map(x=>`<div class="${x.k?'ok':'no'}"><b>${x.n}</b><span>${x.k?x.k+(x.k>1?' darts':' dart'):'Not in 9'}</span></div>`).join('')}</section>
   ${bt('drgo','Go again')}<div class="tkbs">${bt('drnext','Next drill',' alt')}${bt('drshare','Share',' alt')}</div><div class="tkbs">${bt('tkundo',early?'Keep playing':'Fix last number',' alt')}${bt('drx','Back to Train',' alt')}</div></div>`}
  const n=d.cur,mn=tkMin(n),rt=tkRoute(n);
  return `<div class="hub cc chv tkv"><div class="ch"><h1 class="h">9-dart takeout</h1><span class="sub">${s.n+1} of ${d.tot}</span><button class="k q" data-a="drend" style="min-height:44px">End</button></div>
  <div class="tkp" role="img" aria-label="${s.hit} finished, ${s.n-s.hit} missed, ${d.tot-s.n} to go">${[...Array(d.tot)].map((_,i)=>`<i class="${i<s.n?(d.log[i].k?'ok':'no'):i===s.n?'on':''}"></i>`).join('')}</div>
  <section class="card chnum"><span>9 darts to finish</span><b aria-live="polite">${n}</b>${!rt?'':S.ccHint?`<em>${esc(rt)}</em>`:'<button class="k q tkr" data-a="cchint">Show route</button>'}<p>${last?`Last: ${last.n} ${last.k?`in ${last.k}`:'missed'}`:'Stay at the board and count your darts.'}</p></section>
  <p class="lbl tkq">How many darts did it take?</p>
  <div class="chpad">${[1,2,3,4,5,6,7,8,9].map(k=>`<button class="k hitk" data-a="tkin" data-v="${k}" ${k<mn?'disabled':''} aria-label="${k} darts">${k}</button>`).join('')}</div>
  <div class="row chrow">${s.n?'<button class="k q" data-a="tkundo">Undo</button>':''}<button class="k miss" data-a="tkin" data-v="0">Not in 9</button></div></div>`}
// Stats > Drills > 9-dart takeout
function tkDetail(){const A=(P.dlog&&P.dlog.take)||[],q=P.tk||{},L=A.filter(x=>x.lv).slice(-30),W=600,H0=140,vs=L.map(x=>x.lv),lo=Math.min(...vs),hi=Math.max(...vs),pad=hi-lo||1,pts=vs.map((v,i)=>`${(i/(vs.length-1||1)*W).toFixed(1)},${(H0-10-(v-lo)/pad*(H0-20)).toFixed(1)}`).join(' ');
  return `<div class="hub"><div class="ch"><h1 class="h">9-dart takeout</h1><button class="k q" data-a="dstat" data-v="" style="min-height:44px">Back</button></div>
  <section class="card"><div class="tiles2">${tkTiles(q)}</div>${L.length>1?`<p class="lbl">Your level over time <span class="sub">· Auto rounds</span></p><svg class="chart" style="height:110px" viewBox="0 0 ${W} ${H0}" preserveAspectRatio="none" role="img" aria-label="Level from ${vs[0]} to ${vs[vs.length-1]}"><polyline points="${pts}" class="line"/></svg>`:'<p class="sub">Play two Auto rounds to see a trend.</p>'}</section>
  <section class="card"><h2>Last 10 sessions</h2>${A.length?`<div class="mh">${A.slice(-10).reverse().map(x=>`<div class="chal"><span><b>${x.v}%</b><small>${esc(x.lab||'')}</small></span><i class="sub">${new Date(x.t).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</i></div>`).join('')}</div>`:'<p class="sub">No sessions yet.</p>'}</section></div>`}
function tkTiles(q){return [[q.lv?Math.round(q.lv):'–','Your level'],[q.top||'–','Highest finish'],[q.n?Math.round(100*q.hit/q.n)+'%':'–','Finished, all time'],[q.hit?(q.darts/q.hit).toFixed(1):'–','Avg darts per finish']].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}
function tkShare(){const L=(P.dlog&&P.dlog.take)||[],x=L[L.length-1],s=x&&x.s;return s?`9-dart takeout on Ton+ Society: ${s.hit} of ${s.n} finished${s.hit?`, ${(s.darts/s.hit).toFixed(1)} darts on average, highest ${s.top}`:''}.`:''}
Object.assign(H,{
  tkn(v){tkSet().n=+v;saveP();render()},tkt(v){tkSet().t=v;saveP();render()},
  dset(v){S.dsave=true;S.dsheet=v;render()},
  tkres(){const r=tkRun();S.dsheet=null;if(!r){render();return}S.dr=r.d;S.ccHint=false;S.view='dr';render();try{scrollTo(0,0)}catch(e){}},
  // a second tap right after the first (double tap, bouncing screen) must not answer the next number
  tkin(v){const d=S.dr,k=+v,now=Date.now();if(!d||d.k!=='take'||d.over||k&&k<tkMin(d.cur)||now-(d.at||0)<500)return;d.at=now;const top=Math.max((P.tk&&P.tk.top)||0,tkSum(d).top);
    if(k&&top&&d.cur>top&&d.log.length+1<d.tot)cel(String(d.cur),'New high');d.log.push({n:d.cur,k,lv:d.lv,low:d.low});if(d.t==='auto')d.lv=tkStep(d.lv,k,((P.tk&&P.tk.n)||0)+d.log.length<=10,d.low);S.ccHint=false;if(d.log.length>=d.tot){tkEnd(d);return}d.cur=tkNum(d);tkKeep(d);render()},
  tkundo(){const d=S.dr;if(!d||d.k!=='take')return;const full=d.log.length>=d.tot;
    if(d.over){d.over=false;const L=P.dlog.take;if(d.sv&&L.length&&L[L.length-1].t===d.sv.t)L.pop();if(d.sv)P.tk=d.sv.q?JSON.parse(d.sv.q):undefined;d.sv=null;if(!full){tkKeep(d);render();return}}
    const x=d.log.pop();if(!x)return;d.cur=x.n;d.lv=x.lv;d.low=x.low;d.at=0;S.ccHint=false;tkKeep(d);render()}
});
addEventListener('keydown',e=>{const d=S&&S.dr;if(!d||d.k!=='take'||d.over||S.view!=='dr'||S.sessMenu||kbEd(e.target)||e.repeat)return;if(/^\d$/.test(e.key))H.tkin(e.key)});
document.addEventListener('change',e=>{const t=e.target;if(!t.matches||!t.matches('[data-tk]'))return;const q=tkSet(),v=Math.round(+t.value);q[t.dataset.tk]=Math.max(2,Math.min(230,v||(t.dataset.tk==='lo'?41:120)));
  if(q.lo>q.hi){const x=q.lo;q.lo=q.hi;q.hi=x}saveP();document.querySelectorAll('[data-tk]').forEach(i=>{i.value=q[i.dataset.tk]})});
