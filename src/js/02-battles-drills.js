function vBattles(){const b=(P.cc||{}),r=b.rating||1000,bt=b.battle||{w:0,l:0},ch=S.chal??[];S.chal=ch;
  return `<div class="hub play2 bat2"><div class="shead"><h1 class="h">Battles</h1><button class="gear glab" data-a="bhow" aria-label="How battles work"><span class="bi">i</span><span>How it works</span></button></div>
  <button class="pagain" data-a="bsheet"><span class="pa1">Checkout Battle</span><b>Start a battle</b><small>Rating ${r.toLocaleString()} · ${rankOf(r)} · record ${bt.w}–${bt.l}</small><i aria-hidden="true">▶</i></button>
  <section class="scard llist"><button class="lrow" data-a="chalnew"><span><b>Challenge a friend</b><small>Same drill, same numbers. Scores stay hidden until you've both played</small></span><em>›</em></button></section>
  <section class="card"><div class="ch"><h2>Battle ratings</h2><span class="sub">by difficulty</span></div><div class="tiles2">${[['easy','Easy'],['2','Medium'],['3','Hard'],['mix','Mix']].map(([k,l])=>{const v=(P.cc?.ratings||{})[k];return v==null?`<div class="ur"><b>–</b><span>${l} · Unrated</span></div>`:`<div><b>${v}</b><span>${l} · ${rankOf(v)}</span></div>`}).join('')}</div></section>
  ${duelsCard()}
  ${boardCard()}
  </div>${S.dsh?duelSheet():''}${S.bhow?`<div class="scrim" data-a="bhowx"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" tabindex="-1"><div class="grab"></div><div class="shead"><h2>How battles work</h2><button class="k q done" data-a="bhowx">Close</button></div><ul class="howto">
    <li><b>Checkout Battle:</b> you and an opponent get the same random finish each round, one visit (3 darts) each.</li>
    <li><b>Winning a round:</b> fewest darts to check out takes it. A miss loses to any checkout. Same darts, or both miss, and nobody scores.</li>
    <li><b>Challenge rounds:</b> now and then you both get one double instead. Take turns, 3 darts each. First to hit it wins the round, and whoever threw second gets a last chance to match.</li>
    <li><b>Double or nothing:</b> the winner can risk the point on a new double. Hit it first again for 2; lose it and the point is gone. You can skip any time.</li>
    <li><b>Winning the battle:</b> first to the rounds you pick (3, 5 or 10), or play unlimited and stop when you like.</li>
    <li><b>Rating:</b> your Battle rating starts at 1000 and uses the same club ranks as 01 and Cricket. No handicaps. Battles against a bot are just for fun and unrated.</li>
    <li><b>Duels:</b> challenge a member to Bob's 27 or the Checkout Challenge. You both play the same drill (same finishes), and their score stays hidden until you've played. 3 days to play; a tie goes to one checkout, fewest darts wins.</li><li><b>Weekly board:</b> everyone's best of 3 tries. Resets Monday at midnight Eastern. Top 3 are named in Monday's recap.</li></ul></div>`:''}${S.bsheet?`<div class="scrim" data-a="bsheetx"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" tabindex="-1"><div class="grab"></div><div class="shead"><h2>Checkout Battle</h2><button class="k q done" data-a="bsheetx">Close</button></div>${ccCard(true).replace('<section class="card">','<div>').replace(/<div class="ch">.*?<\/div>/,'').replace(/<\/section>$/,'</div>')}</div>`:''}`}
function vCC(){const c=S.cc,N=c.players,fin=c.over,R=c.rounds;
  const sb=`<div class="ccsb">${N.map((n,i)=>{const t=ccStats(c,i);return `<div class="${!fin&&c.turn===i?'on':''}"><b>${esc(n)}</b>${c.battle?`<span class="big2">${t.won}</span><small>rounds won</small>`:''}<span>${t.hits}/${t.att} · ${t.pct}%</span><small>avg ${t.avg} darts per checkout</small></div>`}).join('')}</div>`;
  if(fin){const t=N.map((_,i)=>ccStats(c,i));const w=c.battle?(t[0].won===t[1].won?'Tied battle':`${esc(N[t[0].won>t[1].won?0:1])} wins`):'Session complete';
    return `<div class="hub"><h1 class="h">${w}</h1><p class="sub">Checkout Challenge · ${c.res[0].length} round${c.res[0].length===1?'':'s'} · ${{easy:'Easy',2:'2-dart',3:'3-dart',mix:'Mixed'}[c.type]} finishes${c.rd?` · ${{easy:'Easy',2:'2-dart',3:'3-dart',mix:'Mix'}[c.type]} battle rating ${c.rd[0]} → <b>${c.rd[1]}</b> (${c.rd[1]>=c.rd[0]?'+':''}${c.rd[1]-c.rd[0]})`:''}</p>${sb}
    <section class="card"><h2>Rounds</h2><div class="ccl">${c.nums.slice(0,c.res[0].length).map((n,k)=>`<div><b>${chLab(n)}</b>${N.map((_,i)=>{const x=c.res[i][k],cw=c.cw&&c.cw[k];if(cw)return `<span class="${cw.p&&cw.w===i?'ok':''}">${cw.p&&cw.w===i?'+'+cw.p:'–'}</span>`;return `<span class="${x?'ok':'no'}">${x?x+' dart'+(x>1?'s':''):isCh(n)?'Not hit':'Miss'}</span>`}).join('')}</div>`).join('')}</div></section>
    <button class="btn" data-a="ccgo">Play again</button><button class="btn alt" data-a="ccx" style="margin-top:8px">Back to Train</button></div>`}
  const n=c.nums[c.i];if(isCh(n))return chView(c,n);const o=minOut(n).length;
  return `<div class="hub cc"><div class="ch"><h1 class="h">Round ${c.i+1}</h1><span class="sub">${c.fixed?`of ${c.fixed} · challenge from ${esc(c.chal)}`:R?`First to ${R}`:'Unlimited'}</span><button class="k q" data-a="ccend" style="min-height:44px">End</button></div>${sb}
  <section class="card ccnum"><span>${c.battle?esc(N[c.turn])+' to throw':'Take it out'}</span><b>${n}</b>${S.ccHint?`<em>${checkout(n).map(d=>d.l).join(' ')}</em>`:`<button class="k q" data-a="cchint" style="min-height:40px">Show route</button>`}</section>
  <div class="ccbtn">${[1,2,3].map(k=>`<button class="k go" data-a="ccin" data-v="${k}" ${k<o?'disabled':''}>Out in ${k}</button>`).join('')}<button class="k" data-a="ccin" data-v="0">Missed</button></div>
  ${c.res[0].length||c.turn?'<button class="k q" data-a="ccundo">Undo</button>':''}</div>`}
function ccSave(c){P.cc??={};chSave(c);if(c.battle){tried('battle');P.cc.lastB=Date.now()}if(c.comp){compDone(c.comp,c.res[0].reduce((a,x)=>a+Math.min(x||9,9),0)+9*Math.max(0,(c.fixed||0)-c.res[0].length))}if(c.battle)count('feature:battle-'+c.type);if(!c.battle&&!c.fixed){const t0=ccStats(c,0);if(t0.att)dlog('cc',t0.pct,`${t0.hits}/${t0.att} · avg ${t0.avg} darts`);if(t0.att){const L=P.dlog.cc;L[L.length-1].ty=c.type}}if(c.fixed){const x=S.chal.find(z=>z.who===c.chal&&z.dir==='in');if(x){const t=ccStats(c,0);x.dir='done';x.mine=`${t.hits} of 10 out · ${t.avg} avg darts`;x.st='Result sent to '+c.chal}return}const t=ccStats(c,0);
  if(!c.battle&&t.att>=10&&(!P.cc.solo||t.pct>P.cc.solo.pct))P.cc.solo=t;
  if(c.battle){const b=P.cc.battle??={w:0,l:0};const a=ccStats(c,0).won,z=ccStats(c,1).won;if(a!==z){a>z?b.w++:b.l++;
    const R=P.cc.ratings??={},tk=c.type,me=R[tk]||1000,op=1000,exp=1/(1+10**((op-me)/400)),K=(b.w+b.l)<=10?64:32,nw=Math.round(me+K*((a>z?1:0)-exp));c.rd=[me,nw];R[tk]=nw;P.cc.rating=Math.max(...Object.values(R))}}
  saveP()}


/* ---------- Training drills: Treble scoring, Cricket puzzles, Game of Nine ---------- */
const PZ=[
 {id:1,r:800,you:{m:{20:3},p:0},opp:{m:{19:3},p:19},q:'You trail 0–19. Where do your 3 darts go?',
  o:[['t20','T20, scoring on your 20'],['t19','T19, closing their 19'],['t18','T18, opening 18']],a:'t20',
  why:{t20:'You own 20 and they haven\'t closed it. One treble is 60 points and the lead.',t19:'Closing 19 stops them scoring, but you\'re still 19 behind with nothing on the board. Take the lead first, then cover.',t18:'Opening a new number takes 3 marks before it scores anything. You already have a scoring number (20). Use it.'}},
 {id:2,r:900,you:{m:{20:3,15:3},p:0},opp:{m:{19:3},p:50},q:'You trail 0–50. Which of your numbers do you score on?',
  o:[['t20','T20'],['t15','T15'],['t19','T19, closing their 19']],a:'t20',
  why:{t20:'Both 20 and 15 are yours, but one T20 (60) beats their 50. A T15 is only 45, so you\'d still trail.',t15:'15 is yours too, but a T15 is 45 points: still behind 50. Score on your biggest open number.',t19:'Covering 19 leaves you 50 behind with no points. Lead first.'}},
 {id:3,r:1000,you:{m:{20:3,19:3},p:0},opp:{m:{20:3,18:3},p:36},q:'You trail 0–36. 20 is closed by both of you. What now?',
  o:[['t20','T20'],['t19','T19, scoring on 19'],['t18','T18, closing their 18']],a:'t19',
  why:{t20:'20 is dead: both sides closed it, so it scores nothing for anyone. Every dart there is wasted.',t19:'19 is yours and still open for them, so it scores. Two T19s (57 each) put you well in front.',t18:'Covering 18 stops their points but leaves you 36 behind. Get the lead on 19 first.'}},
 {id:4,r:1050,you:{m:{18:3},p:54},opp:{m:{20:3},p:60},q:'You trail 54–60. They own 20 and you have no marks there. Best plan for this turn?',
  o:[['lead','One dart at 18 for the lead, then go at 20 to cover'],['cover','All three darts at 20 to close it'],['score','All three darts at 18 for points']],a:'lead',
  why:{lead:'Any 18 puts you ahead (72–60). Once you lead, the remaining darts go to closing their 20 so they can\'t score their way back.',cover:'Closing 20 without the lead means they can still out-score you on other numbers, and you stay behind. One 18 first.',score:'Piling points on 18 builds a lead, but their 20 stays open and they score 60 a treble right back. Take the lead, then cover.'}},
 {id:5,r:1150,you:{m:{20:3,19:3,18:3,17:3,16:3,15:3,25:2},p:200},opp:{m:{20:3,19:3,18:3,17:3,16:3,15:3},p:225},q:'Every number is closed by both of you. You trail 200–225 with 2 marks on the bull. What do you throw at?',
  o:[['bull','Bull'],['t20','T20'],['t15','T15']],a:'bull',
  why:{bull:'Bull is the only live number. One more mark closes it for you, and every bull after that scores 25 (outer) or 50 (bullseye) toward the lead.',t20:'20 is closed on both sides. It can\'t score.',t15:'15 is closed on both sides. It can\'t score.'}},
 {id:6,r:1250,you:{m:{20:3,19:1},p:20},opp:{m:{19:3,18:3},p:57},q:'You trail 20–57. They own 19 and 18. Pick the plan that takes the lead fastest.',
  o:[['t20','T20 until you\'re ahead'],['t19','Two darts to close 19, then 20'],['t18','Close 18 first']],a:'t20',
  why:{t20:'You need 38+. One T20 is 60 and the lead. 20 is the only number where your marks turn straight into points.',t19:'Covering 19 is right once you lead. Doing it first leaves you 37 behind with 1 dart left.',t18:'Closing 18 takes all 3 darts and scores nothing. You\'d still trail by 37.'}},
 {id:7,r:1350,you:{m:{20:3,19:3},p:40},opp:{m:{20:2,19:3,17:3},p:51},q:'You trail 40–51. They\'re one mark from closing your 20. What\'s the right first dart?',
  o:[['t20','T20 now, before they close it'],['t19','T19'],['t17','T17, closing their 17']],a:'t20',
  why:{t20:'20 is about to die: one more mark from them and it scores nothing. Cash it in while it\'s open. A single 20 already takes the lead (60–51).',t19:'19 is closed by both of you, so it scores nothing.',t17:'Covering 17 matters, but next turn they\'ll likely close 20 and your best scoring number is gone. Score on 20 while you can.'}}
];
const mk=n=>n>=3?'Ⓧ':n===2?'X':n===1?'/':'';
function pzBoard(z){return `<table class="pzb2"><thead><tr><th>You <b>${z.you.p}</b></th><th></th><th>Them <b>${z.opp.p}</b></th></tr></thead><tbody>${[20,19,18,17,16,15,25].map(n=>`<tr><td>${mk(z.you.m[n]||0)}</td><td class="n">${n===25?'Bull':n}</td><td>${mk(z.opp.m[n]||0)}</td></tr>`).join('')}</tbody></table>`}
function dExtra(k,prog){const L=(P.dlog&&P.dlog[k])||[],M=DMETA[k];let best='';if(L.length&&M){const v=L.map(x=>x.v);const b=(M[2]?Math.max:Math.min)(...v);best=/%/.test(M[1])?`Your best: ${b}%`:`Your best: ${b} ${M[1].toLowerCase()}`}
  return `<div class="dprog"><div class="dbar"><i style="width:${Math.round(Math.max(0,Math.min(1,prog))*100)}%"></i></div>${best?`<span>${esc(best)}</span>`:''}</div>`}
function vDrill(){const d=S.dr;
 if(d.k==='loose'){const left=d.end-Date.now(),done=d.over||left<=0,ss=S.sess,nx=ss&&ss.keys[ss.i+1];
  return `<div class="hub loose"><h1 class="h">${done?'Warmed up':'Loosen up'}</h1><p class="sub">${done?'Arm feels good? On to the real work.':'Throw at anything on the board. No scoring, no pressure: just find your rhythm.'}</p>
   <section class="card ltime"><b id="lstime">${done?'0:00':fmtT(left)}</b><span>${d.m} minute warm-up</span></section>
   ${done?(ss?'':`<button class="btn" data-a="tab" data-v="train">Back to Train</button>`):`<button class="btn" data-a="lsdone">I'm warm${nx?': next drill':''}</button><button class="btn alt" data-a="lsadd" style="margin-top:8px">+1 minute</button>`}
   ${done&&ss?`<button class="btn" data-a="sessnext">${nx?'Next: '+DR[nx][0]:'Finish session'}</button>`:''}</div>`}
 if(d.k==='treble'){const N=d.n,done=d.v*3>=N,hits=d.h.reduce((a,b)=>a+b,0),thrown=Math.min(d.v*3,N),pct=thrown?Math.round(100*hits/thrown):0,left=N-thrown,last=Math.min(3,left);
  if(done){const best=P.tb?.[d.t+'-'+N];return `<div class="hub"><h1 class="h">${pct}% trebles</h1><p class="sub">T${d.t} · ${hits} of ${N} darts${best!=null?` · best ${best}%`:''}</p>
   <section class="card"><div class="tiles2"><div><b>${hits}</b><span>Trebles</span></div><div><b>${pct}%</b><span>Treble rate</span></div></div></section>
   ${drillCmp('treble')}<button class="btn" data-a="drgo" data-v="treble">Go again</button><button class="btn alt" data-a="drnext" data-v="treble" style="margin-top:8px">Next drill</button><button class="btn alt" data-a="drshare" data-v="treble" style="margin-top:8px">Share</button><button class="btn alt" data-a="drx" style="margin-top:8px">Back to Train</button></div>`}
  return `<div class="hub cc"><div class="ch"><h1 class="h">T${d.t}</h1><button class="k q" data-a="drend" style="min-height:44px">End</button></div>
  ${dExtra('treble',thrown/N)}<section class="card ccnum"><span>Darts ${thrown} of ${N}</span><b>${hits}</b><em>trebles · ${pct}%</em></section>${d.h.length?`<div class="drecent" aria-label="Last visits">${d.h.slice(-5).map(x=>`<span class="${x?'hit':''}">${x} T</span>`).join('')}</div>`:''}
  <p class="lbl" style="text-align:center">How many trebles this visit?</p>
  <div class="ccbtn four">${[0,1,2,3].filter(k=>k<=last).map(k=>`<button class="k ${k?'go':''}" data-a="tbin" data-v="${k}">${k}</button>`).join('')}</div>
  ${d.v?'<button class="k q" data-a="tbundo">Undo</button>':''}</div>`}
 if(d.k==='puzzle'){const z=PZ[d.i%PZ.length],a=d.ans;
  return `<div class="hub cc"><div class="ch"><h1 class="h">Cricket puzzle</h1><span class="pill2">Rating ${P.pzr||1000}</span></div>
  <section class="card">${pzBoard(z)}<p style="margin:12px 0 0"><b>${esc(z.q)}</b></p><p class="sub">Puzzle ${z.r} · streak ${d.st}</p></section>
  ${a?`<section class="card ${a===z.a?'pzok':'pzno'}"><h2>${a===z.a?'Correct':'Not quite'}</h2><p>${esc(z.why[a])}</p>${a!==z.a?`<p class="sub"><b>Right answer:</b> ${esc(z.o.find(o=>o[0]===z.a)[1])}. ${esc(z.why[z.a])}</p>`:''}<p class="sub">Rating ${d.rd[0]} → ${d.rd[1]} (${d.rd[1]>=d.rd[0]?'+':''}${d.rd[1]-d.rd[0]})</p></section>
   <button class="btn" data-a="pznext">Next puzzle</button><button class="btn alt" data-a="drx" style="margin-top:8px">Done</button>`
  :`<div class="pzopts">${z.o.map(([k,l])=>`<button class="k" data-a="pzans" data-v="${k}">${esc(l)}</button>`).join('')}</div>`}</div>`}
 if(d.k==='dbl'){const t=d.list[d.li],lab=t===25?'Bull':'D'+t,hs=d.hits[t]||0,ds=d.darts[t]||0;
  if(d.over){const tot=d.list.reduce((a,x)=>[a[0]+(d.hits[x]||0),a[1]+(d.darts[x]||0)],[0,0]);return `<div class="hub"><h1 class="h">Doubles: ${tot[1]?Math.round(100*tot[0]/tot[1]):0}%</h1><p class="sub">${tot[0]} of ${tot[1]} darts</p>
   <section class="card"><div class="ccl">${d.list.filter(x=>d.darts[x]).map(x=>`<div><b>${x===25?'Bull':'D'+x}</b><span>${d.hits[x]||0}/${d.darts[x]}</span><span class="ok">${Math.round(100*(d.hits[x]||0)/d.darts[x])}%</span></div>`).join('')}</div></section>
   ${drillCmp('dbl')}<button class="btn" data-a="drgo" data-v="dbl">Go again</button><button class="btn alt" data-a="drnext" data-v="dbl" style="margin-top:8px">Next drill</button><button class="btn alt" data-a="drshare" data-v="dbl" style="margin-top:8px">Share</button><button class="btn alt" data-a="drx" style="margin-top:8px">Back to Train</button></div>`}
  const tot=d.list.reduce((a,x)=>[a[0]+(d.hits[x]||0),a[1]+(d.darts[x]||0)],[0,0]),nx=d.list.length>1?d.list[(d.li+1)%d.list.length]:null;
  return `<div class="hub cc"><div class="ch"><h1 class="h">Doubles practice</h1><span class="sub">Visit ${Math.min(d.tot,(d.vis||0)+1)} of ${d.tot}</span><button class="k q" data-a="drend" style="min-height:44px">End</button></div>
  ${d.list.length>1?`<div class="g9row">${d.list.map((x,i)=>`<span class="${i===d.li?'on':''}">${x===25?'Bull':'D'+x}</span>`).join('')}</div>`:''}
  <section class="card ccnum"><span>Throw 3 darts at</span><b>${lab}</b><em>This double ${hs}/${ds}${nx!=null?' · next '+(nx===25?'Bull':'D'+nx):''} · overall ${tot[1]?Math.round(100*tot[0]/tot[1]):0}%</em></section>
  <p class="sub" style="text-align:center;margin:0">How many hit ${lab}?</p>
  <div class="ccbtn dbl4">${[0,1,2,3].map(k=>`<button class="k ${k?'go':''}" data-a="dbin" data-v="${k}">${k?k+' hit'+(k>1?'s':''):'None'}</button>`).join('')}</div>
  ${d.hist.length?'<button class="k q" data-a="dbundo">Undo</button>':''}</div>`}
 if(d.k==='take')return tkView(d);
 if(d.k==='ladder'){const N=d.dn,n=d.cur;
  if(d.i>=10)return `<div class="hub"><h1 class="h">Ladder · best ${d.best||'none'}</h1><p class="sub">Started at ${d.start} · ${N} darts per number · ${d.outs} of 10 finished</p>
   <section class="card"><div class="ccl">${d.log.map(x=>`<div><b>${x.n}</b><span class="${x.k?'ok':'no'}">${x.k?'Out in '+x.k:'Missed'}</span><span>→ ${x.next}</span></div>`).join('')}</div></section>
   ${drillCmp('ladder')}<button class="btn" data-a="drgo" data-v="ladder">Go again</button><button class="btn alt" data-a="drnext" data-v="ladder" style="margin-top:8px">Next drill</button><button class="btn alt" data-a="drshare" data-v="ladder" style="margin-top:8px">Share</button><button class="btn alt" data-a="drx" style="margin-top:8px">Back to Train</button></div>`;
  const mo=minOut(n)?.length||4;
  return `<div class="hub cc"><div class="ch"><h1 class="h">121 ladder</h1><span class="sub">Number ${d.i+1} of 10 · best ${d.best||'–'}</span></div>
  <section class="card ccnum"><span>${N} darts to finish</span><b>${n}</b>${S.ccHint?`<em>${(checkout(n)||[]).map(x=>x.l).join(' ')}</em>`:`<button class="k q" data-a="cchint" style="min-height:40px">Show route</button>`}</section>
  <div class="ladpad">${[...Array(N)].map((_,k)=>`<button class="k go" data-a="ladin" data-v="${k+1}" ${k+1<mo?'disabled':''}>Out in ${k+1}</button>`).join('')}<button class="k" data-a="ladin" data-v="0">Missed</button></div>
  <p class="note" style="text-align:center">Out: +10 · Missed: −1</p>${d.log.length?'<button class="k q" data-a="ladundo">Undo</button>':''}</div>`}
 if(d.k==='atd'){const T=[...Array(20)].map((_,i)=>i+1).concat(25),lab=i=>T[i]===25?'Bull':'D'+T[i],done=d.ti>=T.length;
  if(done)return `<div class="hub"><h1 class="h">Around the doubles · ${d.darts} darts</h1><p class="sub">D1 to Bull${P.atd!=null?` · best ${P.atd} darts`:''}</p>${drillCmp('atd')}<button class="btn" data-a="drgo" data-v="atd">Go again</button><button class="btn alt" data-a="drnext" data-v="atd" style="margin-top:8px">Next drill</button><button class="btn alt" data-a="drshare" data-v="atd" style="margin-top:8px">Share</button><button class="btn alt" data-a="drx" style="margin-top:8px">Back to Train</button></div>`;
  const slots=[0,1,2].map(k=>{const x=d.v[k];return `<span class="${x?x.h?'ok':'no':''}">${x?`${x.l} ${x.h?'✓':'✕'}`:'Dart '+(k+1)}</span>`}).join('');
  return `<div class="hub cc"><div class="ch"><h1 class="h">Around the doubles</h1><button class="k q" data-a="drend" style="min-height:44px">End</button></div>
  ${dExtra('atd',d.ti/21)}<section class="card ccnum"><span>Now on</span><b>${lab(d.ti)}</b><em>${d.ti} of 21 done · ${d.darts} darts</em></section>
  <div class="g9row atd">${slots}</div>
  <div class="ccbtn"><button class="k go" data-a="atdin" data-v="1">Hit ${lab(d.ti)}</button><button class="k" data-a="atdin" data-v="0">Miss</button></div>
  ${d.hist.length?'<button class="k q" data-a="atdundo">Undo</button>':''}</div>`}
 if(d.k==='nine'){const T=[20,19,18,17,16,15],N=d.n;
  if(d.over)return `<div class="hub"><h1 class="h">Game of Nine complete</h1><p class="sub">${N} in a row per number · finished in ${d.darts} darts${P.g9?.[N]!=null?` · best ${P.g9[N]}`:''}</p>
   <section class="card"><div class="tiles2">${T.map(t=>`<div><b>${d.used[t]}</b><span>darts on ${t}</span></div>`).join('')}<div><b>${d.bt}</b><span>bull turns</span></div></div></section>
   ${drillCmp('nine')}<button class="btn" data-a="drgo" data-v="nine">Go again</button><button class="btn alt" data-a="drnext" data-v="nine" style="margin-top:8px">Next drill</button><button class="btn alt" data-a="drshare" data-v="nine" style="margin-top:8px">Share</button><button class="btn alt" data-a="drx" style="margin-top:8px">Back to Train</button></div>`;
  const bull=d.ti>=T.length,cur=bull?'Bull':T[d.ti];
  return `<div class="hub cc"><div class="ch"><h1 class="h">Game of Nine</h1><button class="k q" data-a="drend" style="min-height:44px">End</button></div>
  <div class="g9row">${T.map((t,i)=>`<span class="${i<d.ti?'ok':i===d.ti?'on':''}">${t}</span>`).join('')}<span class="${bull?'on':''}">Bull</span></div>
  <section class="card ccnum"><span>${bull?'Hit a bull every turn':'Stay inside the wedge'}</span><b>${cur}</b><em>${bull?`${d.bs} of 3 turns in a row`:`${d.c} of ${N} in a row`}</em><span>${d.darts} darts so far</span></section>
  <div class="ccbtn">${bull?`<button class="k go" data-a="g9bull" data-v="1">Hit a bull this turn</button><button class="k" data-a="g9bull" data-v="0">No bull</button>`
   :`<button class="k go" data-a="g9" data-v="1">In the ${cur}</button><button class="k" data-a="g9" data-v="0">Outside</button>`}</div>
  ${d.hist.length?'<button class="k q" data-a="g9undo">Undo</button>':''}</div>`}
}
function drillsCard(){const t=S.drs??={tt:20,tn:33,g9:3};
 return `<section class="card"><div class="ch"><h2>Treble scoring</h2><span class="sub">Scoring</span></div>
  <p class="sub">Pick T20 or T19 and throw. Count the trebles; you get your treble rate at the end.</p>
  ${seg('drtt',t.tt,[[20,'T20'],[19,'T19']],'segf')}${seg('drtn',t.tn,[[33,'33 darts'],[66,'66 darts'],[99,'99 darts']],'segf')}
  <button class="btn" data-a="drgo" data-v="treble">Start</button></section>
 <section class="card"><div class="ch"><h2>Cricket puzzles</h2><span class="pill2">Rating ${P.pzr||1000}</span></div>
  <p class="sub">A random Cricket situation on a real board. Throw your turn and take the points lead. Lose the race and you'll see what went wrong and the best play. Keeps going until you stop.</p>
  <button class="btn" data-a="pzgo">Play puzzles</button></section>
 <section class="card"><div class="ch"><h2>Three-mark game</h2><span class="sub">Cricket</span></div>
  <p class="sub">Hit 3 marks on 20 in one turn to move to 19, then down to 15 and the bull. Fall short and it's back to the 20s.</p>
  <button class="btn" data-a="gatego">Start</button></section>
 <section class="card"><div class="ch"><h2>Game of Nine</h2><span class="sub">Grouping</span></div>
  <p class="sub">Hit the 20 wedge (any single, double or treble) the set number of darts in a row, then 19, down to 15. A dart outside the wedge resets that number to zero. Finish with a bull in 3 turns in a row.</p>
  ${seg('drg9',t.g9,[[3,'3 in a row'],[6,'6 in a row'],[9,'9 in a row']],'segf')}
  <button class="btn" data-a="drgo" data-v="nine">Start</button></section>`}


/* ---------- Cricket drills played on a real board: Puzzles (random scenarios) and Three-mark game ---------- */
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
function pzGen(target){
  const C=[['own',850],['dead',1050],['lead',1150],['cash',1250],['bull',1000],['open',1400]];
  const w=C.map(([,r])=>Math.exp(-Math.abs(r-target)/220));let x=Math.random()*w.reduce((a,b)=>a+b,0),ci=0;while((x-=w[ci])>0)ci++;
  const [k,base]=C[ci],Y=[0,0],mk=[CR.map(()=>0),CR.map(()=>0)];let cp=[0,0],d,val,yi;
  const noise=(skip)=>CR.forEach((_,i)=>{if(skip.includes(i)||i===6)return;mk[0][i]=ri(0,2);mk[1][i]=Math.random()<.35?3:ri(0,2)});
  if(k==='bull'){CR.forEach((_,i)=>{if(i<6){mk[0][i]=3;mk[1][i]=3}});mk[0][6]=ri(1,2);mk[1][6]=ri(0,2);d=ri(1,20);cp=[ri(4,12)*10,0];cp[1]=cp[0]+d;return{mk,cp,k,r:base+Math.round(d*4)}}
  if(k==='open'){const n=ri(1,4);noise([]);CR.forEach((_,i)=>{if(i<6&&mk[0][i]>=3)mk[1][i]=3});mk[0][n]=0;mk[1][n]=ri(0,1);val=CR[n];d=ri(1,val);cp=[ri(0,6)*10,0];cp[1]=cp[0]+d;
    if(!CR.some((_,i)=>i<6&&mk[1][i]>=3&&mk[0][i]<3)){const o=n===0?1:0;mk[1][o]=3}return{mk,cp,k,r:base+Math.round(100*d/val)}}
  yi=k==='dead'?ri(1,5):ri(0,3);if(k==='dead'){mk[0][0]=3;mk[1][0]=3}
  noise(k==='dead'?[0,yi]:[yi]);
  CR.forEach((_,i)=>{if(i!==yi&&mk[0][i]>=3&&mk[1][i]<3)mk[0][i]=2});
  mk[0][yi]=3;mk[1][yi]=k==='cash'?2:ri(0,1);val=CR[yi];
  if(!CR.some((_,i)=>i<6&&i!==yi&&mk[1][i]>=3&&mk[0][i]<3)){let o;do o=ri(0,5);while(o===yi||(k==='dead'&&o===0));mk[1][o]=3;mk[0][o]=ri(0,2)}
  d=k==='lead'?ri(1,val-1):k==='cash'?ri(val,3*val):ri(Math.ceil(val*1.2),5*val);
  cp=[ri(0,5)*val,0];cp[1]=cp[0]+d;
  return{mk,cp,k,r:base+Math.round(60*d/val)}}
function pzStart(m){const g=pzGen(P.pzr||1000);m.mk=g.mk;m.cp=g.cp;m.drill.cur={k:g.k,r:g.r,mk:clone(g.mk),cp:g.cp.slice()};m.drill.log=[];m.drill.fail=null;m.turn=0;m.td=[];m.lastT=[null,null];
  m.msg=m.drill.last||`You trail ${g.cp[0]}–${g.cp[1]}. Take the lead this turn.`}

/* Puzzle grading: compare your turn with the best 3 darts possible (lead first, then cover their numbers, then build your own) */
function pzVal(mk,cp){const L=cp[0]-cp[1];let v=L<=40?L:40+(L-40)*0.25;CR.forEach((n,i)=>{const a=mk[0][i],b=mk[1][i];if(b>=3&&a<3)v-=n*(3-a)*0.9;else if(a>=3&&b<3)v+=n*(3-b)*0.15;else v+=n*(a-b)*0.1});return v}
function pzSim(mk0,cp0,seq){const mk=[mk0[0].slice(),mk0[1].slice()],cp=cp0.slice();for(const [ti,mu] of seq)for(let k=0;k<mu;k++){if(mk[0][ti]<3)mk[0][ti]++;else if(mk[1][ti]<3)cp[0]+=CR[ti]}return{mk,cp}}
function pzGrade(c,m){const opts=[];CR.forEach((n,i)=>{const live=!(c.mk[0][i]>=3&&c.mk[1][i]>=3);if(!live)return;(n===25?[1,2]:[1,2,3]).forEach(mu=>opts.push([i,mu]))});opts.push(null);
  let best=-1e9,bs=null;const v0=pzVal(c.mk,c.cp);
  for(const a of opts)for(const b of opts)for(const x of opts){const seq=[a,b,x].filter(Boolean),r=pzSim(c.mk,c.cp,seq);if(r.cp[0]<=r.cp[1])continue;const v=pzVal(r.mk,r.cp);if(v>best){best=v;bs=seq}}
  const act=pzVal(m.mk,m.cp),ratio=best>v0?Math.max(0,Math.min(1,(act-v0)/(best-v0))):1;
  return{ratio,stars:ratio>=0.9?3:ratio>=0.6?2:1,best:(bs||[]).map(([i,mu])=>crLabel(i,mu)).join(', ')}}
function pzExplain(m){const c=m.drill.cur,L=m.drill.log,missed=Math.max(0,3-L.length-(m.drill.noScore||0)),need=c.cp[1]-c.cp[0]+1,out=[];
  const own=CR.map((v,i)=>({v,i})).filter(o=>c.mk[0][o.i]>=3&&c.mk[1][o.i]<3).sort((a,b)=>b.v-a.v);
  const dead=L.filter(x=>x.kind==='dead'),cov=L.filter(x=>x.kind==='cover'),sc=L.filter(x=>x.kind==='score'),op=L.filter(x=>x.kind==='open');
  if(dead.length)out.push(`${nm(dead[0].ti)} was closed by both of you, so ${dead.length>1?'those darts':'that dart'} couldn't score.`);
  if(cov.length)out.push(`You went at their ${nm(cov[0].ti)} before you had the lead. Covering is right once you're ahead, not before.`);
  if(sc.length&&own.length&&sc.some(x=>CR[x.ti]<own[0].v))out.push(`${own[0].v} was open for you and worth more than ${CR[sc.find(x=>CR[x.ti]<own[0].v).ti]}.`);
  if(op.length&&own.length)out.push(`Opening ${nm(op[0].ti)} takes marks before it scores. You already had ${own[0].v} to score on.`);
  if(!out.length)out.push(!L.length?'No darts scored marks this turn (misses, or darts at numbers that are already closed).':`Right idea, not enough points. You needed ${need} and got ${m.cp[0]-c.cp[0]}.`);
  let best;if(own.length){const v=own[0].v,marks=Math.ceil(need/v);best=`Score on ${v===25?'the bull':v}. You needed ${need} points: ${marks} mark${marks>1?'s':''} there${marks<=3?` (${marks===3?'a treble':marks===2?'a double':'a single'})`:''}${c.k==='lead'?', then cover their number with what\'s left':''}.`}
  else if(c.k==='bull'){best=`Bull is the only live number. Close it (${3-c.mk[0][6]} more mark${3-c.mk[0][6]>1?'s':''}), then every bull scores.`}
  else{const fresh=CR.map((v,i)=>({v,i})).filter(o=>o.i<6&&c.mk[1][o.i]<3&&c.mk[0][o.i]<3).sort((a,b)=>b.v-a.v)[0];best=fresh?`Nothing was scoring for you. Open ${fresh.v} (it's still open for them too): close it, then the extra marks score. You needed ${need}.`:'Close the bull, then score on it.'}
  return{out,best}}
const nm=ti=>CR[ti]===25?'Bull':String(CR[ti]);
function gateStart(m){m.mk=[CR.map(()=>0)];m.cp=[0];m.drill.ti=0;m.drill.log=[];m.td=[];m.msg='Round 1: hit 3 marks on 20 this turn.'}
function drillTurn(m){const d=m.drill;
  if(d.k==='pz'){const ok=m.cp[0]>m.cp[1],c=d.cur,g=ok?pzGrade(c,m):null,sc=ok?0.5+0.5*g.ratio:0,me=P.pzr||1000,exp=1/(1+10**((c.r-me)/400)),nw=Math.round(me+32*(sc-exp));P.pzr=nw;dlog('pz',nw,`${ok?'Win '+'★'.repeat(g.stars):'Loss'} · difficulty ${c.r}`);
    d.n=(d.n||0)+1;if(ok){d.w=(d.w||0)+1;d.st=(d.st||0)+1;d.last=`${'★'.repeat(g.stars)}${'☆'.repeat(3-g.stars)} ${g.stars===3?'Best play!':'Win'} · ${m.cp[0]}–${m.cp[1]} · rating ${nw} (${nw>=me?'+':''}${nw-me})${g.stars<3?` · best was ${g.best}`:''}`;pzStart(m)}
    else{d.st=0;d.fail={...pzExplain(m),rd:[me,nw],score:[m.cp[0],m.cp[1]]};m.msg=''}
    return true}
  if(d.k==='gate'){const t=d.ti,mk=d.log.filter(x=>x.ti===t).reduce((a,x)=>a+x.mult,0),tgt=nm(t);d.turns=(d.turns||0)+1;d.log=[];
    if(mk>=3){d.ti++;if(d.ti>6){d.done=true;dlog('gate',d.turns,`${d.resets||0} restarts`);if(P.gate==null||d.turns<P.gate){P.gate=d.turns;saveP()}m.msg='';}
      else m.msg=`${mk} on ${tgt}. Round ${d.ti+1}: hit 3 marks on ${nm(d.ti)} this turn.`}
    else{d.resets=(d.resets||0)+1;d.ti=0;m.mk=[CR.map(()=>0)];m.msg=`Only ${mk} on ${tgt}. Back to the 20s.`}
    m.td=[];return true}
}
function drillPanel(m){const d=m.drill;
  if(d.k==='pz'&&d.fail){const f=d.fail;return `<section class="card pzno"><h2>Lost the lead race · ${f.score[0]}–${f.score[1]}</h2>${f.out.map(t=>`<p>${esc(t)}</p>`).join('')}<p class="sub"><b>Best play:</b> ${esc(f.best)}</p><p class="sub">Rating ${f.rd[0]} → ${f.rd[1]} (${f.rd[1]-f.rd[0]})</p><button class="btn" data-a="pznew">Next scenario</button></section>`}
  if(d.k==='pz')return `<p class="sub" style="text-align:center">Puzzle ${(d.n||0)+1} · ${d.w||0} solved</p>`;
  if(d.k==='gate'&&d.done)return `<section class="card pzok"><h2>Three-mark game complete</h2><p>20 through Bull in ${d.turns} turns · ${d.resets||0} restart${d.resets===1?'':'s'}${P.gate!=null?` · best ${P.gate} turns`:''}</p><button class="btn" data-a="gatego">Go again</button></section>`;
  if(d.k==='gate')return `<div class="g9row">${CR.map((v,i)=>`<span class="${i<d.ti?'ok':i===d.ti?'on':''}">${v===25?'Bull':v}</span>`).join('')}</div>`;
  return ''}
function sitLevel(){const s=P.myBot&&P.myBot.s;return s!=null?s:myBotLv('c')}
function drillMatch(k){const sl=k==='sit'?sitLevel():0;const m=newMatch({game:'cricket',mode:'single',players:k==='pz'?[ME,'Them']:k==='sit'?[ME,btOf(sl)]:[ME],pemail:k==='pz'||k==='sit'?[ME_EMAIL,'']:[ME_EMAIL],pbot:k==='pz'?[null,null]:k==='sit'?[null,sl]:[null],legs:1,rated:false,starter:0});
  if(k==='sit'){m.rated=false;m.pending=null;m.drill={k,log:[]};let g=pzGen(P.pzr||1000);for(let i=0;i<40;i++){const d=g.cp[1]-g.cp[0];if(d>=5&&d<=30)break;g=pzGen(P.pzr||1000)}m.mk=g.mk;m.cp=g.cp;m.drill.cur={k:g.k,cp:g.cp.slice()};m.turn=0;return m}
  m.rated=false;m.pending=null;m.drill={k};if(k==='pz')pzStart(m);else gateStart(m);return m}

/* ---------- saved players ---------- */