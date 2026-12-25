/* ---------- Friend bots: a bot that throws like a friend ----------
   1. Every finished leg leaves a short record in the member's own log (fbRec): turn scores in 01, hits per area in Cricket.
   2. The member's own device boils the last 60 legs down to a small profile (fbPrint), recent legs counting most.
   3. Friends get that profile, never the matches behind it, and only with the member's switch on. A game unlocks at 20 legs.
   4. The bot throws from it: scoring and finishing are separate skills, plus swings from match to match,
      and in Cricket their stronger numbers, how much they like to pile on points and where they start.
   The tables turn what we measure back into skill. They come from playing the app's own bots through the very same
   measuring code, so its quirks cancel out. */
const FBN=20,FBH=15; // legs to unlock, and how many legs back counts for half
const FBT={sc:[27.1,32.1,36.5,42.2,46.9,52.2,58.3,66.1,73.9,84.9,96.8],ck:[2.2,4.2,6.9,11.1,16.5,22.1,28.7,36.6,44.9,55,65.8],top:[.46,.62,.8,1.01,1.27,1.47,1.7,1.99,2.33,2.71,3.18],low:[.61,.76,.94,1.12,1.42,1.61,1.83,2.17,2.49,2.93,3.44],bul:[.36,.5,.68,.84,1.16,1.36,1.65,1.95,2.2,2.51,2.8],
  pm:[[.136,.096,.074,.061,.069,.068,.067,.078,.077,.081,.08],[.154,.108,.087,.072,.085,.082,.079,.172,.166,.163,.167],[.195,.164,.133,.116,.23,.22,.21,.271,.276,.278,.288]]};
// ---- 1. record
function fbRec(m,i){if((m.members[i]||[]).length!==1||m.players.length<2||m.hc||m.koth)return null;
  if(m.kind==='x01'){if(m.din)return null;const L=legsOf(m).map(l=>l.acts.filter(a=>a.p===i&&(a.t==='s'||a.t==='o')).map(a=>a.t==='o'?'o'+a.v+'.'+a.k:a.res==='Bust'?'b':a.v).join(' ')).filter(Boolean);return L.length?{s:m.startV||501,L}:null}
  if(m.kind==='cricket'){const by={};(m.tlog||[]).forEach(t=>{const L=(by[t.leg]??=[]),z=L[L.length-1];if(z&&z.p===t.p&&m.players.length>1)return;L.push(t)}); // before 1.15 the winning turn was logged twice
    const L=Object.values(by).map(T=>fbCrLeg(T,i,m.players.length)).filter(x=>x&&x[0]>=12);return L.length?{L}:null}return null}
// one Cricket leg -> [darts, marks, point marks, top marks, top darts, low marks, low darts, bull marks, bull darts, first number closed]
function fbCrLeg(T,i,n){const mk=[...Array(n)].map(()=>Array(7).fill(0)),o=[0,0,0,0,0,0,0,0,0,-1];let last=0;
  T.forEach((t,ti0)=>{const D=(t.l||'').split(' ').filter(Boolean).map(x=>{if(x==='SB')return[6,1];if(x==='DB')return[6,2];const q=/^([TD]?)(\d+)$/.exec(x),t=q?CR.indexOf(+q[2]):-1;return t<0?[-1,0]:[t,q[1]==='T'?3:q[1]==='D'?2:1]});
    if(t.p===i){const h=D.find(d=>d[0]>=0);let nx=mk[i].findIndex(x=>x<3);last=h?h[0]:nx<0?last:nx}
    let nd=0;D.forEach(([ti,m])=>{nd++;if(ti<0)return;for(let q=0;q<m;q++){const cl=mk[t.p][ti]>=3,op=mk.some((x,j)=>j!==t.p&&x[ti]<3);if(cl&&!op)break;if(t.p===i){o[1]++;if(cl)o[2]++;const z=ti<3?3:ti<6?5:7;o[z]++}if(!cl){mk[t.p][ti]++;if(t.p===i&&mk[i][ti]===3&&o[9]<0)o[9]=ti}}});
    if(t.p===i){const k=ti0===T.length-1?nd:3; // a short entry means the rest missed, except on the winning turn
      o[0]+=k;o[last<3?4:last<6?6:8]+=k}});return o}
// ---- 2. boil down
function fbLegX(s,str){let r=s,sp=0,sd=0,cv=0,co=0,p=0,d=0;const vs=[];str.split(' ').forEach(x=>{const o=x[0]==='o',b=x==='b',[v,k]=o?x.slice(1).split('.').map(Number):[b?0:+x,3];if(r>170){sp+=v;sd+=k;vs.push(v)}if(r<=60){cv++;if(o)co++}p+=v;d+=k;r-=v});return {sp,sd,cv,co,vs,p,d}}
const fbInv=(T,v)=>{if(v<=T[0])return 0;for(let i=1;i<T.length;i++)if(v<=T[i])return i-1+(v-T[i-1])/(T[i]-T[i-1]||1);return T.length-1};
const fbR=(x,k=1)=>+x.toFixed(k);
function fbPrint(ml){const X=[],C=[];(ml||[]).forEach(e=>{const f=e.f;if(!f)return;if(e.k==='x01')f.L.forEach(s=>X.push(fbLegX(f.s,s)));else f.L.forEach(a=>C.push(a))});
  const w=(L)=>L.slice(-60).reverse().map((x,i)=>[x,Math.pow(.5,i/FBH)]),out={v:1,x:{n:X.length},c:{n:C.length}};
  if(X.length>=FBN){const W=w(X),S=f=>W.reduce((a,[x,q])=>a+f(x)*q,0),sc=3*S(x=>x.sp)/S(x=>x.sd),ck=100*S(x=>x.co)/Math.max(1,S(x=>x.cv)); // checkouts per visit from 60 or less: losing a leg early can't distort it
    // match-to-match swing: how much leg scoring moves beyond ordinary luck
    const LM=W.filter(([x])=>x.vs.length>=3),all=LM.flatMap(([x])=>x.vs),mu=all.reduce((a,b)=>a+b,0)/all.length,vv=all.reduce((a,b)=>a+(b-mu)**2,0)/all.length,bl=LM.reduce((a,[x])=>a+(x.vs.reduce((p,q)=>p+q,0)/x.vs.length-mu)**2-vv/x.vs.length,0)/LM.length;
    // three clues, mixed the way that came closest on 9,000 made-up players: scoring, checkouts, and the overall average
    const av=3*S(x=>x.p)/S(x=>x.d),a=fbInv(FBT.sc,sc),c=fbInv(FBT.ck,ck),o=lvInv(LVT,av),cl=x=>fbR(Math.max(0,Math.min(10,x)));
    Object.assign(out.x,{ls:cl(.05+.81*a-.05*c+.24*o),lf:cl(.26-.57*a+.33*c+1.2*o),av:fbR(av),sw:fbR(Math.max(0,Math.min(6,Math.sqrt(Math.max(0,bl))*LM.length/(LM.length+20))))})}
  if(C.length>=FBN){const W=w(C),S=i=>W.reduce((a,[x,q])=>a+x[i]*q,0),R=(a,b)=>3*S(a)/Math.max(1,S(b)),lt=fbInv(FBT.top,R(3,4)),ll=fbInv(FBT.low,R(5,6)),lb=fbInv(FBT.bul,R(7,8)),pm=S(2)/Math.max(1,S(1)),mid=(lt+ll)/2,at=T=>T[Math.floor(mid)]+((T[Math.ceil(mid)]??0)-T[Math.floor(mid)])*(mid%1);
    const tier=[0,1,2].map(t=>[t+1,Math.abs(at(FBT.pm[t])-pm)]).sort((a,b)=>a[1]-b[1])[0][0],fc={};let ft=0;W.forEach(([x,q])=>{if(x[9]>=0){fc[x[9]]=(fc[x[9]]||0)+q;ft+=q}});const fb=Object.entries(fc).sort((a,b)=>b[1]-a[1])[0];
    Object.assign(out.c,{lt:fbR(lt),ll:fbR(ll),lb:fbR(lb),av:fbR(R(1,0),2),ti:tier,fst:fb&&fb[0]!=='0'&&fb[1]/ft>=.5?+fb[0]:0})}
  return out}
// ---- 4. throw
function fbOf(m,i,j){const c=m&&m.cfg&&m.cfg.fbn;return c?c[(m.members[i]||[])[j||0]]||null:null}
function fbHas(m){return !!(m&&m.cfg&&m.cfg.fbn&&m.members.some((x,i)=>x.some((n,j)=>lvlOf(m,i,j)&&fbOf(m,i,j))))}
// the swing is drawn once per match and kept, so undo doesn't change who you're playing
function fbSwing(m,b){if(b.day==null)b.day=Math.max(-2,Math.min(2,gauss()));return b.day}
const fbL=l=>l<.5?11:Math.max(1,Math.min(10,l));
function fbX(m,b,rem0){const x=b.p.x,sw=(x.sw||0)/7*fbSwing(m,b);return fbL((rem0>60?x.ls:x.lf)+sw)} // about 7 points of scoring to a level
function fbC(b,ti){const c=b.p.c;return fbL(ti<3?c.lt:ti<6?c.ll:c.lb)}
