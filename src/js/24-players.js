/* ---------- Play: 1) pick a game  2) pick the players ----------
   S.pstep 2 = the game list, 1 = the players page for the chosen game.
   Someone can sit in an "open spot" (a Player 2 with no email): they just play as a guest. */
const openName=n=>/^Player \d$/.test(n);
function spotKeys(){const s=S.setup;return s.mode==='teams'?s.teams.flatMap((t,ti)=>t.members.map((_,j)=>`t:${ti}:${j}`)):s.players.map((_,i)=>`s:${i}`)}
function spotOpen(k){const g=slotGet(S.setup,k);return !g.bots[g.i]&&!(g.em[g.i]||'').trim()&&openName(g.arr[g.i])}
function gameId(){const s=S.setup;return s.series?'501':s.game}
function maxP(){return S.setup.series?2:S.setup.game==='koth'?3:4}
function gName(s){return s.series?'Chicago':(GAMES[s.game]||GAMES['501']).name}
// The next free spot; adds one if there's room. Returns [key, added]
function nextSpot(){const s=S.setup,k=spotKeys().find(spotOpen);if(k)return [k,false];if(s.mode==='teams'||s.players.length>=maxP())return [null,false];
  return [addSpot(s),true]}
// a Player name nobody in this game has yet; n = the one we'd like
function freeName(s,n){const L=allNames(s);if(!n||L.includes('Player '+n)){n=1;while(L.includes('Player '+n))n++}return 'Player '+n}
const slotNo=g=>g.ti!=null?g.ti*2+g.i+1:g.i+1;
function addSpot(s){s.players.push(freeName(s,s.players.length+1));const n=s.players.length-1;(s.pbot??=[]).length=n;s.pbot.push(null);(s.pemail??=[]).length=n;s.pemail.push('');return 's:'+n}
function dropSpot(k){const s=S.setup;if(k[0]==='s'){const i=+k.split(':')[1];s.players.splice(i,1);s.pbot.splice(i,1);s.pemail.splice(i,1)}}
// Setup that matches a running or finished game, so "Change players" keeps the game and its settings
function setupFrom(m){const s=freshSetup(),ex=m.cfg||{};Object.assign(s,{game:m.series?'501':m.game,series:!!m.series,legs:m.legsN||1,fmt:m.fmt||'bo',sets:m.setsN||2,din:!!m.din,wb2:!!m.wb2,cstart:m.custom?m.startV:null});
  s.rated=m.rated?true:(P.last||{}).rated;if(ex.fbn)s.fbn=fbFresh(ex.fbn);
  if(m.koth){const K=m.koth;Object.assign(s,{game:'koth',kpts:K.need,kst:m.startV,players:K.pp.map(x=>x.n),pbot:K.pp.map(x=>x.bot||null),pemail:K.pp.map(x=>x.email||''),cstart:null});return s}
  if(m.untracked)return s;
  if(m.members.some(x=>x.length>1)){s.mode='teams';s.teams=m.players.map((n,i)=>({name:n,members:m.members[i].slice(),bots:m.bots[i].slice(),emails:(m.emails[i]||[]).slice()}))}
  else{s.mode='single';s.players=m.players.slice();s.pbot=m.bots.map(b=>b[0]||null);s.pemail=m.emails.map(e=>e[0]||'')}
  if(ex.hc&&ex.hcv){s.hc=true;s.hcv=ex.hcv.slice?ex.hcv.slice():ex.hcv}return s}

function vSetup(){return S.pstep===1?vPick():vGames()}
function vGames(){const la=P.last;
  const again=la&&(la.series||GAMES[la.game])?`<div class="againw"><button class="pagain" data-a="again"><span class="pa1">Play again</span><b>${esc(gName(la))}</b><small>${esc(vsLine(la))}</small><i aria-hidden="true">▶</i></button><button class="againc" data-a="chglast">Change players</button></div>`:'';
  const card=(id,art,tag)=>{const g=id==='chicago'?{name:'Chicago',blurb:'501, then Cricket, then your pick'}:GAMES[id];
    return `<button class="gcard g-${art}" data-a="pgame" data-v="${id}"><span class="gart">${GART[art](g.name)}</span><span class="gtx"><b>${esc(g.name)}</b><span>${esc(g.blurb)}</span><small>${tag}</small></span></button>`};
  return `<div class="setup play2"><div class="shead"><h1 class="h">Play</h1><span class="sub">Pick a game</span></div>${again}
  ${GGROUPS.map(([t,sub,list])=>`<section class="ggrp"><div class="ggh"><h2>${t}</h2><span>${sub}</span></div><div class="grow n${list.length}">${list.map(x=>card(...x)).join('')}</div></section>`).join('')}
  <section class="ggrp"><div class="ggh"><h2>Battles</h2><span>Same finish, best throw wins</span></div><button class="gcard gwide t-dbl" data-a="tab" data-v="battles"><span class="gart">${TART.cc}</span><span class="gtx"><b>Checkout Battle</b><span>${settled()?'Race someone here, duel a friend, or climb the weekly board':'Race a friend or a bot to the finish'}</span></span></button></section>
  ${S.err?`<p class="err" role="alert">${esc(S.err)}</p>`:''}</div>`}

const orderOn=()=>{const s=S.setup;return s.mode!=='teams'&&s.players.length>2&&gameId()!=='koth'};
function spotRow(k,n){const s=S.setup,g=slotGet(s,k),e=(g.em[g.i]||'').trim().toLowerCase(),lvl=g.bots[g.i],nm=g.arr[g.i],teams=k[0]==='t',open=spotOpen(k);
  const x=(teams&&open)||(!teams&&s.players.length<2)?'':`<button class="x" data-a="${teams?'pclr':'rmp'}" data-v="${teams?k:k.split(':')[1]}" aria-label="Remove ${esc(nm)}">✕</button>`;
  let mid;
  if(lvl&&(S.setup.fbn||{})[nm])mid=`<div class="spot bot">${face('bot',nm)}<span class="ftx"><b>${esc(nm)}</b><small>Plays like ${esc(S.setup.fbn[nm].n)}</small></span></div>`;
  else if(lvl)mid=`<div class="spot bot">${face('bot',btOf(lvl))}<span class="ftx"><b${btOf(lvl).length>11?' class="ln"':''}>${btOf(lvl)}</b><small>L${LV(lvl)} · ${Math.round(avgOf(lvl))} avg</small></span><button class="x" data-a="blv" data-v="${k}:-1" aria-label="Easier bot" ${lvl===11?'disabled':''}>−</button><button class="x" data-a="blv" data-v="${k}:1" aria-label="Harder bot" ${lvl>=10?'disabled':''}>+</button></div>`;
  else if(open)mid=`<button class="spot open" data-a="psopen" data-v="${k}"><span class="pfc none">?</span><span class="ftx"><b>Open spot</b><small>Tap a face, or play as a guest</small></span></button>`;
  else mid=`<button class="spot${e?' ok':''}" data-a="psopen" data-v="${k}">${face(e||nm,nm)}<span class="ftx"><b>${esc(nm)}</b><small>${e===ME_EMAIL?(clubIx()?'You · '+clubOf():'You'):e?`✓ ${esc(frRank(e))}`:'Guest · no stats'}</small></span></button>`;
  return `<div class="spotr">${orderOn()?`<button class="pn pup" data-a="pup" data-v="${n-1}" aria-label="${esc(nm)} throws number ${n}. Tap to move ${n===1?'to the end':'up'}">${n}</button>`:`<span class="pn">${n}</span>`}${mid}${x}</div>`}
function pickTiles(){const inG=new Set(psSlots().map(x=>x[1]).filter(Boolean)),full=!spotKeys().some(spotOpen)&&(S.setup.mode==='teams'||S.setup.players.length>=maxP()),q=S.pq||'',dis=full?'disabled':'';
  const fr=frSorted().map(f=>f.e),rec=(P.recent||[]).filter(e=>P.accounts[e]&&e!==ME_EMAIL&&!isFriend(e)&&!/@tonplus\.local$/.test(e));
  const all=[...fr,...rec].filter(e=>!inG.has(e)&&frMatch(e,q)),open=S.pall||q,show=all.slice(0,open?60:12);
  const t=(a,v,ic,n,sm,c)=>`<button class="ptile${c?' '+c:''}" data-a="${a}" ${v!=null?`data-v="${esc(v)}"`:''} ${dis}>${ic}<b>${esc(n)}</b>${sm?`<small>${sm}</small>`:''}</button>`;
  const faces=`${ME_EMAIL&&P.me&&!P.me.guest&&!inG.has(ME_EMAIL)&&!q?t('pface',ME_EMAIL,face(ME_EMAIL,ME),ME,clubIx()?'You · '+clubOf():'You','me'):''}${show.map(e=>t('pface',e,face(e,frName(e)),frName(e),(pinFresh(e)?'✓ ':'')+rkName(e))).join('')}${q?'':fbTiles(inG,dis)}`;
  return `${q&&!show.length?'<p class="sub">No one by that name.</p>':''}${faces?`<div class="${open?'ptiles':'ptrow'}">${faces}</div>`:''}
  ${q?'':`<div class="ptk"><button data-a="pbot" ${dis}>${ICB}Bot</button><button data-a="pguest" ${dis}>${ICG}Guest</button><button data-a="pnew" ${dis}>${ICE}By email</button></div>`}`}
const ICS='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/></svg>',ICG='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/></svg>',ICE='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M4 8l8 6 8-6"/></svg>';
const ICB='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4M9 13h.01M15 13h.01M9.5 16h5"/></svg>';
function vPick(){const s=S.setup,gid=gameId(),k=GAMES[gid].kind,teams=s.mode==='teams',koth=gid==='koth',n=teams?4:s.players.length,ks=spotKeys(),many=friendList().length+(P.recent||[]).length>8;
  const need=koth&&n!==3?'King of the Hill needs exactly 3 players.':(gid==='killer'||s.series)&&!teams&&n<2?`${gName(s)} needs at least 2 players.`:'';
  const spots=teams?s.teams.map((t,ti)=>`<div class="team"><input type="text" class="tname" id="tn${ti}" data-tn="${ti}" value="${esc(t.name)}" maxlength="20" aria-label="Team ${ti+1} name">${ks.filter(x=>x.startsWith(`t:${ti}:`)).map((x,j)=>spotRow(x,j+1)).join('')}</div>`).join(''):ks.map((x,i)=>spotRow(x,i+1)).join('');
  const f=s.fmt||'bo',len=koth?seg('kpts',s.kpts||2,[[2,'First to 2'],[3,'First to 3'],[5,'First to 5']],'segf'):(s.series||isMatchKind(k))&&f==='bo'?`<div class="lgr"><p class="lbl">${s.series?'Each game, best of':'Best of'}</p>${seg('legs',s.legs,[[1,'1'],[3,'3'],[5,'5'],[7,'7']],'segf')}</div>`:'';
  return `<div class="setup play2 pick"><div class="shead pkh"><button class="back pgb" data-a="pstep" data-v="2" aria-label="Back to games">←</button><h1 class="h">${esc(gName(s))}</h1>${koth?'<span class="sub">3 players</span>':seg('mode',teams?'teams':'single',[['single','Singles'],['teams','Teams']],'segf pkm')}</div>
  <section class="spots${teams?' teams':''}">${spots}${orderOn()?'<p class="note pupn">Throwing order. Tap a number to move someone up.</p>':''}</section>
  <section class="scard ptc"><div class="pch"><h2>Tap to add</h2>${many?`<button class="pfind" data-a="pall" aria-expanded="${!!S.pall}">${S.pall?'Close':ICS+'Find'}</button>`:''}</div>${many&&S.pall?`<input type="search" class="fsearch" data-pq="1" value="${esc(S.pq||'')}" placeholder="Search players" aria-label="Search players" autocomplete="off">`:''}<div id="ptiles">${pickTiles()}</div></section>
  <section class="scard gset">${len}${ratedRow(s)}<button class="lrow gear" data-a="sheet" aria-expanded="${!!S.sheet}"><span><b>Match settings</b><small>${esc(optList(s).join(' · '))}</small></span><em>Change</em></button></section>
  ${S.err||need?`<p class="err" role="alert">${esc(S.err||need)}</p>`:''}</div>${S.psheet?psSheet():''}
  <div class="startbar"><div class="sum"><b>${esc(gName(s))}${isRatedSet(s)?' · Rated':''}</b><span>${esc(vsLine(s))}</span></div><button class="btn" data-a="start" ${need?'disabled':''}>${!teams&&n===1?'Start solo':'Start'}</button></div>
  ${S.sheet?sheet():''}`}
const isRatedSet=s=>!ratedWhy(s)&&s.rated!==false;
// Rated, on or off, right on the players page. When it can't be, it says why. Party games never are, so they don't ask
function ratedRow(s){if(!s.series&&!isMatchKind(GAMES[s.game].kind)||gameId()==='koth')return '';const why=ratedWhy(s),on=isRatedSet(s);
  return `<button class="lrow rtd" data-a="rated" data-v="${!on}" role="switch" aria-checked="${on}" ${why?'disabled':''}><span><b>Rated</b><small>${why||(on?'Counts toward your rating':'Just for fun, stats still count')}</small></span><span class="rt-sw" aria-hidden="true"><i></i></span></button>`}

/* ----- the match menu: ending a game is one tap, rated games still ask who forfeits ----- */
function gStarted(m){return !!(m.acts&&m.acts.some(a=>a.t!=='kk'&&a.t!=='st'))||m.legNo>1||(m.td||[]).length>0||(m.tlog||[]).length>0||(m.st||[]).some(s=>s.darts||s.cd)}
function mustForfeit(m){return isRated(m)&&gStarted(m)}
function endGame(next){const m=S.match,drill=!!m.drill||m.kind==='bobs';stopBot();S.match=null;U=[];S.pause=false;S.pnext=null;S.ask=null;S.edit=null;S.choose=null;S.coin=null;S.rules=false;S.entry='';S.err='';
  if(next==='players'){S.setup=setupFrom(m);S.pstep=1;S.view='setup'}else if(next==='restart'){S.setup=setupFrom(m);const c=cfgFrom(m,m.series?'501':m.game,m.series?newSeries(m.players.length,m.series.legs):null,undefined);delete c.starter;begin(newMatch(c,m.sample));return}
  else if(drill)S.view=m.comp?'battles':'train';else{S.view='setup';S.pstep=2}
  render();try{scrollTo(0,0)}catch(e){}if(!next||next==='end')flashT(drill?'Drill ended':'Game ended')}
Object.assign(H,{
  pface(e){const [k,added]=nextSpot();if(!k)return;S.pq='';S.err='';S.psheet={key:k,step:'email',email:'',added};if(e===ME_EMAIL){H.psme();return}H.psrecent(e)},
  pbot(){const [k]=nextSpot();if(k)H.tbot(k)},
  pguest(){const [k,added]=nextSpot();if(!k)return;S.psheet={key:k,step:'guest',name:'',added,direct:1};render()},
  pnew(){const [k,added]=nextSpot();if(!k)return;S.psheet={key:k,step:'email',email:'',only:1,added};render();const i=document.getElementById('ps_email');if(i)i.focus({preventScroll:true})},
  pup(v){const s=S.setup,i=+v,n=s.players.length,j=i?i-1:n-1,mv=L=>{const x=L.splice(i,1)[0];L.splice(j,0,x)};while(s.pbot.length<n)s.pbot.push(null);while(s.pemail.length<n)s.pemail.push('');[s.players,s.pbot,s.pemail].forEach(mv);if(s.hcv&&s.hcv.length===n)mv(s.hcv);S.err='';render()},
  pall(){S.pall=S.pall?0:1;S.pq='';render()},
  pclr(k){const g=slotGet(S.setup,k);g.bots[g.i]=null;g.em[g.i]='';g.arr[g.i]='';g.arr[g.i]=freeName(S.setup,slotNo(g));render()},
  chglast(){S.psheet=null;S.setup=lastSetup();S.pstep=1;S.view='setup';S.sheet=false;frLoad();S.err='';render();try{scrollTo(0,0)}catch(e){}},
  chgp(){const m=S.match;if(!m)return;count('feature:change-players');if(m.over||!mustForfeit(m)){endGame('players');return}S.pnext='players';S.pause='confirm';render()},
  endg(){const m=S.match;if(!mustForfeit(m)){endGame('end');return}S.pnext='end';S.pause='confirm';render()},
  restart(){const m=S.match;if(!m)return;if(!mustForfeit(m)){endGame('restart');return}S.pnext='restart';S.pause='confirm';render()},
  // Two sides, no accounts: nothing is saved anywhere
  homeaway(){const s=S.setup,g=gameId();count('feature:home-away');const c={...clone(s),mode:'single',game:g,players:['Home','Away'],pemail:['',''],pbot:[null,null],rated:false,hc:false,legs:isMatchKind(GAMES[g].kind)||s.series?s.legs:1};if(s.series)c.sr=newSeries(2,s.legs);const m=newMatch(c);m.untracked=1;m.cfg.untracked=1;S.sheet=false;S.err='';begin(m)}
});
document.addEventListener('input',e=>{const t=e.target;if(t.matches&&t.matches('[data-pq]')){S.pq=t.value;const l=document.getElementById('ptiles');if(l){l.innerHTML=pickTiles();oldFix()}}});
