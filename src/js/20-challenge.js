/* ---------- Challenge rounds in Checkout Challenge ----------
   One double to hit. Throw until you hit it, count your own darts, then enter the total once.
   A challenge is stored in the list of finishes as text: "D16", "Bull", or "D16x2" (twice in a row).
   Solo: comes up after 2 misses in a row, otherwise about every 3 rounds when cold to 8 when hot.
   Battles: about 2 rounds in 10, same double for both. Duels and the weekly board: 2 of the 10, same for everyone. */
function isCh(n){return typeof n==='string'}
function chDbl(n){return n.replace('x2','')}
function chLab(n){return isCh(n)?chDbl(n)+(/x2/.test(n)?' twice':''):n}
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
  return cold||since>=gap?chPick(c)+(hot&&!cold?'x2':''):fin()}
function chOn(ctx){return ctx.type==='board'?weekKey()>='2026-12-28':ctx.at>=CHNEW}
function chMix(nums,ctx){if(!chOn(ctx))return nums;const r=rng((ctx.seed^0x5bd1e995)>>>0),a=1+Math.floor(r()*4),b=6+Math.floor(r()*4),x=Math.floor(r()*CHCOM.length),y=(x+1+Math.floor(r()*(CHCOM.length-1)))%CHCOM.length,o=nums.slice();o[a]='D'+CHCOM[x];o[b]='D'+CHCOM[y];return o}
function chSave(c){const me=c.res[0];if(!c.battle&&!c.fixed){const now=me.filter((_,k)=>!isCh(c.nums[k])).map(x=>x?1:0);P.cc.rec=[...(P.cc.rec||[]),...now].slice(-20)}
  me.forEach((x,k)=>{const n=c.nums[k];if(!isCh(n))return;const s=P.cc.ch??={n:0,hit:0,darts:0};s.n++;if(!x)return;s.hit++;s.darts+=x;const d=chDbl(n);dstPut(d==='Bull'?25:+d.slice(1),/x2/.test(n)?2:1,x)})}
function chView(c,n){const tw=/x2/.test(n),d=chDbl(n),e=S.chE||'',fx=!!c.fixed,name=d==='Bull'?'the bull':'double '+d.slice(1);
  return `<div class="hub cc chv"><div class="ch"><h1 class="h">Challenge round</h1><span class="sub">${fx?`${c.i+1} of ${c.fixed}`:'Round '+(c.i+1)}</span><button class="k q" data-a="ccend" style="min-height:44px">End</button></div>
  ${c.battle?`<p class="chsc"><span class="${c.turn?'':'on'}">${esc(c.players[0])}</span><b>${ccStats(c,0).won}–${ccStats(c,1).won}</b><span class="${c.turn?'on':''}">${esc(c.players[1])}</span></p>`:''}
  <section class="card chnum"><span>${c.battle?esc(c.players[c.turn])+', hit':'Hit'}</span><b>${d}</b>${tw?'<em>Twice in a row</em>':''}<p>${tw?`You're on fire. Two darts in a row in ${name}; a miss starts the pair again.`:`Stay at the board until you hit ${name}.`} Count every dart${fx?', up to 9':''}.</p></section>
  <div class="chin"><span>Darts it took</span><b aria-live="polite">${e||'–'}</b></div>
  <div class="chpad">${[1,2,3,4,5,6,7,8,9,'del',0,'ent'].map(k=>`<button class="k${k==='ent'?' go':k==='del'?' q':''}" data-a="chkey" data-v="${k}" ${k==='ent'&&!chOkE(n,e,fx)?'disabled':''} ${k==='del'?'aria-label="Delete digit"':''}>${k==='ent'?'Enter':k==='del'?'Del':k}</button>`).join('')}</div>
  <div class="row chrow">${c.res[0].length||c.turn?'<button class="k q" data-a="ccundo">Undo</button>':''}<button class="k q" data-a="chskip">${fx?'Not in 9 darts':"Skip, didn't hit it"}</button></div></div>`}
function chOkE(n,e,fx){return +e>=(/x2/.test(n)?2:1)&&+e<=(fx?9:99)}
Object.assign(H,{
  chset(v){P.ccCh=v==='on';saveP();render()},
  chkey(v){const c=S.cc,n=c&&c.nums[c.i];if(!c||c.over||!isCh(n))return;const e=S.chE||'';if(v==='del')S.chE=e.slice(0,-1);else if(v==='ent'){if(chOkE(n,e,c.fixed)){count('feature:challenge-round');S.chE='';H.ccin(+e)}return}else if(c.fixed)S.chE=v==='0'?'':v;else S.chE=(e+v).replace(/^0+/,'').slice(0,2);
    const b=document.querySelector('.chin b'),g=document.querySelector('.chpad .go');if(b&&g){b.textContent=S.chE||'–';g.disabled=!chOkE(n,S.chE,c.fixed)}else render()},
  chskip(){S.chE='';H.ccin(0)}
});
addEventListener('keydown',e=>{const c=S&&S.cc;if(!c||c.over||S.view!=='cc'||!isCh(c.nums[c.i]))return;if(/^\d$/.test(e.key))H.chkey(e.key);else if(e.key==='Backspace')H.chkey('del');else if(e.key==='Enter'){e.preventDefault();H.chkey('ent')}});

/* ---------- Home: "Try something new" ---------- a different minigame each day, ones you haven't played first */
const TRYG=[...['cc','bobs','ladder','atd','dbl','treble','nine','gate','pz','sit'].map(k=>[k]),['battle','Checkout Battle','Same finish, fewest darts wins'],['killer','Killer','Hit your double, then take everyone\'s lives'],['koth','King of the Hill','One King against two Challengers']];
function tryPick(){const done=k=>((P.dlog||{})[k]||[]).length||(P.tried||{})[k],fresh=TRYG.filter(x=>!done(x[0])),L=fresh.length>=2?fresh:TRYG,d=Math.floor((Date.now()-4*3600e3)/864e5);return L[(d+(S.tryN||0))%L.length]}
function tryCard(){if(!P.me||P.me.guest||welcomeOn()&&!P.dlog)return '';const [k,n,b]=tryPick(),nm=n||DR[k][0],tx=b||DR[k][1],art=TART[k]||(k==='battle'?TART.cc:GART[k]?GART[k]():''),nw=!((P.dlog||{})[k]||[]).length&&!(P.tried||{})[k];
  return `<section class="scard tryc"><div class="pch"><h2>Try something new</h2><button class="btn sm alt" data-a="trynext">Another</button></div><button class="gcard tryb t-dbl" data-a="trygo" data-v="${k}"><span class="gart">${art}</span><span class="gtx"><b>${esc(nm)}</b><span>${esc(tx)}</span><small>${nw?"You haven't played this yet":'Been a while?'}</small></span></button></section>`}
Object.assign(H,{
  trynext(){S.tryN=(S.tryN||0)+1;render()},
  trygo(k){count('feature:try-'+k);(P.tried??={})[k]=1;saveP();if(k==='battle'){H.tab('battles');H.bsheet()}else if(k==='killer'||k==='koth'){H.tab('play');if(S.view==='setup')H.pgame(k)}else{H.tab('train');H.dopen(k)}}
});
