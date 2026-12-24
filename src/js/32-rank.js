/* ---------- Club rank: one picture of how well you play right now ----------
   Everything is put on one scale, a 3-dart average. Cricket goes onto it through the bots, who play both games.
     half      recent games (the last 12 carry about half of that)
     a fifth   the last year, every dart equal
     the rest  skill medals, each worth what it says about a player (less until you've played 10 of that game)
   Two weeks without playing and it starts to fade, a point a week, 15 at most. Matches bring it back.
   SKM: what a player at each bot level (Trainee, 1 to 10) has as a best. Measured by simulating 40 matches and a few
   goes at each drill with the bots' own throws. w = how much that medal tells you; lo = lower is better. */
const SKM={avg:{w:3,t:[24,31.2,38,46.5,54,60,67,75.5,86,97,110]},mpr:{w:3,t:[.85,1.1,1.2,1.4,1.85,2,2.35,2.75,3.1,3.45,3.95]},leg:{w:2,lo:1,t:[45,36,31,26,22,20,18,16,14.3,12.8,11]},
  treb:{w:2,t:[3,5,7,9,12,15,19,24,29,36,45]},dbls:{w:2,t:[4,7,10,13,17,20,24,30,34,40,48]},atd:{w:1.5,lo:1,t:[800,577,333,236,180,137,105,87,72,56,45]},
  bob:{w:1,t:[-60,-50,-40,-30,-20,-10,1,129,323,441,650]},out:{w:.5,t:[40,54,60,72,84,94,103,112,120,130,150]}};
const RKT=[0,0,45,60,75,90],RKG=5; // average needed for each rank (Guest, Member, Regular, Captain, Chairman, Legend); matches before you get one
const DAY=864e5,skConv=m=>m>LVM[10]?LVT[10]*m/LVM[10]:lvTab(LVT,lvInv(LVM,m));
// what one medal says you average
function skEst(id,v){const k=SKM[id];if(!k||!v)return null;const t=k.lo?k.t.map(x=>-x):k.t;return !k.lo&&v>t[10]?Math.min(110,LVT[10]*v/t[10]):lvTab(LVT,lvInv(t,k.lo?-v:v))}
function skMeds(e){const p=prof(e),me=e===ME_EMAIL;return Object.keys(SKM).map(id=>{const a=acBy(id);if(!me&&!a.v.length)return null;const v=a.v(p),q=skEst(id,v);return q==null?null:{id,a,v,q,w:SKM[id].w}}).filter(Boolean)}
// points lost to time away: grows after two weeks off, shrinks with every match
function skRust(T,now){let r=0,l=null;const gap=(a,b)=>Math.max(0,(b-a)/DAY-14)/7;T.forEach(t=>{if(l!=null)r=Math.min(15,r+gap(l,t));r*=.7;l=t});return l==null?0:Math.min(15,r+gap(l,now))}
let SKC={};
function skillOf(e){const p=prof(e),me=e===ME_EMAIL,ml=(p.mlog||[]).filter(x=>x.k==='x01'?x.darts>=9&&!x.di:x.k==='cricket'&&x.cd>=9),now=Date.now(),n=ml.length;if(n<RKG)return {n,k:0};
  const key=[n,ml[n-1].t,Math.floor(now/DAY),p.bestAvg,p.leg5,p.hiOut,p.hiMpr,p.bob27,me?[P.atd,dlN('treble').length,dlN('dbl').length].join():''].join('|');if(SKC[e]&&SKC[e].key===key)return SKC[e];
  const one=c=>{const L=ml.filter(x=>(x.k==='cricket')===c),v=x=>c?[x.marks,x.cd]:[x.pts,x.darts];let S=0,N=0,A=0,B=0;for(let i=L.length-1,j=0;i>=0;i--,j++){const [q,d]=v(L[i]),w=Math.min(1,150/d)*Math.pow(.5,j/12);S+=q*w;N+=d*w;if(L[i].t>now-365*DAY){A+=q;B+=d}}
    if(!N)return null;const f=c?skConv:x=>x,r=f(S/N*3);return {r,l:B?f(A/B*3):r,w:N/(N+150)*Math.pow(.5,(now-L[L.length-1].t)/DAY/90),c:L.length}};
  const X=one(false),C=one(true),F=[X,C].filter(Boolean),W=F.reduce((a,x)=>a+x.w,0)||1,mix=k=>F.reduce((a,x)=>a+x[k]*x.w,0)/W,form=mix('r'),long=mix('l'),M=skMeds(e).map(x=>{const g=x.a.g==='cr'?C:x.a.g==='pr'?null:X;return x.a.g==='pr'?x:{...x,w:x.w*Math.min(1,(g?g.c:0)/10)}}).filter(x=>x.w>0),mw=M.reduce((a,x)=>a+x.w,0),med=mw?M.reduce((a,x)=>a+x.q*x.w,0)/mw:null,
    mk=med==null?0:.3*Math.min(1,mw/5),raw=form*(1-mk)*5/7+long*(1-mk)*2/7+(med||0)*mk,
    T=[...(p.mlog||[]).map(x=>x.t),...(me?Object.keys(DMETA).flatMap(k=>dlN(k).map(x=>x.t)):[])].sort((a,b)=>a-b),rust=skRust(T,now),a=Math.max(1,raw-rust);
  return SKC[e]={key,n,a,raw,form,long,med,M,rust,X,C,k:rkAt(a)}}
const rkAt=a=>{let k=1;while(k<5&&a>=RKT[k+1])k++;return k};
// a rank isn't lost over a hair: you drop when you're 1.5 points under
const rkHold=(a,was)=>{const k=rkAt(a);return was===k+1&&a>=RKT[was]-1.5?was:k};
const CLUB=['Guest',...MED.map(m=>m[0])],clubIx=()=>(P.ach&&P.ach.rk)||0,clubOf=()=>CLUB[clubIx()];
function rkIxOf(e){if(e===ME_EMAIL)return P.me&&!P.me.guest?clubIx():0;const u=((P.pubs||{})[e]||{}).stats;if(u&&u.sh&&!(u.sh.card&&u.sh.ranks))return 0;if(u&&u.rk!=null)return CLUB[u.rk]?u.rk:0;return P.profiles[e]?skillOf(e).k:0}
const rkName=e=>{const k=rkIxOf(e);return k?CLUB[k]:''};
// how far along you are to the next rank, 0 to 1, and the points left
function rkProg(s,k){if(!s.a)return {p:s.n/RKG};if(k>=5)return {p:1};const lo=k<=1?20:RKT[k],hi=RKT[k+1];return {p:Math.max(0,Math.min(1,(s.a-lo)/(hi-lo))),left:Math.max(.1,hi-s.a)}}
function rkNote(s,k){const g=rkProg(s,k);return !s.a?`${RKG-s.n} more match${RKG-s.n===1?'':'es'} and you get your rank`:k>=5?'Top rank in the Society':`${g.left<1?'Under a point':Math.round(g.left)===1?'1 point':Math.round(g.left)+' points'} to ${CLUB[k+1]}`}
function rkTick(){const A=P.ach,m=S.match;if(!A||!P.me||P.me.guest||S.view==='game'&&m&&!m.over)return;const s=skillOf(ME_EMAIL),was=A.rk||0,k=s.k?rkHold(s.a,was):0;
  if(A.rkv!==1){A.rkv=1;A.rk=k;A.mx=k;A.sk=s.a||0;saveP();return}
  const b=A.sk||0,mv=Math.abs((s.a||0)-b)>.05;if(mv&&m&&m.over&&S.view==='game'&&!m.cr)m.cr=[b,s.a||0,k];if(mv)A.sk=+(s.a||0).toFixed(2);if(k===was){if(mv)saveP();return}
  A.rk=k;SB.dirty=true;if(k>was){if(k>(A.mx||0)){A.mx=k;S.rankup={name:ME,rank:CLUB[k],club:1,un:TRIM[k-1][0]};count('feature:rank-up')}else cel(CLUB[k],'Back where you belong')}saveP()}
/* card styles: one unlocked at each rank from Regular up, yours for good */
const TRIM=[['Plain',''],['Pinstripe','tm1'],['Check','tm2'],['Sunburst','tm3'],['Rings','tm4']];
const trMax=()=>Math.max(0,((P.ach&&P.ach.mx)||0)-1),trIx=()=>Math.min(trMax(),P.trim??9);
function trDraw(g,i,x,y,w,h,c){if(!i)return;g.save();rr(g,x,y,w,h,44);g.clip();g.strokeStyle=c;g.fillStyle=c;g.lineWidth=2;const ln=(a,b,d,e)=>{g.beginPath();g.moveTo(a,b);g.lineTo(d,e);g.stroke()};g.globalAlpha=.3;
  if(i===1)for(let q=-h;q<w;q+=30)ln(x+q,y+h,x+q+h*.45,y);
  if(i===2)for(let q=-h;q<w+h;q+=44){ln(x+q,y+h,x+q+h,y);ln(x+q-h,y,x+q,y+h)}
  if(i===3){g.globalAlpha=.13;const cx=x+w,cy=y;for(let k=0;k<20;k+=2){const a=Math.PI/2+k*Math.PI/40,b=a+Math.PI/40;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+1600*Math.cos(a),cy+1600*Math.sin(a));g.lineTo(cx+1600*Math.cos(b),cy+1600*Math.sin(b));g.fill()}}
  if(i===4)for(let r=52;r<1300;r+=52){g.beginPath();g.arc(x+w,y,r,0,7);g.stroke()}
  g.restore()}
function trimPick(){const mx=trMax(),cur=trIx();return `<p class="lbl">Card style</p><div class="trs">${TRIM.map(([n,c],i)=>`<button class="trb${i===cur?' on':''}" data-a="trim" data-v="${i}" ${i>mx?'disabled':''} aria-pressed="${i===cur}"><i class="pcard pc-${CLUB[Math.max(1,clubIx())].toLowerCase()} ${c}"></i><b>${n}</b><small>${i>mx?CLUB[i+1]:i===cur?'On':'&nbsp;'}</small></button>`).join('')}</div>`}
/* the box on the achievements page, the how-it-works sheet and the line after a match */
function clubBox(h,sub){const s=skillOf(ME_EMAIL),k=clubIx();return `<section class="card achh"><button class="clb" data-a="rankhelp" data-v="r" aria-label="Club rank: ${CLUB[k]}. How it works"><span>Club rank <em aria-hidden="true">ⓘ</em></span><b>${CLUB[k]}</b>${s.a?`<small>You're playing like a ${Math.round(s.a)} average</small>`:''}</button><i class="fbm"><i style="width:${(100*rkProg(s,k).p).toFixed(1)}%"></i></i><p class="clt">${rkNote(s,k)}</p>${s.rust>=1?`<p class="clr">Time away has cost you ${Math.round(s.rust)} point${Math.round(s.rust)===1?'':'s'}. A few matches bring it back.</p>`:''}<p class="clc">${sub}</p><div class="achm">${MED.map(([n],i)=>`<span>${h[i]}<small>${n}</small></span>`).join('')}</div></section>`}
function clubSheet(){const s=skillOf(ME_EMAIL),k=clubIx(),r=(l,w,v)=>`<li><b>${l}</b><span>${w}</span><em>${v}</em></li>`,f=v=>v.toFixed(1);
  return `<div class="scrim" data-a="rkhx"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="rk-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="rk-t">How club rank works</h2><button class="k q done" data-a="rkhx">Close</button></div>
  <p class="cnote">${s.a?`You're playing like a <b>${f(s.a)}</b> average. That makes you a ${CLUB[k]}.`:`You get a rank after ${RKG} matches of 01 or Cricket. You've played ${s.n}.`}</p>
  ${s.a?`<ul class="ladder skl">${r('Recent games','Counts most',f(s.form))}${r('Last 12 months','Counts a little',f(s.long))}${s.med!=null?r('Skill medals','Count a bit more',f(s.med)):''}${s.rust>=.1?r('Time away','Matches bring it back','−'+f(s.rust)):''}</ul>${s.M.length?`<details class="skd"><summary>What each medal says about you</summary><ul class="skm">${s.M.slice().sort((x,y)=>y.w-x.w).map(x=>`<li><span>${esc(x.a.n)} · ${esc(acF(x.a,x.v))}</span><b>${Math.round(x.q)}</b></li>`).join('')}</ul></details>`:''}`:''}
  <ol class="ladder">${MED.map(([n],i)=>`<li class="${k===i+1?'here':''}"><b>${n}</b><span>${i?`${RKT[i+1]} average`:`${RKG} matches`}</span><em>${k===i+1?'You':''}</em></li>`).reverse().join('')}</ol>
  <p class="note">Cricket is turned into an average, so both games count. After two weeks without playing, your rank slowly fades.</p></div>`}
function rkEnd(m){if(!m.cr||!P.me||P.me.guest)return '';const [b,a,k]=m.cr,s=skillOf(ME_EMAIL),d=a-b;return `<button class="rchg rkend" data-a="rankhelp" data-v="r"><span class="rl"><span>Your club rank</span></span><span class="rv"><b>${CLUB[k]}</b>${b?` <em class="${d>=0?'up':'dn'}">${d>=0?'+':'−'}${Math.abs(d).toFixed(1)}</em>`:''}</span><span class="meter"><i style="width:${(100*rkProg(s,k).p).toFixed(1)}%"></i></span><span class="sub">${a?`Playing like a ${Math.round(a)} average · `:''}${rkNote(s,k)}</span></button>`}
Object.assign(H,{trim(v){v=+v;if(v>trMax())return;P.trim=v;SB.dirty=true;saveP();render()}});
