function newMatch(s,sample){
  const em=x=>(x||'').trim().toLowerCase();
  const sides=s.mode==='teams'?s.teams.map(t=>({name:t.name,members:t.members.slice(),bots:(t.bots||t.members.map(()=>null)).slice(),emails:t.members.map((_,j)=>(t.bots||[])[j]?'':em((t.emails||[])[j]))})):s.players.map((n,i)=>({name:n,members:[n],bots:[(s.pbot||[])[i]??null],emails:[(s.pbot||[])[i]?'':em((s.pemail||[])[i])]}));
  const g=GAMES[s.game];
  const fm=isMatchKind(g.kind)?(s.fmt||'bo'):'bo';
  const m={rated:s.rated!==false,game:s.game,kind:g.kind,fmt:fm,legsN:s.legs,setsN:s.sets||2,need:!isMatchKind(g.kind)?1:fm==='ft'?s.legs:(s.legs+1)/2,setNeed:s.sets||2,din:!!s.din,wb2:!!s.wb2,startV:g.kind==='x01'?(s.cstart>1?s.cstart:g.start):0,custom:g.kind==='x01'&&s.cstart>1&&s.cstart!==g.start,hc:(s.hc&&s.hcv&&isMatchKind(g.kind)&&s.mode!=='teams')?s.hcv.slice():null,
    sample:!!sample,over:false,winner:null,note:'',msg:'',legNo:1,starter:s.starter??0,acts:[],bt:null};
  m.players=sides.map(x=>x.name);m.members=sides.map(x=>x.members);m.emails=sides.map(x=>x.emails.map(e=>validEmail(e)?e:''));m.bots=sides.map(x=>x.bots);m.mi=sides.map(()=>0);
  m.won=sides.map(()=>0);m.setsWon=sides.map(()=>0);m.legSet=sides.map(()=>0);m.setNo=1;m.lastT=sides.map(()=>null);
  m.st=sides.map(newStat);m.ms=sides.map(x=>x.members.map(newStat));
  m.series=s.sr?clone(s.sr):null;
  m.pending=s.starter==null&&sides.length===2?'coin':null;
  if(m.series&&m.series.first==null&&!m.pending)m.series.first=m.starter;
  m.cfg=clone({...s,sr:s.sr||null});
  startLeg(m);if(s.game==='koth'&&m.players.length===3)kothInit(m,s);return m;
}
function startLeg(m){
  const n=m.players.length;m.turn=m.starter;m.td=[];m.bt=null;
  if(m.kind==='x01'){m.rem=m.players.map((_,i)=>m.koth?m.startV+(i===0?100:0):Math.max(2,(m.startV||GAMES[m.game].start)-((m.hc&&m.hc[i])||0)));m.opened=m.players.map(()=>!m.din);m.hist=m.players.map(()=>[])}
  if(m.kind==='cricket'){m.mk=m.players.map(()=>CR.map(()=>0));m.cp=m.players.map((_,i)=>(m.hc&&m.hc[i])||0)}
  if(m.kind==='killer'){m.num=shuffle([...Array(20)].map((_,i)=>i+1)).slice(0,n);m.lives=m.players.map(()=>3);m.kil=m.players.map(()=>false)}
  if(m.kind==='bobs'){m.round=1;m.bs=m.players.map(()=>27)}
}
const both=(m,p)=>[m.st[p],m.ms[p][m.mi[p]]];
const thrower=m=>m.members[m.turn][m.mi[m.turn]];
const team=(m,i)=>m.members[i].length>1;
const rot=(m,p)=>{m.mi[p]=(m.mi[p]+1)%m.members[p].length};
const lvlOf=(m,i,j)=>m.bots?m.bots[i][j]:null;
const botTurn=m=>!!(m&&!m.over&&!m.pending&&!m.legcard&&lvlOf(m,m.turn,m.mi[m.turn]));
const out=(m,t)=>(m.kind==='killer'&&m.lives[t]<=0)||(m.kind==='bobs'&&m.bs[t]<=0);
const shanghai=td=>td.length===3&&td.map(x=>x.m).sort().join('')==='123'&&new Set(td.map(x=>String(x.l).replace(/^\D+/,''))).size===1&&/\d/.test(td[0].l);
function crCel(m){if(m.kind!=='cricket')return;const k=m.tmk||0,L=m.td.map(x=>x.l);m.tmk=0;const fe=f=>{if(!m.drill)for(const st of both(m,m.turn))st[f]=(st[f]||0)+1};if(k>=9)fe('c9');if(shanghai(m.td))fe('cSh');
  if(L.length===3&&L.every(l=>l==='SB'||l==='DB')){fe('cHt');cel('3B','Three bulls')}
  else if(k>=5)cel(k+' marks',k>=9?'Nine-mark round':'Big round');
  else if(k)call(k+(k===1?' mark':' marks'),'score')}
function nextTurn(m){if(m.walk!=null&&!QUIET){if(m.walk>=2||!(P.pdMode??isNew())){m.walk=null;m.coachMsg=null;P.seenWalk=1;saveP()}else m.coachMsg=m.turn===0?null:WALK()[m.walk]}else if(m.coachMsg&&m.turn!==0)m.coachMsg=null;
  const n=m.players.length;crCel(m);
  if(m.td.length)m.lastT[m.turn]=m.td.map(x=>x.l).join(' ');
  if(m.drill&&drillTurn(m))return;
  if(m.kind!=='x01')(m.tlog??=[]).push({p:m.turn,leg:m.legNo,l:String(m.lastT[m.turn]??'')});
  rot(m,m.turn);
  m.td=[];m.bt=null;let t=m.turn,guard=0;
  do{
    t=(t+1)%n;
    if(m.kind==='bobs'&&t===m.starter){m.round++;if(m.round>21){endBobs(m);return}}
  }while(out(m,t)&&++guard<n*22);
  m.turn=t;
}
function legCard(m){const lc=m.legcard,n=m.players.length,def=m.starter,score=n===2?`${m.won[0]}–${m.won[1]}`:m.players.map((x,i)=>esc(x)+' '+m.won[i]).join(' · ');
  return `<div class="scrim"></div><div class="sheet legc" id="sheet" role="dialog" aria-label="${esc(m.players[lc.p])} wins leg ${lc.leg}" aria-modal="true" tabindex="-1"><div class="grab"></div>
  <h2>${esc(m.players[lc.p])} wins leg ${lc.leg}</h2><p class="sub">${m.fmt==='sets'?`Set ${m.setNo} · `:''}Legs ${score}</p>${m.kind==='x01'?(()=>{const r=legRows(m)[lc.leg-1];if(!r)return '';return `<div class="legsum">${m.players.map((nm,i)=>{const x=r.per[i];return x.d?`<div${i===lc.p?' class="w"':''}><b>${esc(nm)}</b><span>${x.d} darts · ${x.avg.toFixed(1)} avg${i===lc.p&&r.out?` · ${r.out} out`:''}</span></div>`:''}).join('')}</div>`})():''}
  <p class="lbl">Who throws first in leg ${m.legNo}?</p>
  <div class="legpick">${m.players.map((x,i)=>`<button class="btn${i===def?'':' alt'}" data-a="legok" data-v="${i}">${esc(x)}${i===def?'<small>next in turn</small>':''}</button>`).join('')}</div>
  ${n===2?'<button class="btn alt" data-a="legcoin" style="margin-top:8px">Flip a coin</button>':''}</div>`}
function legWon(m,p){if(m.koth){kothLeg(m,p);return}
  m.won[p]++;(m.wl??=[]).push(p);
  if(m.kind!=='x01'&&m.td.length)(m.tlog??=[]).push({p,leg:m.legNo,l:m.td.map(x=>x.l).join(' ')});
  if(m.fmt==='sets'){
    m.legSet[p]++;
    const sl=m.legSet[p]-Math.max(...m.legSet.filter((_,i)=>i!==p)),dec=m.wb2&&m.setsWon.every(x=>x===m.setNeed-1);
    if(m.legSet[p]>=m.need&&(!dec||sl>=2||m.legSet[p]>=m.need+2)){m.setsWon[p]++;if(m.setsWon[p]>=m.setNeed){finish(m,p,'',1);return}m.msg=`${m.players[p]} wins set ${m.setNo}`;m.setNo++;m.legSet=m.players.map(()=>0)}
    else m.msg=`${m.players[p]} wins leg ${m.legNo}`;
  }else{
    const wl=m.won[p]-Math.max(...m.won.filter((_,i)=>i!==p));
    if(m.won[p]>=m.need&&(!m.wb2||m.need<2||wl>=2||m.won[p]>=m.need+2)){finish(m,p,'',1);return}
    m.msg=`${m.players[p]} wins leg ${m.legNo}`;
  }
  rot(m,p);m.legNo++;m.starter=(m.starter+1)%m.players.length;startLeg(m);
  if(!QUIET&&!m.bots.every(b=>b.every(Boolean))&&!P.autoAlt&&!m.alt){m.legcard={p,leg:m.legNo-1};if(/ wins leg /.test(m.msg))m.msg=''} // the card says it
}
function botRating(m,l){return m.kind==='cricket'?Math.round(600+375*mprOf(l)):600+15*avgOf(l)}
function farm(m,i,o){const me=m.emails[i][0],op=m.emails[o][0],since=Date.now()-864e5;const n=((prof(me).mlog)||[]).filter(x=>x.t>since&&x.opp&&x.opp.includes(op)).length;return n>=5?0.5:1}
function rateMatch(m,loser){
  if(fbHas(m)||m.rated===false||m.custom||m.hc||m.sample||!(m.kind==='x01'||m.kind==='cricket')||m.players.length!==2||!m.members.every(x=>x.length===1))return;
  const key=m.kind==='cricket'?'rcr':'r01',nk=key+'n',res={};
  if([0,1].some(i=>!lvlOf(m,i,0)&&!m.emails[i][0]))return;
  const rOf=i=>lvlOf(m,i,0)?botRating(m,lvlOf(m,i,0)):(prof(m.emails[i][0])[key]??1000);
  const tot=m.won[0]+m.won[1];
  [0,1].forEach(i=>{
    if(lvlOf(m,i,0))return;
    const pr=prof(m.emails[i][0]),o=1-i,before=pr[key]??null,n=pr[nk]||0;
    const sc=loser!=null?(loser===i?0:1):tot?m.won[i]/tot:0.5;
    if(before==null){
      const pl=pr[key+'pl']??={a:0,b:0,g:0},st=m.ms[i][0];
      if(loser==null){if(m.kind==='cricket'){pl.a+=st.marks;pl.b+=st.cd}else{pl.a+=st.pts;pl.b+=st.darts}}
      pl.g++;pr[nk]=n+1;
      if(pl.g<5){res[i]={placing:pl.g};return}
      const v=pl.b?(m.kind==='cricket'?pl.a/pl.b*3:pl.a/pl.b*3):0,perf=m.kind==='cricket'?600+375*v:600+15*v;
      const after=Math.round(Math.max(700,Math.min(2400,perf)));pr[key]=after;res[i]={before:null,after,placed:true};return;
    }
    const b=before,E=1/(1+10**((rOf(o)-b)/400)),K=(n<10?64:32)*(lvlOf(m,o,0)?0.25:1)*(lvlOf(m,o,0)?1:farm(m,i,o)),after=Math.round(b+K*(sc-E));
    pr[key]=after;pr[nk]=n+1;res[i]={before,after,placed:false};
  });
  m.rchg=res;saveP();
  const up=Object.entries(res).find(([i,r])=>r.placed);
  if(up&&!QUIET)S.rankup={name:m.players[up[0]],rank:up[1].after.toLocaleString(),fmt:m.kind==='cricket'?'Cricket':'01'};
}
/* ---------- Your bot: matched to how you play ----------
   Every game counts, against people and bots, and longer games count more. Recent form leads: the last 12 games carry about half
   the weight. A starting guess (the average you entered, or your experience level) fades out as games come in.
   On top, a small nudge from bot results (P.botN, at most one level) settles it at winning about half. */
function lvPrior(k){const s=P.me||{},b=P.myBot&&P.myBot[k];if(b!=null)return k==='c'?lvTab(LVM,b):lvTab(LVT,b);if(k==='c'&&s.selfMpr)return s.selfMpr;if(s.selfAvg)return k==='c'?lvTab(LVM,lvInv(LVT,s.selfAvg)):s.selfAvg;const l=startBot[LVL()]||4;return k==='c'?lvTab(LVM,l):lvTab(LVT,l)}
function lvGames(k){return (prof(ME_EMAIL).mlog||[]).filter(x=>k==='c'?x.k==='cricket'&&x.cd:x.k==='x01'&&x.darts&&!x.di)}
function lvForm(k,L){L=L||lvGames(k);const at=(P.me&&P.me.selfAt)||0,n=L.filter(x=>x.t>at).length;let N=(at?240:120)*Math.pow(.5,n/12),S=lvPrior(k)*N;
  for(let i=L.length-1,j=0;i>=0&&j<120;i--,j++){const x=L[i],d=k==='c'?x.cd:x.darts,w=Math.min(d,150)*Math.pow(.5,j/12);S+=(k==='c'?x.marks:x.pts)/d*3*w;N+=w}return S/N}
function myBotLv(k,L){return lvFix(Math.max(0,Math.min(10,lvInv(k==='c'?LVM:LVT,lvForm(k,L))+((P.botN&&P.botN[k])||0))))}
function myBotAdjust(m,p){if(QUIET||m.sample||m.drill||m.players.length!==2||team(m,0)||team(m,1)||!(m.kind==='x01'||m.kind==='cricket'))return;
  const bi=m.bots[0][0]?0:m.bots[1][0]?1:-1;if(bi<0||m.bots[1-bi][0])return;const hi=1-bi;if(((m.emails&&m.emails[hi][0])||'')!==ME_EMAIL)return;
  const k=m.kind==='cricket'?'c':'x',from=myBotLv(k,lvGames(k).slice(0,-1)),gap=lvN(m.bots[bi][0])-lvN(from),exp=1/(1+Math.exp(.75*gap)); // one level is about a 68% game
  const o=(P.botN??={});o[k]=Math.max(-1,Math.min(1,(o[k]||0)+.1*((p===hi?1:0)-exp)));m.botAdj={from,to:myBotLv(k),k}}

/* ---------- Bot styles and pressure ----------
   Each bot gets a style for the match. Styles move accuracy around without making the bot stronger or weaker overall
   (tested over 9,000 matches each: every style wins 47-53% against an all-rounder of the same level).
   Pressure: when you're close to winning, their darts spread a little more. Top bots hold their nerve better. */
const BSTY={x01:{score:{n:'Heavy scorer',a:.94,d:1.14},all:{n:'All-rounder',a:1,d:1},fin:{n:'Strong finisher',a:1.06,d:.86}},cricket:{top:{n:'Strong on 20s',a:.93,d:1.055},all:{n:'All-rounder',a:1,d:1},low:{n:'Strong closer',a:1.06,d:.95}}};
function styOf(m,i,j){const f=fbOf(m,i,j);if(f)return {n:'Plays like '+f.n,a:1,d:1};const T=BSTY[m.kind];if(!T||!m.cfg)return null;const ks=Object.keys(T),c=(m.cfg.sty??={}),id=i+':'+j;if(!T[c[id]])c[id]=ks[Math.floor(Math.random()*ks.length)];return T[c[id]]}
function botPress(m,p,lv){const o=m.players.map((_,i)=>i).filter(i=>i!==p);let hot=false;if(m.kind==='x01')hot=o.some(i=>m.rem[i]<=60&&m.rem[i]>0);else if(m.kind==='cricket')hot=o.some(i=>CR.filter((_,t)=>m.mk[i][t]<3).length<=1&&m.cp[i]>=m.cp[p]);return hot?1.12-.006*lvN(lv):1}
// won from two or more legs behind (two sides only)
function cameBack(m,p){let d=0,lo=0;(m.players.length===2&&m.wl||[]).forEach(w=>{d+=w===p?1:-1;lo=Math.min(lo,d)});return lo<=-2}
// what match history shows: the same on the phone that scored it and on everyone else's
function histOf(m){m=kothFlat(m);const p=m.winner,nm=i=>m.members[i][0]+(lvlOf(m,i,0)?` (bot L${LV(lvlOf(m,i,0))})`:'');
  return {title:mTitle(m)+(m.series?` · Chicago game ${m.series.n+1}`:''),kind:m.kind,fmt:fmtMeta(m,true),players:m.players.map((n,i)=>team(m,i)?n:nm(i)),win:p==null?(m.note||'No winner'):m.players[p],won:m.won.slice(),setsWon:m.fmt==='sets'?m.setsWon.slice():null,
    stats:m.players.map((n,i)=>summ(m,i,m.st[i])),acts:m.kind==='x01'?m.acts.map(a=>({t:a.t,p:a.p,v:a.v,k:a.k,who:a.who,res:a.res,after:a.after})):null,tlog:m.kind!=='x01'?(m.tlog||[]).map(x=>({who:m.players[x.p],leg:x.leg,l:x.l})):null}}
function finish(m,p,note,logged){
  if(m.kind!=='x01'&&m.td.length&&!logged)(m.tlog??=[]).push({p:m.turn,leg:m.legNo,l:m.td.map(x=>x.l).join(' ')});
  m.over=true;m.winner=p;m.note=note||'';m.td=[];m.bt=null;m.newPB=[];if(m.comp&&m.kind==='bobs')compDone(m.comp,m.bs[0]);
  if(m.drill){if(m.drill.k==='sit'){dlog('sit',p===0?1:0,p===0?'Won':'Lost');const b=sitLevel();let to=b===11?(p===0?1:11):Math.round((b+(p===0?0.2:-0.2))*10)/10;if(to!==11){if(to<1)to=11;to=Math.min(10,to)}(P.myBot??={}).s=to;m.botAdj={from:b,to,k:'s'}}return}
  if(m.game==='301'&&m.bots.some(b=>b.some(Boolean)))pathDone('bot301');
  if(m.series){m.series.log[m.series.n]={g:m.game,w:p};if(p!=null)m.series.wins[p]++}
  if(m.sample)return;
  if(m.kind==='killer')tried('killer');if(m.koth)tried('koth');
  if(m.untracked){count('game:home-away');return}
  if(!QUIET){count('game:'+(m.series?'chicago':m.game));if(m.pdUsed)count('feature:per-dart');if(mode()!=='off')count('feature:caller-'+mode());if(m.players.length>2)count('feature:3plus-players');if(m.members.some(x=>x.length>1))count('feature:teams');const snap={};m.members.forEach((mem,i)=>mem.forEach((n,j)=>{const e=!lvlOf(m,i,j)&&m.emails&&m.emails[i][j];if(e)snap[e]=JSON.parse(JSON.stringify(prof(e)))}));setTimeout(()=>queueMatchSync(m,snap),0)}
  m.members.forEach((mem,i)=>mem.forEach((n,j)=>{
    if(lvlOf(m,i,j))return;
    const em2=(m.emails&&m.emails[i][j])||'';if(!em2)return;P.accounts[em2]??={name:n};
    const pr=prof(em2),st=m.ms[i][j];if(m.players.length<2)pr.solo=(pr.solo||0)+1;else{pr.games++;if(p===i){pr.wins++;if(cameBack(m,i))pr.cBk=(pr.cBk||0)+1}}
    if(m.kind==='x01'){pr.xPts+=st.pts;pr.xDarts+=st.darts;if(st.darts)pr.bestAvg=Math.max(pr.bestAvg,+(st.pts/st.darts*3).toFixed(1));pr.hiOut=Math.max(pr.hiOut,st.out);pr.t180+=st.t180}
    if(m.kind==='x01'){pr.dAt=(pr.dAt||0)+(st.dAt||0);pr.dHit=(pr.dHit||0)+(st.dHit||0);pr.t140=(pr.t140||0)+st.t140;pr.t100=(pr.t100||0)+st.t100}
    if(p===i&&m.players.length===2&&!team(m,0)&&!team(m,1)&&(m.kind==='x01'||m.kind==='cricket')&&!m.hc&&!m.custom){const bl=lvlOf(m,1-i,0);if(bl&&bl!==11&&!fbHas(m))pr.hiBot=Math.max(pr.hiBot||0,BT.indexOf(btOf(bl)))}
    if(m.kind==='cricket'&&st.cd>=30&&m.players.length>1)pr.hiMpr=Math.max(pr.hiMpr||0,+(st.marks/st.cd*3).toFixed(2));
    if(m.kind==='cricket'){pr.cMarks+=st.marks;pr.cDarts+=st.cd;['cHt','c9','cSh'].forEach(f=>{if(st[f])pr[f]=(pr[f]||0)+st[f]})}
    if(m.kind==='x01'&&st.xTon)pr.xTon=(pr.xTon||0)+st.xTon;
    if(m.koth&&!QUIET)kothHeld(m).forEach(([k,d])=>{if(m.koth.pp[k].email===em2){pr.legsWon=(pr.legsWon||0)+1;pr.legDarts=(pr.legDarts||0)+d}});
    if(m.kind==='x01'&&!QUIET&&!m.koth&&m.players.length>=2&&!team(m,i)){legRows(m).forEach(r=>{const x=r.per[i];if(!x.d)return;pr.hiLegAvg=Math.max(pr.hiLegAvg||0,+x.avg.toFixed(1));if(r.w===i){pr.legsWon=(pr.legsWon||0)+1;pr.legDarts=(pr.legDarts||0)+x.d;pr.bestLeg=pr.bestLeg?Math.min(pr.bestLeg,x.d):x.d;if(m.game==='501'&&!m.custom&&!(m.hc&&m.hc[i]))pr.leg5=pr.leg5?Math.min(pr.leg5,x.d):x.d}})}
    if(m.kind==='x01'&&!QUIET){pr.qs=pr.qs||{};m.acts.forEach(a=>{if(a.t==='s'&&a.p===i&&a.who===n&&typeof a.res==='number'&&a.v>0&&a.v<180&&a.v!==100&&a.v!==140)pr.qs[a.v]=(pr.qs[a.v]||0)+1})}
    if(m.kind==='x01'||m.kind==='cricket'){const opp=m.members.flatMap((mm,ii)=>ii===i?[]:mm.map((nn,jj)=>lvlOf(m,ii,jj)?'bot':((m.emails&&m.emails[ii][jj])||nn)));const fr=fbRec(m,i);if(fr)(pr.mlog||[]).slice(-90,-80).forEach(x=>{delete x.f});const by=m.players.length>2&&p!=null&&p!==i?lvlOf(m,p,0)?'bot':((m.emails&&m.emails[p][0])||m.players[p]):null;(pr.mlog??=[]).push({...(m.din?{di:1}:{}),...(by?{by}:m.players.length===2&&(team(m,0)||team(m,1))?{tm:1}:{}),...(fr?{f:fr}:{}),t:Date.now(),k:m.kind,w:p===i,pts:st.pts,darts:st.darts,marks:st.marks,cd:st.cd,hi:st.hi,out:st.out,t180:st.t180,dAt:st.dAt||0,dHit:st.dHit||0,opp});if(pr.mlog.length>300)pr.mlog.shift()}
    if(m.kind==='bobs'&&!team(m,i)&&(pr.bob27==null||m.bs[i]>pr.bob27)){pr.bob27=m.bs[i];m.newPB.push(n)}
  }));
  const label=GAMES[m.game].name+(m.series?` (Chicago game ${m.series.n+1})`:'');
  P.log.unshift({d:new Date().toLocaleDateString(undefined,{month:'short',day:'numeric'}),g:label,w:p==null?(note||'No winner'):m.players[p],
    s:m.members.flatMap((mem,i)=>mem.map((n,j)=>n+(lvlOf(m,i,j)?` (bot L${LV(lvlOf(m,i,j))})`:'')+' '+summ(m,i,m.ms[i][j]))).join(' · ')});
  P.log=P.log.slice(0,30);saveP();
  rateMatch(m);myBotAdjust(m,p);fbFinish(m,p);botFresh(P.last);botFresh(S.setup);
  if(ME_EMAIL){const pm=prof(ME_EMAIL);(P.rh??=[]).push({t:Date.now(),r01:pm.r01??null,rcr:pm.rcr??null});if(P.rh.length>400)P.rh.shift()}
  m.id=m.id||uuid4();
  const mem=(m.koth?m.koth.pp.map(x=>[x.email]):m.emails)||[],myS=(m.emails||[]).findIndex(x=>x.includes(ME_EMAIL)),iPlayed=!!ME_EMAIL&&mem.flat().includes(ME_EMAIL);
  if(iPlayed){const f=kothFlat(m),me=m.koth?f.emails.findIndex(x=>x[0]===ME_EMAIL):myS;(P.matches??=[]).unshift({id:Date.now(),me:ME_EMAIL,side:me,w:p!=null&&f.winner===me,bot:m.bots.some(b=>b.some(Boolean)),mid:m.id,at:Date.now(),emails:f.players.map((_,i)=>!lvlOf(f,i,0)&&f.emails&&!team(f,i)?f.emails[i][0]||null:null),d:new Date().toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}),...histOf(m)})}
  P.matches=(P.matches||[]).slice(0,60);saveP();
}
const avg=st=>st.darts?(st.pts/st.darts*3).toFixed(1):'–';
const mpr=st=>st.cd?(st.marks/st.cd*3).toFixed(2):'–';
function summ(m,i,st){return m.kind==='x01'?'avg '+avg(st):m.kind==='cricket'?'MPR '+mpr(st):m.kind==='bobs'?m.bs[i]+' pts':st.cd+' darts'}

/* X01: one turn total at a time. Always double out; optional double in. Every turn is logged so it can be edited. */
function hp(m,p,x){((m.hist??=m.players.map(()=>[]))[p]).push(x)}
function addX(m,p,v,d){for(const st of both(m,p)){st.pts+=v;st.darts+=d;st.hi=Math.max(st.hi,v);if(v===180)st.t180++;else if(v>=140)st.t140++;else if(v>=100)st.t100++}}
function x01Score(m,v,dd){
  const p=m.turn,r=m.rem[p],left=r-v,a={t:'s',v,p,who:thrower(m)};
  m.acts.push(a);if(dd){a.dd=dd;for(const st of both(m,p))st.dAt=(st.dAt||0)+dd}
  if(!m.opened[p]){
    if(v===0){for(const st of both(m,p))st.darts+=3;m.lastT[p]='No double';hp(m,p,'No dbl');a.res='No double';a.after=r;nextTurn(m);return}
    m.opened[p]=true;
  }
  if(left<=1){for(const st of both(m,p))st.darts+=3;m.lastT[p]='Bust';hp(m,p,'Bust');a.res='Bust';m.msg=`Bust. ${m.players[p]} stays on ${r}`}
  else{m.rem[p]=left;addX(m,p,v,3);m.lastT[p]=v;hp(m,p,v);a.res=v;if(v>=100)cel(String(v),v===180?'Maximum':'Ton+');call(v===0?'No score':numWords(v),'score')}
  if(a.res==='Bust')call('No score','score');
  if(a.res==='Bust'&&!QUIET&&isNew()&&!P.seenBust&&!lvlOf(m,p,m.mi[p])){P.seenBust=1;saveP();setTimeout(()=>{if(S.match===m){m.coachMsg='Bust! You went below zero, left 1, or finished without a double, so your score stays where it was.';render()}},0)}
  a.after=m.rem[p];
  nextTurn(m);requireCall(m);
}
function x01Out(m,v,k,dd){
  const p=m.turn;dd=dd??1;m.acts.push({t:'o',v,k,p,who:thrower(m),dd});addX(m,p,v,k);for(const st of both(m,p)){st.dAt=(st.dAt||0)+dd;st.dHit=(st.dHit||0)+1}
  for(const st of both(m,p))st.out=Math.max(st.out,v);
  m.rem[p]=0;m.lastT[p]=v+' out';m.td=[];if(v>=100){for(const st of both(m,p))st.xTon=(st.xTon||0)+1;cel(String(v),'Ton+ checkout')}call('Game shot','shot');legWon(m,p);requireCall(m);
}
function rebuild(m){
  QUIET=true;try{return rebuild_(m)}finally{QUIET=false}
}
function rebuild_(m){
  const n=newMatch({...m.cfg,starter:m.cfg.starter??m.starter},m.sample);n.pending=null;
  for(const a of m.acts){if(n.over)break;if(a.t==='kk'){n.acts.push({t:'kk',p:a.p});kothCrown(n,a.p)}else if(a.t==='st'){n.acts.push({t:'st',p:a.p});n.starter=a.p;n.turn=a.p;n.legcard=null}else if(a.t==='s')x01Score(n,a.v,a.dd);else x01Out(n,a.v,a.k,a.dd)}
  n.msg='';return n;
}
function legActs(m){let s=0;m.acts.forEach((a,i)=>{if(a.t==='o')s=i+1});return m.acts.map((a,i)=>({...a,i})).slice(s)}
function push(){U.push(JSON.stringify(S.match));if(U.length>150)U.shift();S.match.msg=''}
function flash(t){S.match.msg=t;render()}
const validTotal=v=>v>=0&&v<=180&&!IMPOSSIBLE.has(v);
function calc(s){if(!s)return 0;if(/[×+−]$/.test(s))s=s.slice(0,-1);if(!/^\d+([×+−]\d+)*$/.test(s))return NaN;
  return s.split(/(?=[+−])/).reduce((t,part)=>{const neg=part[0]==='−',body=part.replace(/^[+−]/,'');return t+(neg?-1:1)*body.split('×').reduce((a,b)=>a*+b,1)},0)}
function dblTrack(){return P.dblTrack===true}
function coDone(){const m=S.match,a=S.ask;push();S.ask=null;x01Out(m,a.v,a.k,dblTrack()?a.d:undefined);render()}
function x01Enter(v){
  const m=S.match;if(!m||m.over||m.pending||m.legcard||botTurn(m))return;
  if(S.edit&&S.edit.i!=null){editTurn(v);return}
  const r=m.rem[m.turn];
  if(!validTotal(v)){flash(v+" isn't possible with three darts");return}
  if(v===r){
    const co=minOut(r);
    if(!co){flash(`${r} can't be finished on a double in three darts`);return}
    if(co.length===3&&!dblTrack()){push();x01Out(m,v,3);render();return}
    S.ask={v,min:co.length,co:1,k:co.length===3?3:null,d:null};render();return;
  }
  const rr=r-v;
  const mo=r<=170?minOut(r):null,busted=rr<0||rr===1;
  if(m.opened[m.turn]&&dblTrack()&&mo&&(mo.length<=2||busted)){S.ask={v,dd:1,max:3,bust:busted};render();return}
  push();x01Score(m,v);render();
}
function editTurn(v){
  const m=S.match,a=m.acts[S.edit.i];
  if(!validTotal(v)){flash(v+" isn't possible with three darts");return}
  push();const was=a.v;
  const nm=clone(m);nm.acts[S.edit.i].v=v;
  S.match=rebuild(nm);
  S.match.msg=`${a.who}'s ${was} is now ${v}. Scores after it were recalculated.`;
  S.edit=null;render();
}

/* per-dart games */
function crHit(m,ti,mult){
  const p=m.turn,v=CR[ti];let ok=0;const before0=m.mk[p][ti];
  if(m.drill&&m.drill.log){if(m.drill.k==='sit')m.drill.log.length=0;const y=m.mk[0][ti],o=m.mk[1]?m.mk[1][ti]:0;m.drill.log.push({ti,mult,kind:y>=3&&o>=3?'dead':y>=3?'score':o>=3?'cover':'open'})}
  if(m.drill?.k==='gate'&&ti===m.drill.ti){m.mk[p][ti]=Math.min(3,m.mk[p][ti]+mult);ok=mult}
  else for(let k=0;k<mult;k++){
    if(m.mk[p][ti]<3){m.mk[p][ti]++;ok++}
    else if(m.players.some((_,q)=>q!==p&&m.mk[q][ti]<3)){m.cp[p]+=v;ok++}
  }
  for(const st of both(m,p))st.marks+=ok;m.tmk=(m.tmk||0)+ok;if(!QUIET)coach(m,ti,mult,before0);
  if((!m.drill||m.drill.k==='sit')&&m.mk[p].every(x=>x>=3)&&m.cp[p]>=Math.max(...m.cp)){crCel(m);legWon(m,p);return'end'}
}
const crLabel=(ti,mult)=>CR[ti]===25?(mult===2?'DB':'SB'):(mult===3?'T':mult===2?'D':'')+CR[ti];
function kHit(m,q){
  const p=m.turn,N=m.players;if(q<0)return;
  for(const st of both(m,p))st.marks++;
  if(q===p){
    if(!m.kil[p]){m.kil[p]=true;m.msg=`${N[p]} is now a Killer`}
    else m.msg=`${N[p]} is already a Killer`
  }else if(m.kil[p]){m.lives[q]--;m.msg=m.lives[q]>0?`${N[q]} loses a life`:`${N[q]} is out`}
  else m.msg=`${N[p]} isn't a Killer yet. Hit D${m.num[p]} first`;
  const alive=m.lives.map((l,i)=>l>0?i:-1).filter(i=>i>=0);
  if(alive.length===1){finish(m,alive[0]);return'end'}
  if(m.lives[p]<=0)return'next';
}
const bobTarget=m=>m.round===21?25:m.round;
const bobVal=m=>m.round===21?50:2*m.round;
function bobsTurn(m,k){
  const p=m.turn,val=bobVal(m);
  for(const st of both(m,p)){st.cd+=3;st.marks+=k}
  m.bs[p]+=k?k*val:-val;
  m.lastT[p]=k?`${k} hit${k>1?'s':''} +${k*val}`:`Missed −${val}`;
  if(m.bs[p]<=0)m.msg=`${m.players[p]} dropped to ${m.bs[p]} and is out`;
  if(m.bs.every(x=>x<=0)){endBobs(m);return}
  m.td=[];const keep=m.lastT[p];nextTurn(m);m.lastT[p]=keep;
}
function endBobs(m){
  if(m.players.length===1)dlog('bobs',m.bs[0],m.bs[0]>0?'Finished':'Dropped out');
  const top=Math.max(...m.bs),w=m.bs.map((s,i)=>s===top?i:-1).filter(i=>i>=0);
  if(m.players.length===1)finish(m,0,m.bs[0]>0?`Final score ${m.bs[0]}`:'Dropped out');
  else if(w.length===1)finish(m,w[0]);else finish(m,null,'Tie between '+w.map(i=>m.players[i]).join(' and '));
}
function applyDart(m,fn,l,mult){push();for(const st of both(m,m.turn))st.cd++;m.td.push({l,m:mult});return fn?fn(m):undefined}
function dart(fn,l,mult,manual){
  const m=S.match;if(!m||m.over||m.pending||m.legcard||botTurn(m)||m.td.length>=3||m.drill?.fail||m.drill?.done)return;
  const r=applyDart(m,fn,l,mult);
  if(r!=='end'&&!m.over&&(r==='next'||(!manual&&m.td.length>=3)))nextTurn(m);
  render();
}

/* ---------- bots ---------- */
// Cricket bot brain. Tier 1 (L1-3): close in order, never points. Tier 2 (L4-6): never fall behind.
// Tier 3 (L7-10): score first, take any lead, then cover their scoring numbers; finish wild-dart numbers; bull last; endgame safety.
function crPlan(m,p,lv,tr,fst){if(lv===11)lv=1;tr=tr||(lv<=3?1:lv<=6?2:3);
  const n=m.players.length,ids=[...Array(n).keys()],opp=ids.filter(i=>i!==p),T=CR.map((_,ti)=>ti);
  const mine=ti=>m.mk[p][ti],closed=ti=>mine(ti)>=3,dead=ti=>ids.every(i=>m.mk[i][ti]>=3);
  const oppOpen=ti=>opp.some(i=>m.mk[i][ti]<3), oppOwns=ti=>opp.some(i=>m.mk[i][ti]>=3);
  const val=ti=>CR[ti];
  const aim=ti=>({ti,m:CR[ti]===25?2:skOf(lv)<35?1:3});
  const oppMax=opp.length?Math.max(...opp.map(i=>m.cp[i])):0,lead=m.cp[p]-oppMax;
  const myScore=T.filter(ti=>closed(ti)&&oppOpen(ti));            // I can point here
  const threat=T.filter(ti=>!closed(ti)&&oppOwns(ti)&&!dead(ti));  // they can point on me here
  const open=T.filter(ti=>!closed(ti)&&!dead(ti));
  const byNeed=a=>a.slice().sort((x,y)=>(mine(y)-mine(x))||(val(y)-val(x)));      // nearly closed first, then higher
  const byVal=a=>a.slice().sort((x,y)=>val(y)-val(x));
  const noBull=a=>{const f=a.filter(ti=>CR[ti]!==25);return f.length?f:a};
  if(!open.length)return aim(myScore.length?byVal(myScore)[0]:0);
  // Finish: one number left for me and I'm not behind -> close it
  if(open.length===1&&lead>=0)return aim(open[0]);
  // a friend's bot starts where they like to start
  if(fst&&!T.some(closed)&&oppOpen(fst))return aim(fst);
  if(tr===1)return aim(open.slice().sort((x,y)=>x-y)[0]);           // tier 1: strictly in order 20..15, Bull
  if(tr===2){                                                     // tier 2: never fall behind
    if(lead<0&&myScore.length)return aim(byVal(myScore)[0]);
    return aim(noBull(open).sort((x,y)=>x-y)[0]);
  }
  // tier 3
    const ahead=lead>=1;                                           // tested: "take any lead, then cover" beats bigger cushions
  if(!ahead&&myScore.length){
    // behind or cushion too thin: point on my best number
    return aim(byVal(myScore)[0]);
  }
  if(!ahead&&!myScore.length){
    // no scoring number yet: open one they haven't closed (close & point), prefer nearly closed, avoid bull
    const fresh=noBull(open.filter(ti=>oppOpen(ti)));
    if(fresh.length)return aim(byNeed(fresh)[0]);
    return aim(byNeed(noBull(threat.length?threat:open))[0]);
  }
  // ahead: cover their scoring numbers first (highest threat), else keep closing (nearly closed first), bull last
  if(threat.length)return aim(byNeed(noBull(threat))[0]);
  return aim(byNeed(noBull(open))[0]);
}
function botStep(){
  const m=S.match;if(!botTurn(m)||S.view!=='game')return;
  const p=m.turn,lv=lvlOf(m,p,m.mi[p]);
  if(m.kind==='x01'){
    if(!m.bt){push();m.bt={t:0,o:m.opened[p]}}
    const b=m.bt,rem=m.rem[p]-b.t;
    if(b.end){const E=b.end;m.td=[];m.bt=null;E.o?x01Out(m,E.t,E.k):x01Score(m,E.t);render();return} // the last dart has been on the board for a moment
    if(!m.td.length){const f0=fbOf(m,p,m.mi[p]);const s0=sigOf(f0?fbX(m,f0,m.rem[p]):lv);m.bpr=botPress(m,p,lv);m.bw={x:gauss()*s0*.3,y:gauss()*s0*.3}}
    const fb=fbOf(m,p,m.mi[p]),bl=fb?fbX(m,fb,rem):lv,aim=botAim(m),sy=styOf(m,p,m.mi[p])||{a:1,d:1};
    const h=throwAt(aim.n,aim.m,bl,sigOf(bl)*(aim.m===2?1+(sy.d-1)*Math.min(1,.5+.07*lvN(lv)):sy.a)*(m.bpr||1),{x:m.bw.x,y:m.bw.y,rr:aim.rr});m.td.push({l:h.l,m:h.m,x:h.x,y:h.y});
    if(!b.o){if(h.m===2){b.o=true;b.t+=h.v}}else b.t+=h.v;
    const nr=m.rem[p]-b.t,k=m.td.length;
    if(b.o&&nr===0&&h.m===2)b.end={t:b.t,k,o:1};else if((b.o&&nr<=1)||k>=3)b.end={t:b.t};
  }else if(m.kind!=='bobs'&&m.td.length>=3){nextTurn(m)
  }else if(m.kind==='cricket'){
    if(!m.td.length){const s0=sigcOf(lv);m.bpr=botPress(m,p,lv);m.bw={x:gauss()*s0*.3,y:gauss()*s0*.3}}
    const fb=fbOf(m,p,m.mi[p]),fc=fb&&fb.p.c,pl=crPlan(m,p,lv,fc&&fc.ti,fc&&fc.fst),bl=fb?fbC(fb,pl.ti):lv,sy=styOf(m,p,m.mi[p])||{a:1,d:1},h=throwAt(CR[pl.ti],fb&&pl.ti<6?(skOf(bl)<35?1:3):pl.m,bl,sigcOf(bl)*(pl.ti<3?sy.a:sy.d)*(m.bpr||1),m.bw),hi=CR.indexOf(h.n),mult=hi>=0?h.m:0;
    applyDart(m,hi>=0?mm=>crHit(mm,hi,mult):null,hi>=0?crLabel(hi,mult):'Miss',mult);
  }else if(m.kind==='killer'){
    const h=throwAt(botAim(m).n,2,lv);
    const q=h.m===2&&h.n!==25?m.num.findIndex((x,i)=>x===h.n&&m.lives[i]>0):-1;
    const r=applyDart(m,mm=>kHit(mm,q),h.l,h.m),d=m.td[m.td.length-1];if(d&&d.x==null){d.x=h.x;d.y=h.y}
    if(r==='next'&&!m.over)nextTurn(m);
  }else if(m.kind==='bobs'){
    if(!m.bt){push();m.bt={h:0}}
    if(m.td.length>=3){const k=m.bt.h;m.td=[];m.bt=null;bobsTurn(m,k);render();return}
    const n=bobTarget(m),h=throwAt(n,2,lv),hit=h.m===2&&h.n===n;
    if(hit)m.bt.h++;m.td.push({l:hit?'Hit':h.l,m:hit?2:0,x:h.x,y:h.y});
  }
  render();
}
function maybeBot(){
  if(botT||!S||S.view!=='game'||S.choose||S.ask||S.edit||S.pause)return;
  const m=S.match;if(!m||m.over)return;
  if(m.pending==='coin'){
    const c=S.coin||{st:'call'};
    if(c.st==='call'&&m.bots[0].every(Boolean))botT=setTimeout(()=>{botT=null;if(S.coin&&S.coin.st==='call')H.call(Math.random()<.5?'h':'t')},800);
    else if(c.st==='done'){const w=c.call===c.res?0:1;if(m.bots[w].every(Boolean))botT=setTimeout(()=>{botT=null;if(S.coin&&S.coin.st==='done')H.first(w)},1400)}
    return;
  }
  if(!botTurn(m))return;
  const D={slow:[1400,1150,1300],med:[950,700,850],fast:[450,320,420]}[S.speed||'med'],n=m.td.length;
  botT=setTimeout(()=>{botT=null;botStep()},n>2||m.bt&&m.bt.end?D[2]:n?D[1]:D[0]);
}
function stopBot(){if(botT){clearTimeout(botT);botT=null}}

/* ---------- views ---------- */
const on=(m,i)=>i===m.turn&&!m.over&&!m.pending;
const BT=['','Intern','Associate','Analyst','Coordinator','Manager','Senior Manager','Director','VP','CFO','CEO'];BT[11]='Trainee';
const btOf=l=>l===11?'Trainee':BT[Math.max(1,Math.min(10,Math.round(+l||5)))];
const lvTag=l=>l?`<span class="lv">L${LV(l)}</span>`:'';
function fn(m,n){if(m&&m.cfg&&m.cfg.fbn&&m.cfg.fbn[n])return n;n=String(n);if(/^Player \d+$/.test(n)||!n.includes(' ')||BT.some(t=>t&&n.startsWith(t)))return n;const f=n.split(' ')[0];return m.players.filter(x=>String(x).split(' ')[0]===f).length>1?n:f}
function sname(m,i){return esc(team(m,i)?m.players[i]:fn(m,m.players[i]))+(!team(m,i)?lvTag(lvlOf(m,i,0)):'')}
function dots(m,i){
  if(m.fmt==='sets')return `<span class="setsc" aria-label="${m.setsWon[i]} sets, ${m.legSet[i]} legs">S${m.setsWon[i]} · L${m.legSet[i]}</span>`;
  if(m.need<=1)return'';
  return `<span class="dots" role="img" aria-label="${m.won[i]} legs won">${[...Array(m.need)].map((_,k)=>`<i class="${k<m.won[i]?'w':''}"></i>`).join('')}</span>`;
}
function mem(m,i){
  if(!team(m,i))return'';
  return `<div class="mem">${m.members[i].map((n,j)=>{const t=esc(n)+(lvlOf(m,i,j)?` (L${LV(lvlOf(m,i,j))})`:'');return j===m.mi[i]&&!m.over?`<b>${t}</b>`:t}).join(' · ')}</div>`;
}
function prev(m,i){return `<div class="prev">Last turn: ${esc(m.lastT[i]??'–')}</div>`}
function turns(m,i){
  const h=((m.hist&&m.hist[i])||[]).slice(-12).reverse();
  return `<div class="turns" aria-label="Recent turns, newest first">${[...Array(12)].map((_,k)=>(k<3||h[k]!=null)?`<span class="${k>=6?'tx2':k>=3?'tx':''}">${h[k]==null?'':esc(h[k])}</span>`:'').join('')}</div>`;
}
function board(m){if(m.koth&&m.pending==='koth')return kothStand(m);
  if(m.kind==='x01')return `<div class="cards">${m.players.map((n,i)=>{
    const r=m.rem[i],co=S.coHint!==false&&r<=170&&r>1?(simpleRoutes()?simpleOut(r):checkout(r)):null;
    const hint=!m.opened[i]?'<div class="hint">Needs a double to start</div>':co?`<div class="hint" aria-label="Checkout">${co.map(d=>d.l).join(' ')}</div>`:'<div class="hint empty">&nbsp;</div>';
    return `<div class="card${on(m,i)?' on':''}"><div class="nm"><span>${sname(m,i)}</span>${dots(m,i)}</div>${mem(m,i)}<div class="big">${r}</div><div class="sub">Avg ${avg(m.st[i])}</div>${turns(m,i)}${hint}</div>`}).join('')}</div>`;
  if(m.kind==='cricket')return `<div class="scroll"><table class="cr"><thead><tr><th></th>${m.players.map((n,i)=>`<th class="${on(m,i)?'on':''}">${sname(m,i)} ${dots(m,i)}${mem(m,i)}<span class="pts">${m.cp[i]}</span>${prev(m,i)}</th>`).join('')}</tr></thead><tbody>${CR.map((v,ti)=>{
    const dead=m.players.length>1&&m.players.every((_,i)=>m.mk[i][ti]>=3);
    return `<tr class="${dead?'dead':''}"><td class="t">${v===25?'Bull':v}</td>${m.players.map((_,i)=>`<td class="mk${on(m,i)?' on':''}">${SYM[Math.min(3,m.mk[i][ti])]}</td>`).join('')}</tr>`}).join('')}</tbody></table></div><p class="sub">${m.players.map((n,i)=>`${esc(n)} MPR ${mpr(m.st[i])}`).join(' · ')}</p>`;
  if(m.kind==='killer')return `<div class="cards">${m.players.map((n,i)=>`<div class="card${on(m,i)?' on':''}${m.lives[i]<=0?' out':''}"><div class="nm${m.players[i].length>11?' ln':''}"><span>${sname(m,i)}</span></div>${mem(m,i)}<div class="big">D${m.num[i]}${m.kil[i]?'<span class="tag">Killer</span>':''}</div><div class="sub">${m.lives[i]>0?`Lives <span class="dots">${[0,1,2].map(k=>`<i class="${k<m.lives[i]?'w':''}"></i>`).join('')}</span>`:'Out'}</div>${prev(m,i)}</div>`).join('')}</div>`;
  return `<div class="cards">${m.players.map((n,i)=>{const pb=!team(m,i)&&!lvlOf(m,i,0)&&m.emails?P.profiles[m.emails[i][0]]?.bob27:null;
    return `<div class="card${on(m,i)?' on':''}${m.bs[i]<=0?' out':''}"><div class="nm"><span>${sname(m,i)}</span>${pb!=null?`<span class="sub">Best ${pb}</span>`:''}</div>${mem(m,i)}<div class="big">${m.bs[i]}</div><div class="sub">${m.bs[i]<=0?'Out':m.over?'Finished':`Round ${m.round} of 21`}</div>${prev(m,i)}</div>`}).join('')}</div>`;
}
const QK_L=[26,40,41,43],QK_R=[45,60,81,85];
function quickSet(m){const em=m.emails&&!lvlOf(m,m.turn,m.mi[m.turn])?(m.emails[m.turn]||[])[m.mi[m.turn]]:null,qs=em?prof(em).qs:null;
  if((S.qk||'mine')!=='mine'||!qs)return[QK_L,QK_R];const tot=Object.values(qs).reduce((a,b)=>a+b,0);if(tot<60)return[QK_L,QK_R];
  let top=Object.keys(qs).map(Number).sort((a,b)=>qs[b]-qs[a]).slice(0,8);[...QK_L,...QK_R].forEach(v=>{if(top.length<8&&!top.includes(v))top.push(v)});top.sort((a,b)=>a-b);return[top.slice(0,4),top.slice(4)]}