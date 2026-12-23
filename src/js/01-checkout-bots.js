const CO_ROUTES={"2":"D1","3":"S1 D1","4":"D2","5":"S1 D2","6":"D3","7":"S3 D2","8":"D4","9":"S1 D4","10":"D5","11":"S3 D4","12":"D6","13":"S5 D4","14":"D7","15":"S7 D4","16":"D8","17":"S1 D8","18":"D9","19":"S3 D8","20":"D10","21":"S5 D8","22":"D11","23":"S7 D8","24":"D12","25":"S9 D8","26":"D13","27":"S11 D8","28":"D14","29":"S13 D8","30":"D15","31":"S15 D8","32":"D16","33":"S17 D8","34":"D17","35":"S19 D8","36":"D18","37":"S5 D16","38":"D19","39":"S7 D16","40":"D20","41":"S9 D16","42":"S10 D16","43":"S11 D16","44":"S12 D16","45":"S13 D16","46":"S14 D16","47":"S15 D16","48":"S16 D16","49":"S17 D16","50":"S18 D16","51":"S19 D16","52":"S20 D16","53":"S13 D20","54":"S14 D20","55":"S15 D20","56":"S16 D20","57":"S17 D20","58":"S18 D20","59":"S19 D20","60":"S20 D20","61":"Bull S3 D4","62":"T10 D16","63":"T13 D12","64":"T16 D8","65":"Bull S7 D4","66":"T14 D12","67":"T9 D20","68":"T12 D16","69":"T15 D12","70":"T10 D20","71":"T13 D16","72":"T16 D12","73":"T19 D8","74":"T14 D16","75":"T17 D12","76":"T20 D8","77":"T19 D10","78":"T18 D12","79":"T19 D11","80":"T20 D10","81":"T19 D12","82":"Bull D16","83":"T17 D16","84":"Bull D17","85":"T15 D20","86":"T18 D16","87":"T17 D18","88":"T20 D14","89":"T19 D16","90":"Bull D20","91":"T17 D20","92":"T20 D16","93":"T19 D18","94":"T18 D20","95":"T19 D19","96":"T20 D18","97":"T19 D20","98":"T20 D19","99":"T19 S10 D16","100":"T20 D20","101":"T19 S4 D20","102":"T14 S20 D20","103":"T17 S12 D20","104":"T15 S19 D20","105":"T16 S17 D20","106":"T17 S15 D20","107":"T16 S19 D20","108":"T16 S20 D20","109":"T17 S18 D20","110":"T18 S16 D20","111":"T19 S14 D20","112":"T20 S12 D20","113":"T19 S16 D20","114":"T20 S14 D20","115":"T19 S18 D20","116":"T19 S19 D20","117":"T20 S17 D20","118":"T20 S18 D20","119":"T19 T12 D13","120":"T20 S20 D20","121":"Bull T13 D16","122":"Bull T16 D12","123":"Bull T19 D8","124":"T20 T14 D11","125":"Bull T17 D12","126":"T19 T19 D6","127":"T20 T17 D8","128":"T18 T14 D16","129":"T19 T16 D12","130":"T20 T20 D5","131":"T19 T14 D16","132":"T18 T18 D12","133":"T19 T20 D8","134":"T20 T14 D16","135":"T19 T18 D12","136":"T20 T20 D8","137":"T20 T19 D10","138":"T20 T18 D12","139":"T19 Bull D16","140":"T20 T20 D10","141":"T19 T20 D12","142":"T20 Bull D16","143":"T18 T19 D16","144":"T19 T17 D18","145":"T20 T15 D20","146":"T19 T19 D16","147":"T19 T18 D18","148":"T19 T17 D20","149":"T20 T19 D16","150":"T20 T18 D18","151":"T18 T19 D20","152":"T20 T20 D16","153":"T19 T20 D18","154":"T19 T19 D20","155":"T19 T20 D19","156":"T20 T20 D18","157":"T20 T19 D20","158":"T20 T20 D19","160":"T20 T20 D20","161":"T20 T17 Bull","164":"T19 T19 Bull","167":"T19 T20 Bull","170":"T20 T20 Bull"};
const LBL=new Map(ALL.map(d=>[d.l,d]));
function checkout(r){const s=CO_ROUTES[r];return s?s.split(' ').map(l=>LBL.get(l==='25'?'25':l)):null}

/* ---------- bot throw model: aim at a spot, land with a random spread ---------- */
const SECT=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
function gauss(){let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
function boardSeg(x,y){
  const r=Math.hypot(x,y);
  if(r<6.35)return{n:25,m:2,v:50,l:'DB'};
  if(r<15.9)return{n:25,m:1,v:25,l:'SB'};
  if(r>170)return{n:0,m:0,v:0,l:'Miss'};
  const a=(Math.atan2(x,y)*180/Math.PI+369)%360,n=SECT[Math.floor(a/18)%20];
  const m=r>=99&&r<107?3:r>=162?2:1;
  return{n,m,v:n*m,l:(m===3?'T':m===2?'D':'S')+n};
}
function throwAt(n,m,lvl,sg,o){
  let x=0,y=0;
  if(n!==25){const a=SECT.indexOf(n)*18*Math.PI/180,r=(o&&o.rr)||(m===3?103:m===2?166:130);x=r*Math.sin(a);y=r*Math.cos(a)}
  const s=sg||sigOf(lvl);return boardSeg(x+(o?o.x||0:0)+gauss()*s,y+(o?o.y||0:0)+gauss()*s*1.22);
}
// where a human of this standard aims in 01: weaker players aim at the fat 20 and set up a friendly double; good players follow pro routes
function humanAim(rem,A){const score={n:20,m:A<35?1:3,rr:A<35?118:0};const lb=l=>LBL.get(l);
  if(rem>170)return score;const r=CO_ROUTES[rem];
  if(A>=55&&r)return lb(r.split(' ')[0]);
  if(A>=35){if(rem<=100&&r)return lb(r.split(' ')[0]);if(rem>100)return score}
  if(rem<=40&&rem%2===0)return lb('D'+rem/2);if(rem===50)return lb('DB')||{n:25,m:2};
  for(const d of [32,40,16,36,24,20,8,12,4,2]){const s=rem-d;if(s>=1&&s<=20)return{n:s,m:1}}
  return rem>60?score:{n:rem%2?1:Math.min(20,Math.max(1,rem-32)),m:1}}


/* ---------- Checkout Challenge minigame ---------- */
const CC_POOL={2:[],3:[],easy:[]};for(let r=2;r<=40;r++)CC_POOL.easy.push(r);for(let r=41;r<=170;r++){const o=minOut(r);if(!o)continue;if(o.length===2&&r<=110)CC_POOL[2].push(r);if(o.length===3&&r>=99)CC_POOL[3].push(r)}
function ccPick(type,last){const pool=type==='mix'?(Math.random()<.5?CC_POOL[2]:CC_POOL[3]):CC_POOL[type];let n;do n=pool[Math.floor(Math.random()*pool.length)];while(n===last&&pool.length>1);return n}
function ccStats(c,i){const r=c.res[i].filter((_,k)=>!isCh(c.nums[k])),att=r.length,hits=r.filter(x=>x>0),won=c.battle?c.res[0].reduce((s,_,k)=>s+(ccWin(c,k)===i?(c.cw&&c.cw[k]?c.cw[k].p:1):0),0):0;
  return{att,hits:hits.length,pct:att?Math.round(100*hits.length/att):0,avg:hits.length?(hits.reduce((a,b)=>a+b,0)/hits.length).toFixed(2):'–',won}}
function ccWin(c,k){const cw=c.cw&&c.cw[k];if(cw)return cw.p?cw.w:-1;const a=c.res[0][k],b=c.res[1]?.[k];if(a==null||b==null)return -2;const z=isCh(c.nums[k])?999:9,x=a||z,y=b||z;return x===y?-1:x<y?0:1}
function ccCard(bat){const s0=S.ccs??={rounds:5,type:isNew()||isBeg()?'easy':'mix',mode:'solo',opp:''};const s=s0;s.mode=bat?'battle':'solo';const b=P.cc||{};
  return `<section class="card"><div class="ch"><h2>${bat?'Checkout Battle':'Checkout Challenge'}</h2><span class="sub">${bat?'Rated':'Training'}</span></div>
  <p class="sub">${bat?'Head to head on the same numbers. One visit each; fewer darts takes the round.':"A random finish you'd often be left on. One visit (3 darts) to take it out."}</p>
  <p class="lbl">First to</p>${seg('ccr',s.rounds,[[3,'3'],[5,'5'],[10,'10'],[0,'Unlimited']],'segf four')}
  <p class="lbl">Finishes</p>${seg('cct',s.type,[['easy','Easy ≤40'],['2','Medium'],['3','Hard'],['mix','Mix']],'segf four')}${chSeg()}
  ${s.mode==='battle'?`<p class="lbl">Opponent</p><input data-cc="opp" value="${esc(s.opp)}" placeholder="Name, email, or Bot" aria-label="Opponent" style="width:100%;min-height:48px;margin-bottom:10px">`:''}
  <button class="btn" data-a="ccgo">Start</button>
</section>`}