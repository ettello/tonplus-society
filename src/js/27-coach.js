/* ---------- Suggestions built from how each member plays ----------
   weakSpots() compares doubles, checkouts, scoring and Cricket with what is normal at that member's own average, so everyone gets
   their own weakest area, not the area everyone finds hard. It only names a weakness when there are enough darts behind it.
   Habits count too: someone who never plays Cricket isn't sent to Cricket drills, and an area trained today steps back.
   The "normal" numbers come from the app's own throwing model (the one behind the bots). Private to the member. */
const CHB={dbl:[[18.6,4],[25.7,7],[36.9,11],[47.6,15.5],[58.7,21],[69.1,26],[84.5,36]],tre:[[18.6,6.7],[25.7,8.8],[36.9,12.3],[47.6,15.8],[58.7,19.9],[69.1,24],[84.5,32]],
  easy:[[18.6,5],[25.7,8.4],[36.9,16],[47.6,27],[58.7,36],[69.1,46],[84.5,61]],2:[[18.6,1],[25.7,2.6],[36.9,5.9],[47.6,11.4],[58.7,19],[69.1,25.5],[84.5,40]],3:[[18.6,.1],[25.7,.2],[36.9,.3],[47.6,.7],[58.7,1.6],[69.1,2.9],[84.5,6.8]]};
function chAt(T,a){if(a<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(a<=T[i][0])return T[i-1][1]+(T[i][1]-T[i-1][1])*(a-T[i-1][0])/(T[i][0]-T[i-1][0]);return T[T.length-1][1]}
const COA={doubles:['dbl','atd','bobs'],scoring:['treble','nine'],cricket:['gate','pz','sit'],finishing:['cc','take','ladder']};
const COW={doubles:'your doubles',scoring:'your scoring',cricket:'your Cricket',finishing:'your checkouts'};
function coDrills(a){const nw=isNew(),last=k=>{const L=(P.dlog||{})[k]||[];return L.length?L[L.length-1].t||0:0};return COA[a].filter(k=>!nw||!['take','bobs','ladder','sit'].includes(k)).map((k,i)=>[k,i,last(k)]).sort((x,y)=>x[2]-y[2]||x[1]-y[1]).map(x=>x[0])}
function weakSpots(){
  const now=Date.now(),all=(prof(ME_EMAIL).mlog||[]).filter(x=>x.t>now-60*864e5),sum=(L,k)=>L.reduce((a,x)=>a+(+x[k]||0),0),x01=all.filter(x=>x.k==='x01'&&x.darts),cr=all.filter(x=>x.k==='cricket'&&x.cd),dl=k=>((P.dlog||{})[k]||[]).filter(x=>x.t>now-60*864e5);
  const A=sum(x01,'darts')>=60?sum(x01,'pts')/sum(x01,'darts')*3:null,M=sum(cr,'cd')>=60?sum(cr,'marks')/sum(cr,'cd')*3:null,MA=M!=null?lvTab(LVT,lvInv(LVM,M)):null,L=A!=null&&MA!=null?(A+MA)/2:A!=null?A:MA!=null?MA:avgOf(myBotLv('x')); // Cricket put on the 01 scale through the bot levels
  const rec=all.slice(-40),share=rec.length?rec.filter(x=>x.k==='cricket').length/rec.length:null,row={};
  // luck: how far short of the target, in standard steps. Below 1.3 it could just be a cold night, so nothing is said
  const put=(a,r,why,luck)=>{(row[a]??=[]).push([r,why,luck==null?9:luck])},Z=(h,n,e)=>(n*e-h)/Math.sqrt(n*e*(1-e)),R=v=>Math.round(v);
  // doubles: match darts plus Doubles practice
  {let h=sum(x01,'dHit'),n=sum(x01,'dAt');dl('dbl').slice(-8).forEach(x=>{const m=/^(\d+)\/(\d+)/.exec(x.lab||'');if(m){h+=+m[1];n+=+m[2]}});const e=chAt(CHB.dbl,L)/100;if(n>=15&&n*e>=2)put('doubles',(h+20*e)/(n+20)/e,`You've hit ${h} of ${n} darts at doubles lately (${R(100*h/n)}%). Around ${R(100*e)}% is a fair target for your average.`,Z(h,n,e))}
  // checkouts: Checkout Challenge and the 9-dart takeout level
  {let h=0,n=0,e=0;dl('cc').slice(-8).forEach(x=>{const m=/^(\d+)\/(\d+)/.exec(x.lab||'');if(!m||!x.ty)return;h+=+m[1];n+=+m[2];e+=+m[2]*(x.ty==='mix'?(chAt(CHB[2],L)+chAt(CHB[3],L))/2:chAt(CHB[x.ty]||CHB[2],L))/100});if(n>=10&&e>=2)put('finishing',(h+2)/(e+2),`You've taken out ${h} of ${n} in Checkout Challenge lately. About ${R(e)} is a fair target for your average.`,(e-h)/Math.sqrt(e*(1-Math.min(.9,e/n))));
    const q=P.tk;if(q&&q.lv&&q.n>=20){const t=tkFrom(L);put('finishing',Math.max(.4,Math.min(1.6,q.lv/t)),`Your 9-dart takeout level is ${R(q.lv)}. Around ${R(t)} would match your average.`)}}
  {let h=0,n=0;dl('treble').slice(-6).forEach(x=>{const m=/(\d+) of (\d+) darts/.exec(x.lab||'');if(m){h+=+m[1];n+=+m[2]}});const e=chAt(CHB.tre,L)/100;if(n>=30)put('scoring',(h+25*e)/(n+25)/e,`You've hit ${h} of ${n} darts at trebles lately (${R(100*h/n)}%). Around ${R(100*e)}% is a fair target for your average.`,Z(h,n,e))}
  if(A!=null&&M!=null){put('scoring',A/L,`Your 01 average (${A.toFixed(1)}) is behind your Cricket (${M.toFixed(2)} MPR).`);put('cricket',MA/L,`Your Cricket (${M.toFixed(2)} MPR) is behind your 01 average (${A.toFixed(1)}).`)}
  // the double you miss most, compared with the rest of your own
  let wd=null;{const E=Object.entries(P.dst||{}).filter(([,x])=>x[1]>=12),T=E.reduce((a,[,x])=>[a[0]+x[0],a[1]+x[1]],[0,0]),av=T[1]?T[0]/T[1]:0;if(E.length>=3&&T[0]>=3){const s=E.map(([d,x])=>[+d,(x[0]+10*av)/(x[1]+10)/av,x]).sort((a,b)=>a[1]-b[1])[0];if(s[1]<.75)wd={d:s[0],n:s[0]===25?'Bull':'D'+s[0],h:s[2][0],t:s[2][1]}}}
  const age=a=>{const t=Math.max(0,...COA[a].map(k=>{const D=(P.dlog||{})[k]||[];return D.length?D[D.length-1].t||0:0}));return t?(now-t)/864e5:99};
  const rows=Object.keys(COA).map((a,i)=>{const r=(row[a]||[]).sort((x,y)=>(y[2]>=1.3)-(x[2]>=1.3)||x[0]-y[0])[0],gap=r?Math.max(-.4,Math.min(.6,1-r[0])):0;let need=gap;const weak=gap>.15&&r[2]>=1.3;
    if(share!=null&&rec.length>=8){if(a==='cricket')need+=share===0?-1:share>=.6?.12:0;else if(share===1)need-=.5}
    const d=age(a);if(d<.8)need-=.2;else if(d>=7)need+=.03;return {a,need,weak,why:weak?r[1]:'',i}}).sort((x,y)=>y.need-x.need||x.i-y.i);
  const top=rows[0],known=Object.keys(row).length>0;
  return {rows,area:top.a,wd,share,known,L,weak:rows.filter(r=>r.weak&&r.need>0),
    why:top.weak?top.why:share===1&&rec.length>=8?'You mostly play Cricket, so this leans that way.':known?'Nothing stands out as weak right now, so this keeps things balanced.':'Play a few games and this starts picking what you need most.'}}
function tFocus(){return S.tfocus&&S.tfocus!=='auto'?S.tfocus:weakSpots().area}
const tAuto=()=>!S.tfocus||S.tfocus==='auto';
// drills for Today's session: mostly your weakest area, with one from the next one in longer sessions
function tKeys(n){const ok=k=>k!=='bobs',c=weakSpots(),D=a=>coDrills(a).filter(ok);if(!tAuto())return ['loose',...FOC[S.tfocus].filter(k=>k!=='take'||!isNew())].slice(0,n);
  const a=D(c.rows[0].a),nx=c.rows.slice(1).filter(r=>r.need>-.3),b=nx.length?D(nx[0].a):[],L=n>=4?[a[0],a[1],b[0],a[2]]:[a[0],c.weak.length>1?b[0]:a[1],b[0],a[1]];return ['loose',...new Set(L.filter(Boolean))].slice(0,n)}

/* ---------- Home: "Picked for you" ---------- weak spots and things you haven't tried, taking turns */
function picks(){const c=weakSpots(),now=Date.now(),dl=k=>(P.dlog||{})[k]||[],done=k=>dl(k).length||(P.tried||{})[k],mine=(prof(ME_EMAIL).mlog||[]).filter(x=>x.t>now-30*864e5),people=mine.filter(x=>(x.opp||[]).length&&!x.opp.includes('bot')),trio=people.some(x=>x.opp.length>1);
  const area=k=>Object.keys(COA).find(a=>COA[a].includes(k)),weak=[],fresh=[],old=[],rest=[],used={};
  c.weak.forEach(r=>{let k=coDrills(r.a)[0],why=r.why;const p={k,t:'Work on '+COW[r.a],why};if(r.a==='doubles'&&c.wd){p.k='dbl';p.tgt=c.wd.d;p.why=`${c.wd.n} is your weakest double: ${c.wd.h} of ${c.wd.t}.`}weak.push(p);used[p.k]=1});
  if(c.wd&&!used.dbl){weak.push({k:'dbl',tgt:c.wd.d,t:'Work on your doubles',why:`${c.wd.n} is your weakest double: ${c.wd.h} of ${c.wd.t}.`});used.dbl=1}
  const order=c.rows.filter(r=>r.need>-.3).flatMap(r=>coDrills(r.a));
  order.forEach(k=>{if(used[k])return;const L=dl(k),d=L.length?Math.floor((now-(L[L.length-1].t||0))/864e5):0;if(!done(k))fresh.push({k,t:'Try something new',why:"You haven't played this yet."});else if(L.length&&d>=10)old.push({k,t:'Been a while',why:d>60?'You haven\'t played this in a couple of months.':`Last played ${d} days ago.`});else rest.push({k,t:'Keep it going',why:`Good for ${COW[area(k)]}.`})});
  TRYG.filter(x=>x.length>1).forEach(([k])=>{const w=k==='battle'?(people.length>=3?'You play people a lot. Battle them on checkouts.':''):trio?'You often play with three or more.':'';if(!done(k)&&w)fresh.unshift({k,t:'Try something new',why:w});else rest.push({k,t:'Something different',why:k==='battle'?'Works against a bot too.':'Good when friends are around.'})});
  const out=[];fresh.push(...old);while(weak.length||fresh.length){if(weak.length)out.push(weak.shift());if(fresh.length)out.push(fresh.shift())}return out.concat(rest)}
function tryPick(){const L=picks(),d=dayNo();return L[((L[0]&&/^Work/.test(L[0].t)?d%2:0)+(S.tryN||0))%L.length]}
function tryCard(){if(!P.me||P.me.guest||welcomeOn()&&!P.dlog)return '';const p=tryPick(),k=p.k,x=TRYG.find(z=>z[0]===k)||[k],nm=(x[1]||DR[k][0])+(p.tgt?` · ${p.tgt===25?'Bull':'D'+p.tgt}`:''),art=TART[k]||(k==='battle'?TART.cc:GART[k]?GART[k]():'').replace(/D16/,p.tgt?(p.tgt===25?'Bull':'D'+p.tgt):'D16');
  return `<section class="scard tryc"><div class="pch"><h2>${p.t}</h2><button class="btn sm alt" data-a="trynext">Another</button></div><button class="gcard tryb t-dbl" data-a="trygo" data-v="${k}"><span class="gart">${art}</span><span class="gtx"><b>${esc(nm)}</b><span>${esc(x[2]||DR[k][1])}</span><small class="why">${esc(p.why)}</small></span></button></section>`}

/* ---------- Home: Today's task ---------- fits what you play, and ticks itself off */
// a day runs from 4am to 4am, local time
function dayOff(){return new Date().getTimezoneOffset()*6e4+4*3600e3}
function dayNo(){return Math.floor((Date.now()-dayOff())/864e5)}
const DTASK={sess:['Finish a 10-min session','train'],battle:['Play one Checkout Battle','battles'],bot:['Beat a bot','play'],match:['Play one match','play'],pz:['Win 3 Cricket puzzles','train']};
function dtText(k){return DTASK[k]||[`Finish ${DR[k.slice(2)][0]}`,'train']}
function dtOk(k){return !!k&&(!!DTASK[k]||k.slice(0,2)==='d:'&&!!DMETA[k.slice(2)])}
function dtDone(d,k){const a=d*864e5+dayOff(),b=a+864e5,on=x=>x.t>=a&&x.t<b,M=()=>(prof(ME_EMAIL).mlog||[]).filter(on),dl=z=>((P.dlog||{})[z]||[]).filter(on);
  return k==='sess'?P.taskDone===d:k==='battle'?on({t:(P.cc||{}).lastB||0}):k==='bot'?M().some(x=>x.w&&(x.opp||[]).includes('bot')):k==='match'?M().length>0:k==='pz'?dl('pz').filter(x=>/^Win/.test(x.lab||'')).length>=3:dl(k.slice(2)).length>0}
function dayTask(){const d=dayNo(),o=P.dtk;let k=o&&o.d===d&&dtOk(o.k)?o.k:null;
  // picked once a day, so finishing it doesn't swap it for another. Yesterday's is kept for a match that lands late from another device
  if(!k){const c=weakSpots(),L=['sess','battle','bot',...(c.share===0?[]:['pz','d:gate']),'sess','match'].filter(z=>z!=='pz'||!isNew());k=c.weak.length&&d%2?'d:'+coDrills(c.weak[0].a)[0]:L[d%L.length];if(k==='d:pz')k='pz';P.dtk={d,k,p:o&&o.d<d?{d:o.d,k:o.k}:null};saveP()}
  const [t,go]=dtText(k);return {t,go,k,done:dtDone(d,k)}}

/* ---------- Day streak ---------- finishing Today's task adds a day. Every 7th day earns a freeze (2 at most), and a freeze
   covers a day you missed. P.stk = {n: days, d: last day finished, fz: freezes, best} */
function stAdd(d){const s=P.stk??={n:0,d:0,fz:0,best:0};if(d<=s.d)return false;const miss=s.d?d-s.d-1:0;if(s.n&&miss<=s.fz){s.fz-=miss;s.n++}else s.n=1;s.d=d;s.e=ME_EMAIL;s.best=Math.max(s.best||0,s.n);s.up=s.n%7===0&&s.fz<2;if(s.up)s.fz++;return true}
function stNow(){const s=P.stk||{n:0,d:0,fz:0,best:0},miss=s.d?Math.max(0,dayNo()-s.d-1):0,alive=s.n&&miss<=s.fz;return {n:alive?s.n:0,fz:alive?s.fz-miss:s.fz,cov:alive&&miss>0,today:s.d===dayNo(),best:s.best||0}}
// runs on every draw, so it counts wherever the task gets finished
function stTick(){if(!P.me||P.me.guest||welcomeOn()&&!P.dlog&&!(prof(ME_EMAIL).games))return;const d=dayNo();if(P.stk&&P.stk.d===d&&P.stk.e===ME_EMAIL)return;const t=dayTask(),y=P.dtk.p;
  if(y&&dtOk(y.k)&&y.d>((P.stk||{}).d||0)&&dtDone(y.d,y.k)&&stAdd(y.d))saveP();
  if(t.done&&stAdd(d)){saveP();count('feature:streak-day');if(!CEL)cel(String(P.stk.n),P.stk.up?'Freeze earned':'Day streak')}}
function stCard(){const s=stNow();return `<button data-a="stinfo"><b class="n">${s.n}</b><span>Day streak<br><small>${s.today?'Safe today':s.cov?'Saved by a freeze':`${s.fz} freeze${s.fz===1?'':'s'} saved`}</small></span></button>`}
Object.assign(H,{stinfo(_,b){H.bdinfox();const s=stNow();document.body.insertAdjacentHTML('beforeend',`<div class="bpsc" data-a="bdinfox"></div><div class="bpop" role="dialog" aria-modal="true" aria-labelledby="bp-t" tabindex="-1"><h2 id="bp-t">${s.n} day${s.n===1?'':'s'}</h2><p>Finish Today's task to add a day. Every 7 days in a row earns a freeze, up to 2, and a freeze covers a day you miss. Days start at 4am.</p><p class="bpct">Best: ${s.best} · Freezes: ${s.fz}</p><button class="btn" data-a="bdinfox">Got it</button></div>`);BPB=b;document.querySelector('.bpop').focus({preventScroll:true})}});
