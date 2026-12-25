/* ---------- King of the Hill: 3 players, a 2-v-1 01 game ----------
   One King against two Challengers who share a score. The King starts 100 higher (the
   Challengers throw every turn between them). Order: King, A, King, B, King, A ...
   King wins the leg: King scores a point and keeps the hill. Challengers win: they shoot for the
   bull and the closest becomes King; the old King joins the Challengers. First to N points.
   It runs on the normal team-01 engine: side 0 = King, side 1 = the two Challengers. */
const isKoth=m=>!!(m&&m.koth);
function kothInit(m,s){
  const K=m.koth={pp:m.players.map((n,i)=>({n,bot:m.bots[i][0],email:m.emails[i][0]})),pts:[0,0,0],king:null,need:+s.kpts||2,from:[0,1,2]};
  K.ms=m.ms.map(x=>x[0]);m.rated=false;m.need=K.need;m.startV=+s.kst||501;m.custom=false;
  kothSides(m,0);m.pending='koth';
}
function kothSides(m,k){const K=m.koth,ch=[0,1,2].filter(i=>i!==k),P3=K.pp;
  m.players=[P3[k].n,P3[ch[0]].n+' & '+P3[ch[1]].n];m.members=[[P3[k].n],ch.map(i=>P3[i].n)];
  m.bots=[[P3[k].bot],ch.map(i=>P3[i].bot)];m.emails=[[P3[k].email],ch.map(i=>P3[i].email)];
  m.ms=[[K.ms[k]],ch.map(i=>K.ms[i])];m.st=[newStat(),newStat()];m.mi=[0,0];m.won=[0,0];m.setsWon=[0,0];m.legSet=[0,0];m.lastT=[null,null];
}
// Undo and a reload work on a copy of the match, so hand everyone their own numbers back before the sides change
function kothKeep(m){const K=m.koth,k=K.king??0;K.ms[k]=m.ms[0][0];[0,1,2].filter(i=>i!==k).forEach((p,j)=>{K.ms[p]=m.ms[1][j]})}
function kothCrown(m,k){const K=m.koth;kothKeep(m);K.king=k;kothSides(m,k);m.pending=null;m.starter=0;startLeg(m);m.turn=0}
// The finished game as three people on their own, for the result page, history and the shared picture: points instead of legs,
// and everyone's own darts whichever side they were on. A leg belongs to whoever hit the double.
function kothFlat(m){if(!m.koth)return m;kothKeep(m);const K=m.koth,ix=n=>K.pp.findIndex(x=>x.n===n);
  return {...m,koth:null,kh:K,players:K.pp.map(x=>x.n),members:K.pp.map(x=>[x.n]),bots:K.pp.map(x=>[x.bot||null]),emails:K.pp.map(x=>[x.email||'']),ms:K.ms.map(x=>[x]),st:K.ms.slice(),mi:[0,0,0],won:K.pts.slice(),winner:m.winner==null?null:K.king,setsWon:[0,0,0],legSet:[0,0,0],
    acts:m.acts.filter(a=>a.t!=='kk').map(a=>({...a,p:ix(a.who)}))}}
// legs a King held: whose they were, and the darts they took
function kothHeld(m){const L=[];let k=null,d=0;m.acts.forEach(a=>{if(a.t==='kk'){k=a.p;d=0;return}if(a.p===0)d+=a.t==='o'?a.k||3:3;if(a.t==='o'){if(a.p===0)L.push([k,d]);d=0}});return L}
function kothLeg(m,p){const K=m.koth,kn=K.pp[K.king].n;
  if(p===0){K.pts[K.king]++;
    if(K.pts[K.king]>=K.need){m.won=[K.pts[K.king],0];finish(m,0,kothNote(m));return}
    m.legNo++;m.starter=0;startLeg(m);m.turn=0;m.msg=`${kn} holds the hill · ${K.pts[K.king]} of ${K.need}`;return}
  K.from=[0,1,2].filter(i=>i!==K.king);m.legNo++;m.pending='koth';m.msg=`The Challengers knock ${kn} off the hill`;
}
const kothNote=m=>'Points: '+m.koth.pp.map((x,i)=>`${x.n} ${m.koth.pts[i]}`).join(' · ');
function kothLine(m){const K=m.koth;if(!K||K.king==null)return '';
  return `<p class="kline"><span class="kk">♛ King: <b>${esc(K.pp[K.king].n)}</b></span><span class="kp">${K.pp.map((x,i)=>`<i${i===K.king?' class="on"':''}>${esc(x.n.split(' ')[0])} <b>${K.pts[i]}</b></i>`).join('')}<small>first to ${K.need}</small></span></p>`}
function kothStand(m){const K=m.koth;
  return `<div class="kstand">${K.pp.map((x,i)=>`<div class="ks${i===K.king?' king':''}"><b>${esc(x.n)}</b><span>${K.pts[i]} <small>of ${K.need}</small></span>${i===K.king?'<em>♛ Last King</em>':''}</div>`).join('')}</div>`}
function kothPanel(m){const K=m.koth,first=K.king==null,c=K.from;
  return `<div class="pad coinpad kpick"><h2>${first?"Who's the first King?":'Who takes the hill?'}</h2>
  <p class="sub">${first?'Everyone':'The Challengers'} shoot for the bull. Closest becomes King and starts on <b>${m.startV+100}</b>; the other two team up on <b>${m.startV}</b>.</p>
  <div class="grid ${c.length===3?'kgrid n3':'two'}">${c.map(i=>`<button class="k go" data-a="kking" data-v="${i}">${esc(K.pp[i].n)}${K.pp[i].bot?'<small>Bot</small>':''}</button>`).join('')}</div>
  <button class="k q" data-a="kking" data-v="r">Pick at random</button>${first?chgLink(m):''}</div>`}
Object.assign(H,{
  kking(v){const m=S.match;if(!isKoth(m)||m.pending!=='koth')return;const c=m.koth.from,k=v==='r'?c[Math.floor(Math.random()*c.length)]:+v;if(!c.includes(k))return;
    push();m.acts.push({t:'kk',p:k});kothCrown(m,k);m.msg=`${m.koth.pp[k].n} is King of the Hill`;S.entry='';S.pdD=[];render();maybeBot&&maybeBot()}
});
