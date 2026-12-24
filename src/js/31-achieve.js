/* ---------- Achievements ---------- (Stats > Achievements)
   Every achievement has the same five tiers, and a tier means the same thing everywhere:
   Member (everyone gets here), Regular, Captain (better than most), Chairman, Legend.
   Skill goals follow one ladder, a 30 / 45 / 60 / 75 / 95 average. Everyday counts go up by ten each time.
   v(p) reads a number the app already keeps, so nothing here is made up and past play counts.
   lo:1 = lower is better. tr = the one tier a hidden medal is worth.
   P.ach = {v:2, g:{id:[time earned per step]}, n: medals not looked at yet, rk: club rank last seen, nt: show the "new tiers" note}. */
const MED=[['Member','mt0'],['Regular','mt1'],['Captain','mt2'],['Chairman','mt3'],['Legend','mt4']];
const dlN=k=>((P.dlog||{})[k]||[]),dlBest=k=>dlN(k).reduce((a,x)=>Math.max(a,+x.v||0),0),pcv=v=>v+'%',nmv=v=>v.toLocaleString();
const rtBest=k=>Math.max(prof(ME_EMAIL)[k]||0,...(P.rh||[]).map(x=>x[k]||0));
const TEN=[1,10,100,1000,10000],RARE=[1,5,25,100,500];
const ACG=[['score','Scoring','Big turns, big averages'],['fin','Finishing','Closing it out'],['cr','Cricket','Marks and bulls'],['pr','Practice','Time on the drills'],['club','The Club','Showing up and moving up'],['sec','Hidden','Find out by playing']];
const ACH=[
 {id:'ton',g:'score',l:'100',n:'Ton Machine',d:'Score 100 or more in one turn.',s:TEN,v:p=>(p.t100||0)+(p.t140||0)+(p.t180||0),go:'501',u:'tons'},
 {id:'t140',g:'score',l:'140',n:'Heavy Hitter',d:'Score 140 or more in one turn.',s:[1,10,100,1000,5000],v:p=>(p.t140||0)+(p.t180||0),go:'501',u:'turns'},
 {id:'t180',g:'score',l:'180',n:'Maximum',d:'Three treble 20s in one turn: 180, the highest score you can throw.',s:[1,10,100,500,2500],v:p=>p.t180||0,go:'501',u:'maximums'},
 {id:'avg',g:'score',l:'AVG',n:'Match Average',d:'Your best average in an 01 match.',s:[30,45,60,75,95],v:p=>p.bestAvg||0,go:'501',f:v=>(+v).toFixed(1)},
 {id:'leg',g:'score',l:'LEG',n:'Quick Leg',d:'Win a leg of 501 in as few darts as you can.',s:[36,24,18,14,11],lo:1,v:p=>p.leg5||0,go:'501',f:v=>v+' darts'},
 {id:'out',g:'fin',l:'OUT',n:'Big Finish',d:'Your highest checkout.',s:[40,80,110,140,161],v:p=>p.hiOut||0,go:'501'},
 {id:'xton',g:'fin',l:'T+',n:'Ton+ Club',d:'Finish a leg of 01 from 100 or more in one turn.',s:RARE,v:p=>p.xTon||0,go:'501',u:'checkouts'},
 {id:'legs',g:'fin',l:'WIN',n:'Closer',d:'Win legs of 01.',s:TEN,v:p=>p.legsWon||0,go:'501',u:'legs'},
 {id:'take',g:'fin',l:'9D',n:'Nine to Nothing',d:'The highest number you finish in the 9-dart takeout drill.',s:[60,90,121,150,180],v:()=>P.tk&&P.tk.top||0,go:'take'},
 {id:'batt',g:'fin',l:'VS',n:'Battle Tested',d:'Win Checkout Battles.',s:RARE,v:()=>P.cc&&P.cc.battle&&P.cc.battle.w||0,go:'battles',u:'wins'},
 {id:'marks',g:'cr',l:'///',n:'On the Board',d:'Marks scored in Cricket, all time.',s:[10,100,1000,10000,100000],v:p=>p.cMarks||0,go:'cricket',u:'marks'},
 {id:'mpr',g:'cr',l:'MPR',n:'Sharp Marks',d:'Your best marks per round in a Cricket match.',s:[1.2,1.8,2.4,3,3.8],v:p=>Math.max(p.hiMpr||0,...(p.mlog||[]).filter(x=>x.k==='cricket'&&x.cd>=30).map(x=>+(x.marks/x.cd*3).toFixed(2)),0),go:'cricket',f:v=>(+v).toFixed(2)},
 {id:'bulls',g:'cr',l:'3B',n:'Three Bulls',d:'Three bulls in one turn of Cricket. Outer and inner bulls both count.',s:RARE,v:p=>p.cHt||0,go:'cricket',u:'times'},
 {id:'m9',g:'cr',l:'9M',n:'Nine Marks',d:'Three trebles on open numbers in one turn of Cricket.',s:RARE,v:p=>p.c9||0,go:'cricket',u:'times'},
 {id:'shan',g:'cr',l:'S·D·T',n:'Shanghai',d:'A single, a double and a treble of the same number in one turn of Cricket.',s:RARE,v:p=>p.cSh||0,go:'cricket',u:'times'},
 {id:'puz',g:'cr',l:'?!',n:'Puzzle Mind',d:'Your best Cricket puzzle rating.',s:[1050,1150,1300,1450,1600],v:()=>dlN('pz').length?Math.max(P.pzr||0,dlBest('pz')):0,go:'pz',z:1000},
 {id:'drill',g:'pr',l:'REP',n:'Put the Reps In',d:'Finish training drills.',s:[1,10,50,250,1000],v:()=>Object.keys(DMETA).reduce((a,k)=>a+dlN(k).length,0),go:'train',u:'drills'},
 {id:'tour',g:'pr',l:'ALL',n:'Drill Tourist',d:'Try every drill at least once.',s:[1,3,6,9,11],v:()=>Object.keys(DMETA).filter(k=>dlN(k).length).length,go:'train',u:'drills'},
 {id:'bob',g:'pr',l:'27',n:"Bob's Best",d:"Your best score in Bob's 27.",s:[50,150,300,600,900],v:p=>p.bob27>0?p.bob27:0,go:'bobs'},
 {id:'treb',g:'pr',l:'T20',n:'Treble Trouble',d:'Your best treble rate in Treble scoring.',s:[10,20,30,40,50],v:()=>dlBest('treble'),go:'treble',f:pcv},
 {id:'dbls',g:'pr',l:'D16',n:'Double Trouble',d:'Your best hit rate in Doubles practice.',s:[10,20,30,40,50],v:()=>dlBest('dbl'),go:'dbl',f:pcv},
 {id:'atd',g:'pr',l:'D1',n:'Round Trip',d:'Get around the doubles in as few darts as you can.',s:[200,140,100,70,50],lo:1,v:()=>P.atd||0,go:'atd',f:v=>v+' darts'},
 {id:'str',g:'club',l:'DAY',n:'Iron Arm',d:"Your longest day streak. Finish Today's task to add a day.",s:[3,7,30,100,365],v:()=>stNow().best,go:'home',u:'days'},
 {id:'games',g:'club',l:'GO',n:'Part of the Furniture',d:'Finish matches of any kind.',s:TEN,v:p=>p.games||0,go:'play',u:'matches'},
 {id:'wins',g:'club',l:'W',n:'Winner',d:'Win matches, bots included.',s:TEN,v:p=>p.wins||0,go:'play',u:'wins'},
 {id:'come',g:'club',l:'0–2',n:'Comeback',d:'Win a match after being two or more legs down.',s:RARE,v:p=>p.cBk||0,go:'501',u:'comebacks'},
 {id:'boss',g:'club',l:'BOSS',n:'Boss Ladder',d:'The toughest bot you\'ve beaten, from Intern to CEO.',s:[1,5,7,9,10],v:p=>p.hiBot||0,go:'play',f:v=>v>0?BT[v]:'None yet'},
 {id:'arrows',g:'club',l:'>>>',n:'Worn-in Flights',d:'Darts thrown in matches.',s:[100,1000,10000,100000,1000000],v:p=>(p.xDarts||0)+(p.cDarts||0),go:'play',u:'darts'},
 {id:'rx',g:'club',l:'01',n:'01 Rating',d:'The highest 01 rating you\'ve reached.',s:[1000,1250,1500,1750,2000],v:()=>rtBest('r01'),go:'501',z:700,rk:1},
 {id:'rc',g:'club',l:'CR',n:'Cricket Rating',d:'The highest Cricket rating you\'ve reached.',s:[1000,1250,1500,1750,2000],v:()=>rtBest('rcr'),go:'cricket',z:700,rk:1},
 {id:'champ',g:'club',l:'W1',n:'Weekly Champ',d:'Finish first on a weekly board. The boards reset every Monday.',s:[1,3,10,25,52],v:()=>P.champs||0,go:'battles',u:'wins'},
 {id:'fish',g:'sec',tr:3,l:'170',n:'The Big Fish',d:'Check out 170, the biggest finish there is.',h:'The biggest one in the sea.',s:[1],v:p=>p.hiOut>=170?1:0},
 {id:'bnb',g:'sec',tr:0,l:'26',n:'Bed and Breakfast',d:'Score 26 ten times. It happens to everyone.',h:'A very common, very annoying score.',s:[1],v:p=>((p.qs||{})[26]||0)>=10?1:0},
 {id:'nel',g:'sec',tr:1,l:'111',n:'Nelson',d:'Score exactly 111 in one turn.',h:'Three ones in a row.',s:[1],v:p=>(p.qs||{})[111]?1:0},
 {id:'nine',g:'sec',tr:4,l:'9',n:'Perfect Leg',d:'A nine-dart leg of 501. It can\'t be done faster.',h:'It can\'t be done any faster.',s:[1],v:p=>p.leg5===9?1:0},
 {id:'owl',g:'sec',tr:0,l:'ZZ',n:'Night Owl',d:'Finish a match between midnight and 4am.',h:'Some darts are better after midnight.',s:[1],v:p=>(p.mlog||[]).some(x=>new Date(x.t).getHours()<4)?1:0}];
// the goals before v1.13, only used to recount medals earned back then
const ACO={ton:[1,25,100,500,1500],t140:[1,10,50,200,500],t180:[1,5,25,100],avg:[40,50,60,75,90],out:[60,80,100,121,150],xton:[1,5,25,100],legs:[5,25,100,500,1500],take:[80,100,121,150,180],batt:[1,5,25,100],marks:[100,500,2500,10000,25000],mpr:[1.5,2,2.5,3,4],bulls:[1,5,25,100],m9:[1,3,10,25],puz:[1050,1150,1300,1450],drill:[5,25,100,300,750],tour:[3,6,9,11],bob:[50,150,300,600],treb:[10,20,30,40],dbls:[10,20,30,40],atd:[200,140,100,70],str:[3,7,14,30,100],games:[5,25,100,300,1000],wins:[1,10,50,200,500],boss:[1,3,5,7,10],arrows:[1000,5000,25000,100000],rx:[1000,1200,1500,1800],rc:[1000,1200,1500,1800],champ:[1,3,10]};
const acBy=id=>ACH.find(a=>a.id===id),acF=(a,v)=>a.f?a.f(v):nmv(v);
function acNow(a){const v=a.v(prof(ME_EMAIL))||0;return {v,i:a.s.filter(s=>a.lo?v>0&&v<=s:v>=s).length}}
// medals earned for one achievement (kept even if a rank drops later), and progress to the next
function acSt(a){const c=acNow(a),i=Math.max(c.i,((P.ach&&P.ach.g[a.id])||[]).length),nx=a.s[i];let fr=nx==null?1:!c.v?0:a.lo?nx/c.v:(c.v-(a.z||0))/(nx-(a.z||0));return {v:c.v,i,nx,fr:Math.max(0,Math.min(nx==null?1:.99,fr))}}
const acMed=(a,i)=>MED[a.tr??Math.min(i,4)];
// how many medals of each tier, and the club rank they add up to: ten of a tier and that's what you are
const CLUBN=10;
function acTiers(){const h=[0,0,0,0,0];ACH.forEach(a=>{const n=Math.min(acSt(a).i,a.s.length);for(let i=0;i<n;i++)h[a.tr??i]++});return h}
function clubIx(h){h=h||acTiers();for(let k=4;k>=0;k--)if(h[k]>=CLUBN)return k+1;return 0}
const CLUB=['Guest',...MED.map(m=>m[0])],clubOf=()=>CLUB[clubIx()];
// Quick Leg is for 501 only. Older profiles kept one best leg for every 01 game, so read it back from the saved matches.
function leg5Seed(p){if(p.leg5||!p.bestLeg)return;let b=0,other=0;(P.matches||[]).forEach(x=>{if(x.kind!=='x01'||!x.acts)return;const is=/^501(?! \(custom)/.test(x.title||'');if(!is){other=1;return}const me=(x.players||[])[x.side],L={};x.acts.forEach(a=>{L[a.who]=(L[a.who]||0)+(a.t==='o'?a.k||3:3);if(a.t==='o'){if(a.who===me)b=b?Math.min(b,L[me]):L[me];for(const k in L)delete L[k]}})});p.leg5=other?b||0:p.bestLeg;if(!p.leg5)delete p.leg5}
// v1.13: new goals. Everyone is recounted the same way; a date stays only where the goal didn't change
function acRecount(A){const g={};ACH.forEach(a=>{const h=(A.g||{})[a.id]||[],o=ACO[a.id];let v=a.v(prof(ME_EMAIL))||0,n;if(a.g==='sec'){g[a.id]=h.length&&(a.id==='owl'||v)?[h[0]]:v?[0]:[];return}
    if(o&&h.length){const w=o[Math.min(h.length,o.length)-1];v=!v?w:a.lo?Math.min(v,w):Math.max(v,w)}n=a.s.filter(s=>a.lo?v>0&&v<=s:v>=s).length;g[a.id]=a.s.slice(0,n).map(s=>{const i=o?o.indexOf(s):-1;return i>=0&&h[i]||0})});
  if(Object.values(A.g||{}).some(h=>h.length))A.nt=1;A.g=g;A.v=2;A.n=0;A.rk=clubIx()}
function acTot(){let e=0,t=0;ACH.forEach(a=>{e+=acSt(a).i;t+=a.s.length});return [e,t]}
// runs on every draw, but only works when something that matters has changed
let ACSIG='';
function acTick(){if(!P.me||P.me.guest)return;const p=prof(ME_EMAIL),sig=[ME_EMAIL,p.games,p.xDarts,p.cDarts,p.r01,p.rcr,p.bob27,P.atd,P.pzr,P.champs,P.tk&&P.tk.n,P.stk&&P.stk.best,P.cc&&P.cc.battle&&P.cc.battle.w,Object.keys(P.dlog||{}).map(k=>P.dlog[k].length)].join('|');if(sig===ACSIG)return;ACSIG=sig;
  const first=!P.ach;leg5Seed(p);const A=P.ach??={g:{},n:0,v:2},nw=[];if(A.v!==2){acRecount(A);saveP()}ACH.forEach(a=>{const n=acNow(a).i,h=A.g[a.id]||[];if(n<=h.length)return;for(let i=h.length;i<n;i++)h.push(first?0:Date.now());A.g[a.id]=h;nw.push([a,n-1])});if(!nw.length)return;const rk0=A.rk||0;A.rk=clubIx();
  if(first){A.n=0;saveP();return}A.n=(A.n||0)+nw.length;(S.achNew??=[]).push(...nw.map(x=>x[0].id));count('feature:medal');const m=S.match;if(m&&m.over&&S.view==='game')m.meds=(m.meds||[]).concat(nw.map(([a,i])=>[a.id,i]));saveP();if(A.rk>rk0){if(m&&m.over&&S.view==='game')S.rankup={name:ME,rank:CLUB[A.rk],club:1};else cel(CLUB[A.rk],"You're a "+CLUB[A.rk]+' of the club now');return}
  if(!CEL)cel(nw.length>1?String(nw.length):nw[0][0].l,nw.length>1?'New medals':`${acMed(...nw[0])[0]} · ${nw[0][0].n}`)}
// a deleted match takes its medals with it (ranks keep theirs, a delete never touches the best rank)
function acTrim(){if(!P.ach)return;ACH.forEach(a=>{const h=P.ach.g[a.id];if(!h||!a.v.length||a.id==='owl')return;const n=acNow(a).i;if(h.length>n)h.length=n});P.ach.rk=clubIx();ACSIG='';saveP()}
// ---- drawing
function acCoin(a,st,big){const M=st.i?acMed(a,st.i-1)[1]:'no',lg=a.l.length>4?' sm':'',hid=a.g==='sec'&&!st.i,C=2*Math.PI*46;return `<span class="acc ${M}${big?' big':''}${lg}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" class="tr"/>${st.nx!=null&&st.fr>0?`<circle cx="50" cy="50" r="46" class="pr" stroke-dasharray="${(C*st.fr).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/>`:''}</svg><i>${hid?'?':esc(a.l)}</i></span>`}
// five dots, one filled per tier reached
function acPips(a,st){const n=st.i?(a.tr!=null?a.tr+1:st.i):0;return `<span class="pips" aria-hidden="true">${MED.map((_,i)=>`<u${i<n?' class="on"':''}></u>`).join('')}</span>`}
function acSub(a,st){if(a.g==='sec')return st.i?'Found':'Hidden';if(st.nx==null)return 'Complete';if(!st.v)return a.lo||a.f||a.z?`Goal: ${acF(a,st.nx)}`:`0 / ${acF(a,st.nx)}`;return a.f||a.lo?`${acF(a,st.v)} → ${acF(a,st.nx)}`:`${acF(a,st.v)} / ${acF(a,st.nx)}`}
function acTile(a){const st=acSt(a),hid=a.g==='sec'&&!st.i,nw=(S.achNew||[]).includes(a.id);return `<button class="actl${st.i?'':' off'}" data-a="achd" data-v="${a.id}" aria-label="${hid?'Hidden achievement':esc(a.n)+', '+(st.i?acMed(a,st.i-1)[0]+' medal':'not earned yet')}">${acCoin(a,st)}${acPips(a,st)}<b>${hid?'???':esc(a.n)}</b><small>${esc(acSub(a,st))}</small>${nw?'<em>New</em>':''}</button>`}
function acNear(){const L=ACH.filter(a=>a.g!=='sec'&&!a.rk).map(a=>[a,acSt(a)]).filter(([,s])=>s.nx!=null&&s.fr>0).sort((x,y)=>y[1].fr-x[1].fr).slice(0,3);if(L.length<3)['games','ton','drill','str','marks'].forEach(k=>{if(L.length<3&&!L.some(x=>x[0].id===k)){const a=acBy(k),s=acSt(a);if(s.nx!=null)L.push([a,s])}});return L}
function acLeft(a,st){if(a.f||a.lo)return `Next: ${acF(a,st.nx)}`;const n=Math.ceil(st.nx-st.v);return a.u?`${nmv(n)} more ${n===1?a.u.replace(/es$/,a.u==='matches'?'':'es').replace(/s$/,''):a.u}`:`Next: ${acF(a,st.nx)}`}
function acRow([a,st]){const m=acMed(a,st.i);return `<button class="acr" data-a="achd" data-v="${a.id}">${acCoin(a,st)}<span class="ftx"><b>${esc(a.n)}</b><small>${esc(acLeft(a,st))} for ${m[0]}</small><i class="fbm"><i style="width:${Math.round(100*st.fr)}%"></i></i></span></button>`}
function vAch(){const [e,t]=acTot(),f=S.achf||'all',near=acNear(),A=(P.ach&&P.ach.g)||{};
  const rec=ACH.flatMap(a=>(A[a.id]||[]).map((d,i)=>[a,i,d])).filter(x=>x[2]).sort((x,y)=>y[2]-x[2]||y[1]-x[1]).filter((x,k,L)=>L.findIndex(z=>z[0]===x[0])===k).slice(0,4),has=acTiers();
  const groups=ACG.map(([g,n,sub])=>{const L=ACH.filter(a=>a.g===g),sh=L.filter(a=>{const s=acSt(a);return f==='all'||f==='got'?f==='all'||s.i>0:s.nx!=null}),E=L.reduce((q,a)=>q+acSt(a).i,0),T=L.reduce((q,a)=>q+a.s.length,0);return sh.length?`<section class="acg"><div class="ggh"><h2>${n}</h2><span>${sub}</span><em>${E}/${T}</em></div><div class="acgr">${sh.map(acTile).join('')}</div></section>`:''}).join('');
  return `<div class="hub achv"><h1 class="h">Stats</h1>${stabSeg('ach')}
  ${P.ach&&P.ach.nt?`<section class="scard achnt"><b>New tiers, fresh count</b><p>Every achievement now runs from Member to Legend. We recounted everyone the same way, so some of your medals moved up and some moved down.</p><button class="btn sm" data-a="achnt">Got it</button></section>`:''}
  ${clubBox(has,`${e} of ${t} medals`)}
  ${near.length?`<section class="scard"><div class="pch"><h2>${near[0][1].fr?'Almost there':'Start here'}</h2></div>${near.map(acRow).join('')}</section>`:''}
  ${rec.length?`<section class="scard"><div class="pch"><h2>Latest</h2></div><div class="achl">${rec.map(([a,i,d])=>`<button data-a="achd" data-v="${a.id}">${acCoin(a,{i:i+1,nx:null,fr:1})}<b>${esc(a.n)}</b><small>${new Date(d).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</small></button>`).join('')}</div></section>`:''}
  ${seg('achf',f,[['all','All'],['todo','To do'],['got','Earned']],'segf')}
  ${groups||'<p class="sub" style="text-align:center">No medals yet. Your first match will fix that.</p>'}
  </div>${S.achd?achSheet():''}`}
function stabSeg(v){const n=P.ach&&P.ach.n;return seg('stab',v,[['m','Matches'],['drills','Drills'],['ach','Achievements']],'segf stb'+(n&&v!=='ach'?' dot':''))}
const ACGO={501:['Play 501',()=>H.pgame('501')],cricket:['Play Cricket',()=>H.pgame('cricket')],play:['Pick a game',()=>{}],train:['Go to Train',()=>H.tab('train')],battles:['Go to Battles',()=>H.tab('battles')],home:["See Today's task",()=>H.tab('home')]};
function achSheet(){const a=acBy(S.achd);if(!a)return '';const st=acSt(a),hid=a.g==='sec'&&!st.i,D=(P.ach&&P.ach.g[a.id])||[],go=a.go&&st.nx!=null?(ACGO[a.go]||['Open the drill'])[0]:'';
  return `<div class="scrim" data-a="achx"></div><div class="sheet achs" id="sheet" role="dialog" aria-modal="true" aria-labelledby="ac-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="ac-t">${hid?'Hidden':esc(a.n)}</h2><button class="k q done" data-a="achx">Close</button></div>
  <div class="achb">${acCoin(a,st,1)}<p>${hid?`Hint: ${esc(a.h)}`:esc(a.d)}</p>${!hid&&a.g!=='sec'?`<p class="achy">You: <b>${st.v?acF(a,st.v):a.rk?'Placement':'–'}</b></p>`:''}</div>
  ${a.g==='sec'?(st.i?`<p class="sub" style="text-align:center"><b>${acMed(a,0)[0]} medal</b> · ${D[0]?'found '+new Date(D[0]).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'}):'you had already done this'}</p>`:''):`<ol class="achst">${a.s.map((s,i)=>{const m=acMed(a,i),ok=i<st.i,nx=i===st.i;return `<li class="${ok?'ok':nx?'nx':''}"><i class="acd${ok?' on':''}">${ok?'✓':''}</i><span><b>${m[0]}</b><small>${acF(a,s)}${a.lo?' or fewer':a.u&&!a.f?' '+(s===1?a.u.replace(/es$/,a.u==='matches'?'':'es').replace(/s$/,''):a.u):''}</small></span><em>${ok?(D[i]?new Date(D[i]).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):'Earned'):nx?(st.v&&!a.rk?Math.floor(100*st.fr)+'%':'Next'):''}</em></li>`}).join('')}</ol>`}
  ${go?`<button class="btn" data-a="achgo">${go}</button>`:''}${st.i?`<button class="btn alt" data-a="achshare" style="margin-top:8px">Share this medal</button><button class="k q achsh" data-a="bdpick" data-v="${a.id}">${myMeds().some(x=>x[0]===a.id)?'On your card ✓':'Show it on my card'}</button>`:''}</div>`}
// You page
// club rank, how far to the next one, and how many of each tier
function clubBox(h,sub){const k=clubIx(h),nx=MED[k];return `<section class="card achh"><button class="clb" data-a="rankhelp" data-v="r" aria-label="Club rank: ${CLUB[k]}. How it works"><span>Club rank <em aria-hidden="true">ⓘ</em></span><b>${CLUB[k]}</b><small>${sub}</small></button>${nx?`<i class="fbm"><i style="width:${10*Math.min(10,h[k])}%"></i></i><p class="clt">${h[k]} of ${CLUBN} ${nx[0]} medals to make ${nx[0]}</p>`:''}<div class="achm">${MED.map(([n],i)=>`<span>${h[i]}<small>${n}</small></span>`).join('')}</div></section>`}
function clubSheet(){const h=acTiers(),k=clubIx(h);return `<div class="scrim" data-a="rkhx"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="rk-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="rk-t">How club rank works</h2><button class="k q done" data-a="rkhx">Close</button></div>
  <p class="cnote">Earn ${CLUBN} medals of a tier and that's your rank. You keep it for good.</p>
  <ol class="ladder">${MED.map(([n],i)=>`<li class="${k===i+1?'here':''}"><b>${n}</b><span>${['Your first nights at the board','A steady league player','Better than most','One of the best around','Pro level'][i]}</span><em>${h[i]>=CLUBN?(k===i+1?'You':'✓'):h[i]+' of '+CLUBN}</em></li>`).reverse().join('')}</ol>
  <p class="note">Your 01 and Cricket ratings are separate. They go up and down with every rated match.</p></div>`}
// the three medals on your card: the ones you picked, or your best
const BDOLD={t180:'t180',ton:'xton',ht:'bulls',m9:'m9',champ:'champ'};
function myMeds(){const got=ACH.map(a=>[a.id,Math.min(acSt(a).i,a.s.length)-1]).filter(x=>x[1]>=0),T=x=>acBy(x[0]).tr??x[1],pk=(P.show||(P.badges||[]).map(k=>BDOLD[k])).map(k=>got.find(x=>x[0]===k)).filter(Boolean);
  return (pk.length?pk:got.sort((x,y)=>T(y)-T(x)||ACH.indexOf(acBy(x[0]))-ACH.indexOf(acBy(y[0])))).slice(0,3)}
// one medal as the card draws it. Friends on an older version only send counts, so work the tier out from those.
function medCoin([id,i],v){const a=acBy(id);if(!a)return null;const m=acMed(a,i);return {k:id,lab:a.l,name:a.n,cap:m[0],mt:m[1],det:a.g==='sec'?m[0]+' medal':`${m[0]} · ${acF(a,v||a.s[i])}${a.lo?' or fewer':a.u&&!a.f?' '+a.u:''}`}}
function fpMeds(st,ct){if(st.md)return st.md.slice(0,3).map(x=>medCoin([x[0],Math.max(0,Math.min(4,x[1]|0))])).filter(Boolean);
  return ['t180','xton','bulls','m9','champ'].map(id=>{const a=acBy(id),v=id==='champ'?ct.champs||0:a.v(ct)||0,n=a.s.filter(s=>v>=s).length;return n?medCoin([id,n-1],v):null}).filter(Boolean)}
function medSheet(){const cur=myMeds().map(x=>x[0]),L=ACH.map(a=>[a,acSt(a)]).filter(x=>x[1].i),T=([a,s])=>a.tr??s.i-1;L.sort((x,y)=>T(y)-T(x));
  return `<div class="scrim" data-a="bdclose"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="bd-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="bd-t">Show off 3 medals</h2><button class="k q done" data-a="bdclose">Done</button></div>
  <p class="sub">They sit on your card, where your friends see them.</p>${L.length?`<div class="bdl">${L.map(([a,st])=>{const on=cur.includes(a.id),m=acMed(a,st.i-1);return `<button class="bdrow${on?' on':''}" data-a="bdpick" data-v="${a.id}" aria-pressed="${on}"><i class="${m[1]}${a.l.length>4?' sm':''}">${esc(a.l)}</i><span><b>${esc(a.n)}</b><small>${m[0]}</small></span></button>`}).join('')}</div>`:'<p class="cnote">No medals yet. Your first match will fix that.</p>'}</div>`}
function achCard(){const [e,t]=acTot(),n=acNear()[0];return `<section class="scard achp"><div class="pch"><h2>Achievements</h2><button class="btn sm alt" data-a="achopen">See all</button></div><div class="achn"><b>${e}</b><span>of ${t} medals · ${clubOf()}</span></div><i class="fbm"><i style="width:${(100*e/t).toFixed(1)}%"></i></i>${n?`<p class="lbl">${n[1].fr?'Closest':'First up'}</p>${acRow(n)}`:''}</section>`}
// end of a match
function achEnd(m){return (m.meds||[]).length?`<section class="achm2"><p class="lbl">New medal${m.meds.length>1?'s':''}</p><div class="achl">${m.meds.slice(0,4).map(([id,i])=>{const a=acBy(id);return `<button data-a="achopen" data-v="${id}">${acCoin(a,{i:i+1,nx:null,fr:1})}<b>${esc(a.n)}</b><small>${acMed(a,i)[0]}</small></button>`}).join('')}</div>${m.meds.length>4?`<p class="note">and ${m.meds.length-4} more in Stats</p>`:''}</section>`:''}
// picture colors: [face, line and letters], Legend is solid brass
const ACC=k=>k==='mt4'?['#e6c983','#14100a']:['#0d2118','#e6c983'];
function drawMedal(a,i){const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#14543a');bg.addColorStop(1,'#04110b');g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='#d8b45a';g.lineWidth=6;g.strokeRect(36,36,W-72,H-72);
  const se="'Cormorant Garamond',Georgia,serif",co="'Barlow Condensed',system-ui,sans-serif",sa="'Barlow',system-ui,sans-serif",T=(t,x,y,f,c)=>{g.font=f;g.fillStyle=c;g.textAlign='center';g.fillText(t,x,y)},m=acMed(a,i),c=ACC(m[1]);T('Ton+ Society',W/2,150,`700 64px ${se}`,'#d8b45a');
  g.beginPath();g.arc(W/2,490,230,0,7);g.fillStyle=c[0];g.fill();g.lineWidth=8;g.strokeStyle='#e6c983';g.stroke();g.beginPath();g.arc(W/2,490,204,0,7);g.lineWidth=3;g.strokeStyle=c[1];g.globalAlpha=.4;g.stroke();g.globalAlpha=1;
  let z=170;do{g.font=`700 ${z}px ${co}`;z-=6}while(g.measureText(a.l).width>300);T(a.l,W/2,490+z*.36,g.font,c[1]);T(m[0].toUpperCase(),W/2,820,`700 40px ${sa}`,'#d8b45a');let q=104;do{g.font=`700 ${q}px ${se}`;q-=4}while(g.measureText(a.n).width>W-160);T(a.n,W/2,930,g.font,'#fff6df');
  T(a.g==='sec'?a.d.split('. ')[0].replace(/\.$/,''):`${acF(a,a.s[i])}${a.lo?' or fewer':a.u&&!a.f?' '+a.u:''}`,W/2,1005,`500 40px ${sa}`,'#cfdccf');T(ME,W/2,1085,`600 44px ${sa}`,'#fff');g.fillStyle='#d8b45a';g.fillRect(140,1150,W-280,104);T('Join free · '+location.host,W/2,1217,`700 40px ${sa}`,'#1a1206');return cv}
Object.assign(H,{
  achnt(){delete P.ach.nt;saveP();render()},
  achf(v){S.achf=v;render()},achd(v){S.achd=v;render()},achx(){S.achd=null;render()},
  achopen(v){S.fp=null;S.stab='ach';S.achd=v||null;H.view('stats');if(P.ach&&P.ach.n){P.ach.n=0;saveP();render()}},
  achgo(){const a=acBy(S.achd);S.achd=null;if(!a)return;count('feature:medal-go');if(DR[a.go]){H.tab('train');H.dopen(a.go);return}H.tab('play');(ACGO[a.go]||ACGO.play)[1]()},
  async achshare(){const a=acBy(S.achd);if(!a)return;const cv=drawMedal(a,acSt(a).i-1);count('feature:medal-share');try{const b=await new Promise(z=>cv.toBlob(z,'image/png')),f=new File([b],'tonplus-medal.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e&&e.name==='AbortError')return}
    try{S.achd=null;S.pcUrl=cv.toDataURL('image/png');S.pcT='Your medal';render()}catch(e){}}
});
