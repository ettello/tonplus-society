/* ---------- a bot to battle ---------- Same finish, same three darts, thrown the way the match bots throw, at your level.
   Battles against it are just for fun: no rating, no record. c.bot is its level (null against people), c.bt its turn so far */
function ccWho(s){return s.who||(s.opp?'guest':'bot')}
function ccOpp(s){const w=ccWho(s),L=[...new Set([...frSorted().map(f=>f.e),...(P.recent||[]).filter(e=>P.accounts[e]&&e!==ME_EMAIL&&!/@tonplus\.local$/.test(e))])].slice(0,12),
  t=(v,ic,n,sm)=>`<button class="ptile${w===v?' on':''}" data-a="ccopp" data-v="${esc(v)}" aria-pressed="${w===v}">${ic}<b>${esc(n)}</b>${sm?`<small>${sm}</small>`:''}</button>`;
  return `<p class="lbl">Against</p><div class="ptrow duelt">${t('bot',`<span class="pfc none">${ICB}</span>`,'Bot','Your level')}${t('guest',`<span class="pfc none">${ICG}</span>`,'Guest')}${L.map(e=>t(e,face(e,frName(e)),frName(e))).join('')}</div>
  ${w==='guest'?`<input type="text" data-cc="opp" value="${esc(s.opp)}" placeholder="Their name" aria-label="Their name" maxlength="20" autocomplete="off">`:''}<p class="note">${w==='bot'?'Just for fun, not rated.':'Counts toward your battle rating.'}</p>`}
// is the bot up?
function ccbTurn(c){if(!c||c.over||c.bot==null)return false;if(!isCh(c.nums[c.i]))return c.turn===1;const b=chb(c);return !b.ask&&(b.won!=null?b.won===1:b.turn===1)}
let CCT=null;
function ccBot(){if(CCT||!S||S.view!=='cc'||!ccbTurn(S.cc))return;const D={slow:[1400,1150],med:[900,650],fast:[450,320]}[S.speed||'med'],t=S.cc.bt;
  CCT=setTimeout(()=>{CCT=null;if(S.view==='cc'&&ccbTurn(S.cc))ccbStep(S.cc)},t&&t.d.length?D[1]:D[0])}
function ccbStep(c){const n=c.nums[c.i],lv=c.bot,x=isCh(n)?chb(c):null;
  if(x&&x.won!=null){c.bt=null;ccbRisk(c)?H.chbdon():H.chbmove();return}
  const b=c.bt??={t:0,d:[],e:null};
  if(b.e!=null){const r=b.e;c.bt=null;if(x)H.chbhit(r?1:0);else H.ccin(r);return}
  ccbDart(b,n,x,lv);render()}
// one visit and it's the finish or nothing, so it aims at something it can still get out from: its own habit if that works, else the shortest route
function ccbAim(rem,left,sk){const fits=(r,k)=>{const o=minOut(r);return !!o&&o.length<=k};if(!fits(rem,left))return null;const a=humanAim(rem,sk),r=rem-a.n*a.m;if(r===0?a.m===2:r>1&&fits(r,left-1))return a;const o=checkout(rem);return (o&&o.length<=left?o:minOut(rem))[0]}
// one dart: at the double in a challenge round, otherwise at the finish. b.e = darts it took, 0 = missed
function ccbDart(b,n,x,lv){if(!b.d.length){const s=sigOf(lv)*.3;b.w={x:gauss()*s,y:gauss()*s}}
  if(x){const t=x.d==='Bull'?25:+x.d.slice(1),h=throwAt(t,2,lv,sigOf(lv),b.w),hit=h.m===2&&h.n===t;b.d.push({l:h.l,h:hit,x:h.x,y:h.y});if(hit||b.d.length>2)b.e=hit?b.d.length:0}
  else{const a=ccbAim(n-b.t,3-b.d.length,skOf(lv)),h=throwAt(a.n,a.m,lv,sigOf(lv),{x:b.w.x,y:b.w.y,rr:a.rr}),r=n-b.t-h.v,out=r===0&&h.m===2;b.t+=h.v;b.d.push({l:h.l,h:out,x:h.x,y:h.y});if(out)b.e=b.d.length;else if(b.d.length>2||!ccbAim(r,3-b.d.length,skOf(lv)))b.e=0}}
// it only gambles a won point when it is two or more behind
function ccbRisk(c){return ccStats(c,0).won-ccStats(c,1).won>1}
function ccbBoard(c){const n=c.nums[c.i],x=isCh(n),b=c.bt||{t:0,d:[],e:null},d=x?chb(c).d:'',l=n-b.t,a=b.e!=null?null:x?{n:d==='Bull'?25:+d.slice(1),m:2}:ccbAim(l,3-b.d.length,skOf(c.bot));
  return `<section class="card bbc"><div class="bbw">${bdSvg(b.d,a)}<div class="bbs"><small>${x?'3 darts at':'Left'}</small><b class="bbt">${x?d:b.e===0&&l<2?n:l}</b><small>${esc(c.players[1])}</small></div></div></section>`}
function ccbPanel(c){const b=c.bt||{d:[],e:null},x=isCh(c.nums[c.i]);
  return `<div class="ccbtn ccbp" role="status">${[0,1,2].map(k=>{const d=b.d[k];return `<span class="${d?d.h?'ok':'in':''}">${d?dLab(d.l):'Dart '+(k+1)}</span>`}).join('')}<span class="${b.e?'ok':b.e===0?'no':''}">${b.e==null?'…':b.e?(x?'Hit it':'Out in '+b.e):'Missed'}</span></div>`}
Object.assign(H,{ccopp(v){const s=S.ccs;s.who=v;s.opp=v==='bot'||v==='guest'?'':frName(v);render()}});
