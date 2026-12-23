/* ---------- Challenge rounds in Checkout Challenge ----------
   Stored in the list of finishes as text: "D16" or "Bull" (hit it once), "D16x2" (hit it twice, any order),
   "N87" (take out 87 with 9 darts).
   Solo: stay at the board, count your own darts, enter the total once. Comes up after 2 misses in a row,
   otherwise about every 3 rounds when cold to 8 when hot. Twice only when hot, never on Easy.
   Battles: about 2 rounds in 10. Both throw 3 darts at the same double in turns; the first to hit it wins, the
   second thrower gets a last chance. The winner can go double or nothing.
   Duels and the weekly board: 2 of the 10, same for everyone, up to 9 darts. */
function isCh(n){return typeof n==='string'}
function chDbl(n){return n.replace('x2','')}
function chTake(n){return isCh(n)&&n[0]==='N'}
function chLab(n){return !isCh(n)?n:chTake(n)?n.slice(1)+' in 9':chDbl(n)+(/x2/.test(n)?' twice':'')}
function ch9(c,n){return !!c.fixed||chTake(n)}
function chSeg(){return `<p class="lbl">Challenge rounds</p>${seg('chset',P.ccCh===false?'off':'on',[['on','On'],['off','Off']],'segf')}`}
const CHCOM=[20,16,8,10,12,18,4],CHNEW=Date.parse('2026-12-28T05:00:00Z'); // duels + board switch over at a weekly reset, so nobody's list changes mid-week
function dstPut(d,h,t){const x=(P.dst??={})[d]??=[0,0];x[0]+=h;x[1]+=t;if(x[1]>300){x[0]=Math.round(x[0]/2);x[1]=Math.round(x[1]/2)}}
function dstAdd(d){d.list.forEach(x=>{if(d.darts[x])dstPut(x,d.hits[x]||0,d.darts[x])})}
// A mix of three: the double you just missed, your weakest from the numbers, or a common one
function chPick(c){const last=c.nums.filter(isCh).pop(),opts=[];
  for(let k=c.i-1;k>=0&&k>=c.i-4;k--){if(!isCh(c.nums[k])&&c.res.some(r=>r[k]===0)){const o=checkout(c.nums[k]);if(o&&o.length)opts.push(o[o.length-1].l);break}}
  const w=Object.entries(P.dst||{}).filter(([,x])=>x[1]>=9).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1])[0];if(w)opts.push(+w[0]===25?'Bull':'D'+w[0]);
  opts.push('D'+CHCOM[Math.floor(Math.random()*CHCOM.length)]);
  const ok=opts.filter(x=>!last||x!==chDbl(last)),l=ok.length?ok:['D20','D16'].filter(x=>!last||x!==chDbl(last));return l[Math.floor(Math.random()*l.length)]}
function ccNext(c){const fin=()=>{const p=c.nums.filter(n=>!isCh(n)).pop();return ccPick(c.type,p)};if(P.ccCh===false||c.fixed)return fin();
  let since=0;for(let k=c.i-1;k>=0&&!isCh(c.nums[k]);k--)since++;
  const both=k=>c.res.every(r=>r[k]===0),cold=since>=2&&both(c.i-1)&&both(c.i-2);
  if(c.battle)return cold||since>=6||since>=3&&Math.random()<.35?chPick(c):fin();
  const now=c.res[0].filter((_,k)=>!isCh(c.nums[k])).map(x=>x?1:0),rec=[...((P.cc||{}).rec||[]),...now].slice(-10),rate=rec.reduce((a,b)=>a+b,0)/(rec.length||1);
  const gap=rec.length<3?5:Math.max(3,Math.min(8,Math.round(3+rate*7))),hot=now.length>=3&&now.slice(-3).every(Boolean)||rec.length>=8&&rate>=.5;
  if(cold)return chPick(c);if(since<gap)return fin();if(Math.random()<.5)return chTakeNum(rate,c.type);return chPick(c)+(hot&&c.type!=='easy'?'x2':'')}
// 9 darts at a number: the better you're finishing, the bigger it gets
function chTakeNum(rate,type){const [lo,hi]=type==='easy'||rate<.25?[41,80]:rate<.5?[61,120]:[101,170];return 'N'+(lo+Math.floor(Math.random()*(hi-lo+1)))}
function chOn(ctx){return ctx.type==='board'?weekKey()>='2026-12-28':ctx.at>=CHNEW}
function chMix(nums,ctx){if(!chOn(ctx))return nums;const r=rng((ctx.seed^0x5bd1e995)>>>0),a=1+Math.floor(r()*4),b=6+Math.floor(r()*4),x=Math.floor(r()*CHCOM.length),y=(x+1+Math.floor(r()*(CHCOM.length-1)))%CHCOM.length,o=nums.slice();o[a]='D'+CHCOM[x];o[b]='D'+CHCOM[y];return o}
function chSave(c){const me=c.res[0];if(c.battle)return;if(!c.fixed){const now=me.filter((_,k)=>!isCh(c.nums[k])).map(x=>x?1:0);P.cc.rec=[...(P.cc.rec||[]),...now].slice(-20)}
  me.forEach((x,k)=>{const n=c.nums[k];if(!isCh(n))return;const s=P.cc.ch??={n:0,hit:0,darts:0};s.n++;if(!x)return;s.hit++;s.darts+=x;if(chTake(n))return;const d=chDbl(n);dstPut(d==='Bull'?25:+d.slice(1),/x2/.test(n)?2:1,x)})}
function chView(c,n){if(c.battle)return chbView(c,n);const tk=chTake(n),tw=/x2/.test(n),d=tk?n.slice(1):chDbl(n),e=S.chE||'',nine=ch9(c,n),name=d==='Bull'?'the bull':'double '+d.slice(1);
  return `<div class="hub cc chv"><div class="ch"><h1 class="h">Challenge round</h1><span class="sub">${c.fixed?`${c.i+1} of ${c.fixed}`:'Round '+(c.i+1)}</span><button class="k q" data-a="ccend" style="min-height:44px">End</button></div>
  <section class="card chnum"><span>${tk?'Take out':'Hit'}</span><b>${d}</b>${tw?'<em>Twice, any order</em>':tk?'<em>9 darts</em>':''}<p>${tk?`Stay at the board. Finish ${d} on a double inside 9 darts, and count them.`:tw?`You're on fire. Hit ${name} two times; misses in between are fine. Count every dart.`:`Stay at the board until you hit ${name}. Count every dart${nine?', up to 9':''}.`}</p></section>
  <div class="chin"><span>Darts it took</span><b aria-live="polite">${e||'–'}</b></div>
  <div class="chpad">${[1,2,3,4,5,6,7,8,9,'del',0,'ent'].map(k=>`<button class="k${k==='ent'?' go':k==='del'?' q':''}" data-a="chkey" data-v="${k}" ${k==='ent'&&!chOkE(n,e,nine)?'disabled':''} ${k==='del'?'aria-label="Delete digit"':''}>${k==='ent'?'Enter':k==='del'?'Del':k}</button>`).join('')}</div>
  <div class="row chrow">${c.res[0].length||c.turn?'<button class="k q" data-a="ccundo">Undo</button>':''}<button class="k q" data-a="chskip">${nine?'Not in 9 darts':"Skip, didn't hit it"}</button></div></div>`}
function chOkE(n,e,nine){const lo=chTake(n)?(minOut(+n.slice(1))||[0,0,0,0]).length:/x2/.test(n)?2:1;return +e>=lo&&+e<=(nine?9:99)}

/* ----- battle version: take turns, no counting, no waiting around ----- */
function chb(c){if(!c.chb||c.chb.k!==c.i){const f=c.nums.slice(0,c.i).filter(isCh).length%2;c.chb={k:c.i,d:chDbl(c.nums[c.i]),first:f,turn:f,t:[0,0],h:null,won:null,st:null,ask:0,msg:''}}return c.chb}
function ccHist(c){c.hist.push(JSON.stringify({i:c.i,turn:c.turn,res:c.res,nums:c.nums,cw:c.cw||[],chb:c.chb||null}))}
function chbView(c){const b=chb(c),P2=c.players,p=b.turn,nm=esc(P2[p]),oth=esc(P2[1-p]),last=b.h===1,big=b.d==='Bull'?'the bull':b.d;
  const head=`<div class="hub cc chv chbv"><div class="ch"><h1 class="h">${b.st!=null?'Double or nothing':'Challenge round'}</h1><span class="sub">Round ${c.i+1}</span><button class="k q" data-a="ccend" style="min-height:44px">End</button></div>
  <p class="chsc"><span class="${b.won==null&&p===0?'on':''}">${esc(P2[0])}</span><b>${ccStats(c,0).won}–${ccStats(c,1).won}</b><span class="${b.won==null&&p===1?'on':''}">${esc(P2[1])}</span></p>`;
  const foot=`<div class="row chrow">${c.hist.length?'<button class="k q" data-a="ccundo">Undo</button>':''}${b.won==null?`<button class="k q" data-a="chbskip">${b.st!=null?'Call it off':'Skip round'}</button>`:''}</div></div>`;
  if(b.won!=null)return head+`<section class="card chnum"><span>${esc(P2[b.won])} hits ${b.d}</span><b class="wd">+1</b><p>Risk it on a new double? Hit it first again and it's worth 2. Lose it and the point is gone.</p></section>
  <div class="chb2"><button class="k go" data-a="chbmove">Take the point</button><button class="k" data-a="chbdon">Double or nothing</button></div>${foot}`;
  return head+`<section class="card chnum"><span>${nm}, 3 darts at</span><b>${b.d}</b>${last?`<em>Last chance: ${oth} hit it</em>`:b.st!=null?`<em>${esc(P2[b.st])} is risking the point</em>`:''}<p>${b.msg||(b.t[0]+b.t[1]?`Turn ${b.t[p]+1} each`:'Take turns. First to hit it wins the round.')}</p></section>
  <div class="chb2 hm"><button class="k hitk" data-a="chbhit" data-v="1">Hit it</button><button class="k miss" data-a="chbhit" data-v="0">Missed</button></div>${foot}${b.ask?`<div class="bpsc"></div><div class="bpop chask" role="dialog" aria-modal="true" aria-labelledby="ca-t"><h2 id="ca-t">Still on ${b.d}?</h2><p>${b.t[0]} turns each and nobody's hit ${big}. Want a different double?</p><button class="btn" data-a="chbnew">New double</button><button class="btn alt" data-a="chbkeep">Keep going</button><button class="btn alt" data-a="chbskip">${b.st!=null?'Call it off':'Skip round'}</button></div>`:''}`}
function chbNewD(c){const b=c.chb,used=b.used=(b.used||[]).concat(b.d),L=CHCOM.map(x=>'D'+x).concat('D6','D14','D2').filter(x=>!used.includes(x));b.d=L.length?L[Math.floor(Math.random()*L.length)]:'D16';b.t=[0,0];b.h=null;b.ask=0}
// Close the round: w = winner or null, p = points
function chbDone(c,w,p){const b=c.chb;(c.cw??=[])[c.i]={w:p?w:null,p};c.nums[c.i]=b.d;[0,1].forEach(i=>c.res[i].push(p&&w===i?1:0));c.chb=null;c.turn=0;ccGoOn(c)}
function ccGoOn(c){c.turn=0;c.i++;S.ccHint=false;S.chE='';if(c.fixed?c.i>=c.fixed:c.rounds&&(c.battle?Math.max(ccStats(c,0).won,ccStats(c,1).won):ccStats(c,0).hits)>=c.rounds){c.over=true;ccSave(c)}else if(!c.nums[c.i])c.nums.push(ccNext(c));render()}
Object.assign(H,{
  chset(v){P.ccCh=v==='on';saveP();render()},
  chkey(v){const c=S.cc,n=c&&c.nums[c.i];if(!c||c.over||c.battle||!isCh(n))return;const nine=ch9(c,n),e=S.chE||'';if(v==='del')S.chE=e.slice(0,-1);else if(v==='ent'){if(chOkE(n,e,nine)){count('feature:challenge-round');S.chE='';H.ccin(+e)}return}else if(nine)S.chE=v==='0'?'':v;else S.chE=(e+v).replace(/^0+/,'').slice(0,2);
    const b=document.querySelector('.chin b'),g=document.querySelector('.chpad .go');if(b&&g){b.textContent=S.chE||'–';g.disabled=!chOkE(n,S.chE,nine)}else render()},
  chskip(){S.chE='';H.ccin(0)},
  chbhit(v){const c=S.cc;if(!c||c.over||!isCh(c.nums[c.i]))return;const b=chb(c);if(b.won!=null||b.ask)return;ccHist(c);const p=b.turn,hit=+v===1;b.t[p]++;b.msg='';
    if(p===b.first){b.h=hit?1:0;b.turn=1-p;render();return}
    const a=b.h===1;b.h=null;b.turn=b.first;
    if(a===hit){if(a)b.msg='Both hit it! Go again.';else if(b.t[p]%7===0)b.ask=1;render();return}
    const w=a?b.first:p;if(b.st!=null){chbDone(c,b.st,w===b.st?2:0);flashT(w===b.st?`${c.players[w]} doubles up: +2`:`${c.players[b.st]} loses the point`);return}
    b.won=w;count('feature:challenge-battle');render()},
  chbmove(){const c=S.cc,b=c&&c.chb;if(!b||b.won==null)return;ccHist(c);chbDone(c,b.won,1)},
  chbdon(){const c=S.cc,b=c&&c.chb;if(!b||b.won==null)return;ccHist(c);count('feature:double-or-nothing');b.st=b.won;b.won=null;chbNewD(c);b.first=b.turn=1-b.st;b.msg='';render()},
  chbskip(){const c=S.cc,b=c&&c.chb;if(!b)return;ccHist(c);if(b.st!=null)chbDone(c,b.st,1);else chbDone(c,null,0)},
  chbnew(){const c=S.cc,b=c&&c.chb;if(!b)return;ccHist(c);chbNewD(c);b.turn=b.first;b.msg='New double. Fresh start.';render()},
  chbkeep(){const b=S.cc&&S.cc.chb;if(b){b.ask=0;render()}}
});
addEventListener('keydown',e=>{const c=S&&S.cc;if(!c||c.over||S.view!=='cc'||c.battle||!isCh(c.nums[c.i])||kbEd(e.target))return;if(/^\d$/.test(e.key))H.chkey(e.key);else if(e.key==='Backspace')H.chkey('del');else if(e.key==='Enter'){e.preventDefault();H.chkey('ent')}});

/* ---------- Home: "Try something new" ---------- a different minigame each day, ones you haven't played first */
const TRYG=[...['take','cc','bobs','ladder','atd','dbl','treble','nine','gate','pz','sit'].map(k=>[k]),['battle','Checkout Battle','Same finish, fewest darts wins'],['killer','Killer','Hit your double, then take everyone\'s lives'],['koth','King of the Hill','One King against two Challengers']];
function tried(k){(P.tried??={})[k]=1}
function tryPick(){const done=k=>((P.dlog||{})[k]||[]).length||(P.tried||{})[k],G=TRYG.filter(x=>x[0]!=='take'||!isNew()),fresh=G.filter(x=>!done(x[0])),L=fresh.length>=2?fresh:G,d=Math.floor((Date.now()-4*3600e3)/864e5);return L[(d+(S.tryN||0))%L.length]}
function tryCard(){if(!P.me||P.me.guest||welcomeOn()&&!P.dlog)return '';const [k,n,b]=tryPick(),nm=n||DR[k][0],tx=b||DR[k][1],art=TART[k]||(k==='battle'?TART.cc:GART[k]?GART[k]():''),nw=!((P.dlog||{})[k]||[]).length&&!(P.tried||{})[k];
  return `<section class="scard tryc"><div class="pch"><h2>Try something new</h2><button class="btn sm alt" data-a="trynext">Another</button></div><button class="gcard tryb t-dbl" data-a="trygo" data-v="${k}"><span class="gart">${art}</span><span class="gtx"><b>${esc(nm)}</b><span>${esc(tx)}</span><small>${nw?"You haven't played this yet":'Been a while?'}</small></span></button></section>`}
Object.assign(H,{
  trynext(){S.tryN=(S.tryN||0)+1;render()},
  trygo(k){count('feature:try-'+k);if(k==='battle'){H.tab('battles');H.bsheet()}else if(k==='killer'||k==='koth'){H.tab('play');if(S.view==='setup')H.pgame(k);else render()}else{H.tab('train');H.dopen(k)}}
});
