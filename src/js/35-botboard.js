/* ---------- the bot's board ----------
   While a bot throws you see the board: what it's going for, and where every dart lands. The dots are the throw itself, not a drawing of
   the score. The thin rings are drawn wider than on a real board, and the darts move with them, so what looks like a treble is one. */
const BDR=[[0,0],[6.35,11],[15.9,23],[99,91],[107,108],[162,150],[170,170],[185,186]];
const bdR=r=>{for(let i=1;i<BDR.length;i++)if(r<=BDR[i][0]){const [a,b]=BDR[i-1],[c,d]=BDR[i];return b+(d-b)*(r-a)/(c-a)}return Math.min(196,r+1)};
const bdP=(r,a)=>{const t=a*Math.PI/180;return (r*Math.sin(t)).toFixed(1)+' '+(-r*Math.cos(t)).toFixed(1)};
const bdBed=(i,r,q)=>{const a=i*18-9,b=i*18+9;return `M${bdP(r,a)}L${bdP(q,a)}A${q} ${q} 0 0 1 ${bdP(q,b)}L${bdP(r,b)}A${r} ${r} 0 0 0 ${bdP(r,a)}Z`};
let BDS='';
function bdBase(){if(BDS)return BDS;const g=[[],[],[],[]];SECT.forEach((n,i)=>{const o=i%2;g[o].push(bdBed(i,23,91),bdBed(i,108,150));g[2+o].push(bdBed(i,91,108),bdBed(i,150,170))});
  return BDS=g.map((p,k)=>`<path class="bd${k}" d="${p.join('')}"/>`).join('')+'<circle class="bd3" r="23"/><circle class="bd2" r="11"/>'+SECT.map((n,i)=>{const [x,y]=bdP(186,i*18).split(' ');return `<text x="${x}" y="${+y+8}">${n}</text>`}).join('')}
// the bed it is aiming at
function bdAim(a){if(!a)return '';if(a.n===25)return `<circle class="bda" r="${a.m===2?11:23}"/>`;const [r,q]=a.m===3?[91,108]:a.m===2?[150,170]:[108,150];return `<path class="bda" d="${bdBed(SECT.indexOf(a.n),r,q)}"/>`}
function bdSvg(td,a){const L=td.filter(d=>d.x!=null);return `<svg class="bdsv" viewBox="-200 -200 400 400" aria-hidden="true">${bdBase()}${bdAim(a)}${L.map((d,i)=>{const r=Math.hypot(d.x,d.y)||1,k=bdR(r)/r;return `<circle class="bdd${i===L.length-1?' last':''}" cx="${(d.x*k).toFixed(1)}" cy="${(-d.y*k).toFixed(1)}" r="11"/>`}).join('')}</svg>`}
// 20, T20, D20, 25, Bull: the way the scoring keys say it
const dLab=l=>l==='SB'?'25':l==='DB'?'Bull':String(l).replace(/^S(?=\d)/,'');
const bdL=a=>a.n===25?(a.m===2?'Bull':'25'):(a.m===3?'T':a.m===2?'D':'')+a.n;
// what the bot up now is going for with its next dart
function botAim(m){const p=m.turn,lv=lvlOf(m,p,m.mi[p]);
  if(m.kind==='x01'){const b=m.bt,rem=m.rem[p]-(b?b.t:0);if(!(b?b.o:m.opened[p]))return {n:20,m:2};const f=fbOf(m,p,m.mi[p]);return humanAim(rem,skOf(f?fbX(m,f,rem):lv),3-m.td.length,m.rem.some((r,i)=>i!==p&&r<=60))}
  if(m.kind==='killer'){const foes=m.players.map((_,i)=>i).filter(i=>i!==p&&m.lives[i]>0).sort((a,b)=>m.lives[a]-m.lives[b]),t=m.kil[p]?foes[0]:p;return t==null?null:{n:m.num[t],m:2,t}}
  return {n:bobTarget(m),m:2}}
function botPanel(m){if(OLD)return botPanel0(m);
  const x=m.kind==='x01',b=m.bt,E=b&&b.end,k=m.td.length,a=E||k>2?null:botAim(m),sp={slow:'Slow',med:'Medium',fast:'Fast'}[S.speed||'med'],sy=styOf(m,m.turn,m.mi[m.turn]);
  const say=E?(E.o?'Checked out':m.rem[m.turn]-E.t<2?'Bust':`${E.t} scored`):a?`Going for <b>${bdL(a)}</b>`:'';
  return `<div class="pad botpad${x?' dcpad':' tall'}"><div class="dctop"><button class="k back" data-a="undo" aria-label="Back, undo my last turn" ${U.length?'':'disabled'}>Back</button><div class="dcdisp bdt" role="status"><span>${say}${sy&&sy.n?`<small>${esc(sy.n)}</small>`:''}</span></div><button class="k q bdsp" data-a="spdn" aria-label="${sp} Speed for the bot. Tap to change">${sp} <small>Speed</small></button></div>
  <div class="${x?'dck ':''}botk"><div class="bbw">${bdSvg(m.td,a)}<div class="bbs">${x?`<b class="bbt">${b?b.t:0}</b>`:''}${[0,1,2].map(i=>`<span${m.td[i]?' class="in"':''}>${m.td[i]?esc(dLab(m.td[i].l)):'·'}</span>`).join('')}</div></div></div></div>`}
H.spdn=()=>H.speed({slow:'med',med:'fast',fast:'slow'}[S.speed||'med']);
// the board and what its rings are worth, for How to play
function bdKey(){return OLD?'':`<div class="bdk">${bdSvg([],null)}<ul><li><i class="kd"></i><span><b>Outer ring</b>Double</span></li><li><i class="kt"></i><span><b>Inner ring</b>Treble</span></li><li><i class="kb"></i><span><b>Middle</b>25, and 50 for the red</span></li></ul></div>`}
