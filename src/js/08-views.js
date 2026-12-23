function vGame(){
  const m=S.match;
  if(!m)return `<div class="empty"><h1 class="h">No game running</h1><button class="btn" data-a="view" data-v="setup">Set up a game</button></div>`;
  const meta=[];
  if(m.series)meta.push(`Chicago best of 3 · game ${m.series.n+1}`);
  {const f=fmtMeta(m);if(f)meta.push(f)}
  if(m.drill)meta.length=0;else meta.push(isRated(m)?'Rated':'Casual');
  if(m.hc)meta.push('Handicap · unrated');else if(m.custom)meta.push('Custom start · unrated');
  if(m.kind==='x01')meta.push((m.din?'Double in':'Single in')+' · Double out');
  if(m.kind==='bobs')meta.push('Training');
  if(m.members.some(x=>x.length>1)&&!m.koth)meta.push('Teams');
  if(m.over&&!S.choose&&!S.review)return `<div class="endwrap">${serStrip(m)}${endScreen(m)}</div>`;
  const right=S.choose?choosePanel(m):m.pending==='koth'?kothPanel(m):m.pending==='coin'?coinPanel(m):m.over?`<div class="pad"><p class="lbl" style="margin:0">Final board</p><button class="btn" data-a="review" data-v="0">Back to results</button></div>`:pad(m);
  const crLive=m.kind==='cricket'&&!m.over&&!m.pending&&!S.choose;
  const dcLive=m.kind==='x01'&&!m.over&&!m.pending&&!S.choose;
  const pre=m.pending==='coin'||!!S.choose;
  return `<div class="game${pre?' pre':''}"><div class="top"><h1>${mTitle(m)}</h1><span class="meta">${meta.join(' · ')}</span><button class="ibtn" data-a="rules" aria-label="How to play">i</button>${!m.over?'<button class="pausebtn" data-a="pause" aria-label="Match menu"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>Menu</button>':''}${m.sample?'<span class="sample">Sample 2v2 match with made-up players and a bot partner on Flights. Tap New game to start your own.</span>':''}</div>
  ${serStrip(m)}
  ${(()=>{const t=m.msg||(m.drill?.k==='gate'&&!m.drill.done?`Round ${m.drill.ti+1}: hit 3 marks on ${nm(m.drill.ti)} this turn.`:m.drill?.k==='sit'&&!m.over&&m.drill.cur?`You started down ${m.drill.cur.cp[0]}–${m.drill.cur.cp[1]}. Win it from here.`:m.drill?.k==='pz'&&!m.drill.fail&&m.drill.cur?`You trail ${m.drill.cur.cp[0]}–${m.drill.cur.cp[1]}. Take the lead this turn.`:crLeadMsg(m));return `<div class="msg${t?'':' empty'}" role="status">${t?esc(t):'&nbsp;'}</div>`})()}
  ${pre?`<div class="vsline">${m.players.map(n=>`<b>${esc(fn(m,n))}</b>`).join('<i>vs</i>')}</div>`:''}${crLive?`${m.drill?drillPanel(m):''}<div class="crw${m.players.length===1?' solo':m.players.length>2?' wide n'+m.players.length:''}">${crBoard(m)}</div>`:dcLive?`<div class="dcw">${dcBoard(m)}</div>`:`<div class="gbd${m.players.length>2?" many n"+m.players.length:""}">${board(m)}</div><div class="grt">${right}</div>`}</div>${S.pause?pauseSheet(m):''}${m.kind==='cricket'&&!m.over&&!m.pending&&!m.drill&&P.crAuto===undefined&&m.bots.some(b=>b.some(x=>!x))?crAskSheet():''}${S.rules?rulesSheet(m):''}${m.legcard&&!m.over?legCard(m):''}${m.coachMsg&&!m.over&&!m.pending&&!S.choose?`<button class="coachtip" data-a="coachx"><b>Tip</b> ${esc(m.coachMsg)}<small>Tap to close</small></button>`:''}`;
}
function seg(act,cur,opts,cls){return `<div class="${cls||'seg'}" role="group">${opts.map(([v,l])=>`<button data-a="${act}" data-v="${v}" aria-pressed="${String(cur)===String(v)}">${l}</button>`).join('')}</div>`}
function allNames(s){return s.mode==='teams'?s.teams.flatMap(t=>t.members):s.players}
const GEAR='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
function optList(s){
  const gid=s.series?'501':s.game,k=GAMES[gid].kind,a=[];
  if(gid==='koth'){a.push(`First to ${s.kpts||3} points`,`Challengers ${s.kst||501} · King ${(s.kst||501)+100}`)}
  else if(s.series||isMatchKind(k)){const f=s.fmt||'bo';a.push(f==='sets'?`First to ${s.sets||2} sets`:f==='ft'?`First to ${s.legs}`:s.legs===1?'Single leg':`Best of ${s.legs} legs`)}
  if(!s.series&&k==='x01'&&s.cstart>1&&gid!=='koth')a.push('Start '+s.cstart);
  if(!s.series&&s.hc&&isMatchKind(k))a.push('Handicap');
  a.unshift(!ratedWhy(s)&&s.rated!==false?'Rated':'Casual');
  if(s.series||k==='x01')a.push((s.din?'Double in':'Single in')+' · Double out');
  if(!s.series&&k==='killer')a.push('3 lives each');
  if(!s.series&&k==='bobs')a.push('Start on 27 · D1 to Bull');
  const bots=s.mode==='teams'?s.teams.flatMap(t=>t.bots||[]).filter(Boolean).length:(s.pbot||[]).filter(Boolean).length;
  if(bots)a.push(bots===1?'1 bot':bots+' bots');
  return a;
}
function sheet(){
  const s=S.setup,gid=s.series?'501':s.game,k=GAMES[gid].kind;
  const opt=(t,body,note)=>`<div class="opt"><p class="lbl">${t}</p>${body}${note?`<p class="note">${note}</p>`:''}</div>`;
  let o='';
  if(gid==='koth')o+=opt('Points to win',seg('kpts',s.kpts||3,[[2,'First to 2'],[3,'First to 3'],[5,'First to 5']],'segf'),'Only the King scores: a point for every leg they win.')+opt('Challengers start on',seg('kst',s.kst||501,[[301,'301'],[501,'501'],[701,'701']],'segf'),`The King starts 100 higher, on ${(s.kst||501)+100}.`)+opt('Rules','','Exactly 3 players. Everyone shoots for the bull: closest is King. The other two team up and share one score. Turns go King, Challenger 1, King, Challenger 2, and so on. King checks out first: King gets a point and keeps the hill. Challengers check out first: the two Challengers shoot for the bull and the closest becomes the new King. First to the points target wins.');
  if(gid!=='koth'&&(s.series||isMatchKind(k))){const f=s.fmt||'bo';
    o+=opt(s.series?'Match length per game':'Match length',seg('fmt',f,[['bo','Best of'],['ft','First to'],['sets','Sets']],'segf')
      +(f==='bo'?seg('legs',s.legs,[[1,'1 leg'],[3,'Best of 3'],[5,'Best of 5'],[7,'Best of 7']],'segf four')
       :f==='ft'?seg('legs',s.legs,[[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6'],[7,'7']],'segf')
       :`<p class="lbl" style="margin:8px 0 4px">First to</p>${seg('sets',s.sets||2,[[2,'2 sets'],[3,'3 sets'],[4,'4 sets']],'segf')}<p class="lbl" style="margin:8px 0 4px">Each set</p>${seg('legs',[3,5].includes(s.legs)?s.legs:3,[[3,'Best of 3 legs'],[5,'Best of 5 legs']],'segf')}`)
      +((f==='sets'||s.legs>1)?`<p class="lbl" style="margin:8px 0 4px">${f==='sets'?'Deciding set':'Deciding leg'}</p>${seg('wb2',s.wb2?'on':'off',[['off','Normal'],['on','Win by two']],'segf')}<p class="note">${s.wb2?'Must win by 2 legs; sudden death after 2 extra legs.':''}</p>`:''),
      f==='ft'?`First to ${s.legs} leg${s.legs>1?'s':''} wins.`:'');}
  if(s.series||k==='x01')o+=opt(s.series?'501 start':'Start',seg('din',!!s.din,[[false,'Single in'],[true,'Double in']],'segf'),'Every 01 game finishes on a double.');
  if(!s.series&&k==='x01'&&gid!=='koth')o+=opt('Starting score',seg('cs',s.cstart>1?'c':'std',[['std',String(GAMES[gid].start)],['c','Custom']],'segf')+(s.cstart>1?`<input type="number" id="cstart" data-cs="1" inputmode="numeric" min="2" max="9999" value="${s.cstart}" aria-label="Custom starting score" style="margin-top:8px">`:''),s.cstart>1?'Custom starting scores are casual (unrated).':'');
  if(!s.series&&isMatchKind(k)&&s.mode!=='teams'&&s.players.length===2){
    const v=s.hcv||[0,0];
    o+=opt('Handicap',seg('hc',!!s.hc,[[false,'Off'],[true,'On']],'segf')+(s.hc?`<div class="hcrow">${s.players.map((n,i)=>`<label><span>${esc(n)}</span><input type="number" id="hc${i}" data-hc="${i}" inputmode="numeric" min="0" max="400" value="${v[i]||0}"></label>`).join('')}</div>`:''),s.hc?`Suggested from ratings: ${k==='x01'?'points taken off the start':'points to start with'}. Adjust as you like. Handicap matches are unrated.`:'Gives the weaker player a head start, suggested from ratings.');
  }
  if(!s.series&&k==='killer')o+=opt('Rules','','Each side gets a random number from the app and 3 lives. Hit your own double to become a Killer, then hit other sides\' doubles to take their lives. Last side standing wins.');
  if(!s.series&&k==='bobs')o+=opt('Rules','','Start on 27 points. Each round, throw three darts at one double, from D1 up to D20 and then the bull. Every hit adds the double\'s value. Miss all three and you lose that value. Drop to zero or below and you\'re out. Placeholder until your own training games are designed.');
  if(s.series)o+=opt('Series','','Game 1 is 501 and game 2 is Cricket. If it\'s tied 1–1 you pick game 3. A coin toss or closest to the bull decides who throws first in game 1, the first throw alternates for game 2, and game 3 can alternate, use a coin toss or go to the bull.');
  if(s.series||k==='x01')o+=opt('Checkout suggestions',seg('cohint',S.coHint!==false,[[true,'On'],[false,'Off']],'segf'),'Shows the best route under a player\'s score when they\'re on a finish. Routes are picked so a treble that lands in the single still leaves a finish.');
  o+=opt('Bot speed',seg('speed',S.speed||'med',[['slow','Slow'],['med','Medium'],['fast','Fast']],'segf'),'How quickly bots throw each dart.');
  o+=opt('Bots','','Tap Bot next to any player to make that slot a bot, then set its level. Level 1 averages about 20 (0.80 MPR) and Level 10 about 100 (4.00 MPR). Levels 1–3 close numbers in order, 4–6 never fall behind on points, and 7–10 play advanced strategy: score first, take the lead, then cover. Use one for a solo match, a partner in 2v2, or make a whole team bots.');
  return `<div class="scrim" data-a="sheetx"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="sh-t">${s.series?'Chicago series':GAMES[gid].name} settings</h2><button class="k q done" data-a="sheetx">Done</button></div>${o}</div>`;
}
function miniBadge(e){const ac=P.accounts[e],pr=P.profiles[e]||{};const r1=pr.r01!=null?`${rkOf(pr.r01)} · ${pr.r01}`:pr.r01pl?`Placement ${pr.r01pl.g}/5`:'Unrated',r2=pr.rcr!=null?`${rkOf(pr.rcr)} · ${pr.rcr}`:pr.rcrpl?`Placement ${pr.rcrpl.g}/5`:'Unrated';
  return `<div class="mini"><span class="pcrest">${crestSvg(ac.crest||'shield')}</span><div><p class="mn">${esc(ac.name)}</p><p class="sub">No. ${String(ac.no||0).padStart(4,'0')}${(ac.no||999)<=100?' · Founding Member':''}</p></div><div class="mr"><span>01</span><b>${esc(r1)}</b><span>Cricket</span><b>${esc(r2)}</b></div></div>`}
function psSheet(){
  const ps=S.psheet;let body;
  if(ps.step==='email')body=`<h2 id="ps-t">Find a player</h2><p class="sub">Type their email and press Enter.</p>${(()=>{const s=S.setup,inG=new Set((s.mode==='teams'?s.teams.flatMap(t=>t.emails||[]):(s.pemail||[])).filter(Boolean));const R=(P.recent||[]).filter(e=>P.accounts[e]&&e!==ME_EMAIL&&!inG.has(e)).slice(0,8);return R.length?`<p class="lbl" style="margin:0 0 6px">Recent players</p><div class="chips rec">${R.map(e=>`<button class="chip" data-a="psrecent" data-v="${esc(e)}">${esc(P.accounts[e].name)}${Date.now()-((P.pinOk||{})[e]||0)<72e5?' ✓':''}</button>`).join('')}</div><p class="lbl" style="margin:12px 0 6px">Or find by email</p>`:''})()}<input type="email" id="ps_email" data-ps="email" value="${esc(ps.email||'')}" placeholder="name@email.com" autocomplete="off" inputmode="email" enterkeyhint="search">${ps.err?`<p class="err">${esc(ps.err)}</p>`:''}<div class="pzb"><button class="btn" data-a="psfind">Find player</button><button class="btn alt" data-a="psguest">Play as a guest (no stats)</button></div>`;
  else if(ps.step==='found')body=`<h2 id="ps-t">Is this you?</h2>${miniBadge(ps.email)}<div class="pzb"><button class="btn" data-a="pssend">Yes, that's me</button><button class="btn alt" data-a="psback">No, use a different email</button></div><p class="note">Next, they enter their 4-digit PIN.</p>`;
  else if(ps.step==='new')body=`<h2 id="ps-t">New to Ton+ Society</h2><p class="sub">No member uses ${esc(ps.email)} yet. Add a name to create their profile.</p><input type="text" id="ps_name" data-ps="name" value="${esc(ps.name||'')}" maxlength="16" placeholder="Name">${ps.err?`<p class="err">${esc(ps.err)}</p>`:''}<div class="pzb"><button class="btn" data-a="pssend">Next: create a PIN</button><button class="btn alt" data-a="psback">Use a different email</button></div>`;
  else if(ps.step==='pin'||ps.step==='pin1'||ps.step==='pin2'){
    const ttl=ps.step==='pin'?`Enter ${esc(P.accounts[ps.email].name)}'s PIN`:ps.step==='pin1'?'Create a 4-digit PIN':'Enter it again';
    const sub=ps.step==='pin'?'Only they should know it.':ps.step==='pin1'?`${esc(ps.name)} uses this PIN to confirm it's them, on any device.`:'Just to be sure.';
    const locked=ps.step==='pin'&&(ps.tries||0)>=5;
    body=`<h2 id="ps-t">${ttl}</h2><p class="sub">${sub}</p><div class="pdots" aria-label="${(ps.pin||'').length} of 4 digits entered">${[0,1,2,3].map(i=>`<i class="${i<(ps.pin||'').length?'f':''}"></i>`).join('')}</div>${ps.err?`<p class="err" role="alert">${esc(ps.err)}</p>`:''}
    ${locked?`<p class="sub">Too many wrong tries. They can reset their PIN by email, or play as a guest for now.</p><div class="pzb"><button class="btn alt" data-a="psguest">Play as a guest</button><button class="btn alt" data-a="psback">Use a different email</button></div>`
    :`<div class="ppad">${['1','2','3','4','5','6','7','8','9','','0','del'].map(k=>k?`<button class="k" data-a="pinkey" data-v="${k}" ${k==='del'?'aria-label="Delete digit"':''}>${k==='del'?'Del':k}</button>`:'<span></span>').join('')}</div>
    <div class="row">${ps.step==='pin'?'<button class="k q" data-a="psforgot">Forgot PIN</button>':''}<button class="k q" data-a="psback">Back</button></div>`}
    ${ps.step==='pin'?`<p class="snote">Sample members: Rosa 2580 · Dev 1111. Your own PIN is the one you created.</p>`:''}`;
  }
  else if(ps.step==='forgot')body=`<h2 id="ps-t">Reset PIN</h2><p class="sub">On their own phone: open Ton+, tap Sign in, then "Forgot your PIN?". A code is emailed to ${esc(ps.email)}.</p><div class="pzb"><button class="btn alt" data-a="psguest">Play as a guest for now</button><button class="btn alt" data-a="psback">Back</button></div>`;
  else body=`<h2 id="ps-t">Guest player</h2><p class="sub">Guests can play, but nothing is saved and the match is casual.</p><input type="text" id="ps_name" data-ps="name" value="${esc(ps.name||'')}" maxlength="16" placeholder="Guest name"><div class="pzb"><button class="btn" data-a="psguestok">Add guest</button><button class="btn alt" data-a="psback">Add an email instead</button></div>`;
  return `<div class="scrim" data-a="psclose"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="ps-t" tabindex="-1"><div class="grab"></div>${body}</div>`;
}
function slotStatus(email){const e=(email||'').trim().toLowerCase();return !e?'guest':P.accounts[e]?'found':validEmail(e)?'new':'typing'}
function slotRow(key,label,name,lvl,removable,num,email){
  const id=key.replace(/:/g,'_');
  let field;
  if(lvl)field=`<div class="botsel"><button class="x" data-a="blv" data-v="${key}:-1" aria-label="Lower bot level" ${lvl===11?'disabled':''}>−</button><span>${btOf(lvl)} · L${LV(lvl)}<small>${Math.round(avgOf(lvl))} avg · ${MPRL(lvl)} MPR</small></span><button class="x" data-a="blv" data-v="${key}:1" aria-label="Raise bot level" ${lvl>=10?'disabled':''}>+</button></div>`;
  else{
    const e=(email||'').trim().toLowerCase(),ac=P.accounts[e],pr=P.profiles[e];
    const rk=pr&&pr.r01!=null?`01 ${rkOf(pr.r01)} · ${pr.r01}`:pr&&pr.r01pl?`Placement ${pr.r01pl.g} of 5`:'Not rated yet';
    field=ac?`<button class="pslot ok" data-a="psopen" data-v="${key}"><span class="pcrest">${crestSvg(ac.crest||'shield')}</span><span><b>${esc(ac.name)}</b><small>✓ Confirmed · ${ac.pending?'email link sent · ':''}${esc(rk)}</small></span></button>`
      :`<button class="pslot" data-a="psopen" data-v="${key}"><span class="pcrest guest">?</span><span><b>${esc(name)}</b><small>Guest · tap to add an email for stats</small></span></button>`;
  }
  return `<div class="prow">${num?`<span class="pn">${num}</span>`:''}${field}<button class="pill" data-a="tbot" data-v="${key}" aria-pressed="${!!lvl}">Bot</button>${removable?`<button class="x" data-a="rmp" data-v="${key.split(':')[1]}" aria-label="Remove ${label}">✕</button>`:''}</div>`;
}
function hcSuggest(s){
  const k=GAMES[s.series?'501':s.game].kind,key=k==='cricket'?'rcr':'r01';
  const r=s.players.map((n,i)=>{const l=(s.pbot||[])[i];return l?(k==='cricket'?Math.round(600+375*avgOf(l)/25):600+15*avgOf(l)):(P.profiles[((s.pemail||[])[i]||'').toLowerCase()]?.[key]??1000)});
  const d=Math.abs(r[0]-r[1]),spot=k==='cricket'?Math.round(d/10/5)*5:Math.min(300,Math.round(d/3/5)*5),out=[0,0];
  if(d)out[r[0]<r[1]?0:1]=spot;return out;
}
function ratedWhy(s){
  const gid=s.series?'501':s.game,k=GAMES[gid].kind;
  if(s.mode==='teams')return'2v2 games are casual';
  if(s.players.length!==2)return'Only 1v1 games are rated';
  if(s.players.some((n,i)=>!(s.pbot||[])[i]&&!validEmail((s.pemail||[])[i])))return'Players without an email play casual';
  if(!s.series&&!isMatchKind(k))return GAMES[gid].name+' is casual';
  if(!s.series&&k==='x01'&&s.cstart>1)return'Custom starting scores are casual';
  if(!s.series&&s.hc)return'Handicap games are casual';
  return'';
}
const GART={
  x01:n=>`<svg viewBox="0 0 120 70" aria-hidden="true"><text x="60" y="56" text-anchor="middle" class="gnum">${n}</text></svg>`,
  cricket:()=>`<svg viewBox="0 0 120 70" aria-hidden="true" class="gln"><path d="M20 56 L40 14"/><path d="M52 18 L76 52 M76 18 L52 52"/><circle cx="100" cy="35" r="17"/><path d="M89 24 L111 46 M111 24 L89 46"/></svg>`,
  killer:()=>`<svg viewBox="0 0 120 70" aria-hidden="true" class="gln"><circle cx="60" cy="35" r="24"/><circle cx="60" cy="35" r="11"/><path d="M60 3 V20 M60 50 V67 M28 35 H45 M75 35 H92"/><circle cx="60" cy="35" r="2.5" class="gdot"/></svg>`,
  koth:()=>`<svg viewBox="0 0 120 70" aria-hidden="true" class="gln"><path d="M30 54 L24 20 L44 36 L60 12 L76 36 L96 20 L90 54 Z"/><path d="M32 62 H88"/><circle cx="60" cy="12" r="3" class="gdot"/><circle cx="24" cy="20" r="3" class="gdot"/><circle cx="96" cy="20" r="3" class="gdot"/></svg>`,
  chicago:()=>`<svg viewBox="0 0 120 70" aria-hidden="true"><g class="gchip"><rect x="10" y="16" width="30" height="38" rx="7"/><rect x="45" y="16" width="30" height="38" rx="7"/><rect x="80" y="16" width="30" height="38" rx="7"/></g><text x="25" y="44" text-anchor="middle" class="gsm">501</text><text x="60" y="44" text-anchor="middle" class="gsm">CR</text><text x="95" y="44" text-anchor="middle" class="gsm">?</text></svg>`};
const GGROUPS=[['Match play','The classics',[['501','x01','1–4 players'],['301','x01','1–4 players'],['cricket','cricket','1–4 players'],['chicago','chicago','Best of 3 · 2 sides']]],['Party games','For a group at the board',[['killer','killer','2+ players'],['koth','koth','Exactly 3']]]];
function vSetup(){
  const s=S.setup,gid=s.series?'501':s.game,open=S.pstep===1,la=P.last;
  const names=allNames(s);
  const head=`<div class="shead"><h1 class="h">Play</h1><button class="gear glab" data-a="sheet" aria-label="Game settings" aria-expanded="${!!S.sheet}">${GEAR}<span>Game settings</span></button></div>`;
  const again=la?`<button class="pagain" data-a="again"><span class="pa1">Play again</span><b>${esc(la.series?'Chicago series':GAMES[la.game]?.name||'')}</b><small>${esc(allNames(la).join(' vs '))}</small><i aria-hidden="true">▶</i></button>`:'';
  const people=s.mode==='teams'
    ?`<div class="teams">${s.teams.map((t,ti)=>`<div class="team"><input type="text" class="tname" id="tn${ti}" data-tn="${ti}" value="${esc(t.name)}" maxlength="20" aria-label="Team ${ti+1} name">${t.members.map((n,j)=>slotRow(`t:${ti}:${j}`,`Team ${ti+1} player ${j+1}`,n,(t.bots||[])[j],false,0,(t.emails||[])[j])).join('')}</div>`).join('')}</div><p class="note">Teammates alternate turns: Team 1 player 1, Team 2 player 1, Team 1 player 2, Team 2 player 2.</p>`
    :`<div class="plist">${s.players.map((n,i)=>slotRow(`s:${i}`,`Player ${i+1}`,n,(s.pbot||[])[i],s.players.length>1,i+1,(s.pemail||[])[i])).join('')}</div>${s.players.length<4?'<button class="addp" data-a="addp">Add player or guest</button>':''}`;
  const chips=names.map((n,i)=>{const bot=s.mode==='teams'?null:(s.pbot||[])[i];return `<span class="pchip">${esc(n)}${bot?' <small>Bot</small>':''}</span>`}).join(s.mode==='teams'?'':'<i>vs</i>');
  const pcard=`<section class="scard${open?' open':''}"><div class="pch"><h2>Players</h2>${open?'<button class="btn sm" data-a="pstep" data-v="2">Done</button>':'<button class="btn sm alt" data-a="pstep" data-v="1">Change</button>'}</div>
    ${open?`${seg('mode',s.mode,[['single','Singles'],['teams','Teams 2v2']],'segf')}${people}<p class="note">Tap a player to add them by email.</p>`:`<button class="pchips" data-a="pstep" data-v="1" aria-label="Change players">${s.mode==='teams'?s.teams.map(t=>`<span class="pchip">${esc(t.name)}</span>`).join('<i>vs</i>'):chips}</button>`}</section>`;
  const card=(id,art,tag)=>{const on=id==='chicago'?!!s.series:!s.series&&s.game===id,g=id==='chicago'?{name:'Chicago',blurb:'501, then Cricket, then your pick'}:GAMES[id];
    const warn=id==='koth'&&on&&(s.mode==='teams'||s.players.length!==3)?'<em class="gwarn">Needs exactly 3 players</em>':'';
    return `<button class="gcard g-${art}" data-a="pgame" data-v="${id}" aria-pressed="${on}"><span class="gart">${GART[art](g.name)}</span><span class="gtx"><b>${esc(g.name)}</b><span>${esc(g.blurb)}</span><small>${tag}</small>${warn}</span>${on?'<i class="gok" aria-hidden="true">✓</i>':''}</button>`};
  const groups=GGROUPS.map(([t,sub,list])=>`<section class="ggrp"><div class="ggh"><h2>${t}</h2><span>${sub}</span></div><div class="grow n${list.length}">${list.map(x=>card(...x)).join('')}</div></section>`).join('');
  const rated=(()=>{const why=ratedWhy(s),on=!why&&s.rated!==false;
    const ic=on?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5" class="ck"/></svg>':why?'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9.5h.01M15 9.5h.01" class="ck"/></svg>';
    const sub=why?esc(why):on?'Counts toward your rating and rank. Quitting counts as a loss.':'Just for fun: stats still count, your rating stays put.';
    return `<button class="ratedtog${on?' on':''}${why?' locked':''}" data-a="rated" data-v="${!on}" ${why?'disabled':''} role="switch" aria-checked="${on}"><span class="rt-ic">${ic}</span><span class="rt-tx"><b>${on?'Rated match':'Casual match'}</b><small>${sub}</small></span><span class="rt-sw" aria-hidden="true"><i></i></span></button>`})();
  return `<div class="setup play2">${head}${again}${pcard}${groups}${rated}
  ${S.err?`<p class="err" role="alert">${esc(S.err)}</p>`:''}
  </div>${S.psheet?psSheet():''}
  <div class="startbar"><div class="sum"><b>${s.series?'Chicago best of 3':GAMES[gid].name}</b><span>${optList(s).join(' · ')}</span></div><button class="btn" data-a="start">Start</button></div>
  ${S.sheet?sheet():''}`;
}
function vPlayers(){
  const names=Object.keys(P.profiles);
  const card=n=>{const p=P.profiles[n];
    const st=[[p.games,'Games'],[p.games?Math.round(p.wins/p.games*100)+'%':'–','Win rate'],[p.xDarts?(p.xPts/p.xDarts*3).toFixed(1):'–','X01 avg'],[p.bestAvg||'–','Best avg'],[p.cDarts?(p.cMarks/p.cDarts*3).toFixed(2):'–','Cricket MPR'],[p.bob27??'–',"Bob's 27 best"]];
    return `<div class="card"><div class="nm"><span>${esc(n)}</span><span class="sub">${p.t180} × 180 · best out ${p.hiOut||'–'}</span></div><div class="stats">${st.map(([v,l])=>`<div><b>${esc(v)}</b><span>${l}</span></div>`).join('')}</div><button class="k q" data-a="delp" data-v="${esc(n)}">Remove player</button></div>`};
  return `<section class="s"><h1 class="h">Players</h1><p class="note">Saved in this browser only. Sign-up and cloud history come with the full build.</p></section>
  <section class="s">${names.length?`<div class="pcards">${names.map(card).join('')}</div>`:'<p class="sub">No saved players yet. Finish a game and everyone in it shows up here with their stats.</p>'}</section>
  <section class="s"><h2>Recent games</h2>${P.log.length?`<div class="scroll res"><table class="stack"><thead><tr><th>Date</th><th>Game</th><th>Winner</th><th>Stats</th></tr></thead><tbody>${P.log.map(l=>`<tr><td>${esc(l.d)}</td><td>${esc(l.g)}</td><td>${esc(l.w)}</td><td>${esc(l.s)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="sub">No finished games yet.</p>'}</section>`;
}
/* ---------- hub screens (sample numbers until real match data exists) ---------- */
let ME=P.me?.name||'You';
function ME_S(){const p=prof(ME_EMAIL),s={...SAMPLE};
  s.rating=p.r01??1000;s.crating=p.rcr??1000;s.avg=p.xDarts?(p.xPts/p.xDarts*3).toFixed(2):'–';s.mpr=p.cDarts?(p.cMarks/p.cDarts*3).toFixed(2):'–';s.avgD=0;s.mprD=0;
  s.streak=P.streak||0;s.freezes=P.freezes||0;s.today=0;s.davg='–';s.f9='–';s.co='–';s.t100=p.t100||0;s.t140=p.t140||0;s.t180=p.t180||0;s.hist=(p.r01h&&p.r01h.length>1)?p.r01h:[1000,s.rating];s.crHit=CR.map(n=>[n,0]);s.real=true;return s}
const SAMPLE={rating:1384,crating:1466,avg:52.4,avgD:2.1,mpr:2.31,mprD:0.12,davg:44.8,f9:58.9,co:31,t100:34,t140:9,t180:2,streak:6,today:45,freezes:2,
  hist:[1000,1032,1061,1049,1098,1140,1126,1185,1210,1236,1229,1262,1301,1288,1322,1349,1340,1371,1384],
  crHit:[[20,38],[19,34],[18,29],[17,31],[16,27],[15,30],[25,14]]};
const RANKS=[[0,'Guest'],[1000,'Member'],[1200,'Regular'],[1500,'Captain'],[1800,'Chairman']];
const rankOf=r=>RANKS.filter(x=>r>=x[0]).pop()[1];
const nextRank=r=>RANKS.find(x=>x[0]>r);
const lvlFor=r=>lvOfAvg((r-600)/15);
const FOCUS={doubles:'Doubles',scoring:'Scoring',cricket:'Cricket',finishing:'Checkouts'};
const COACH={doubles:"Doubles took the night off last week. Twenty minutes on them should remind them who's in charge.",scoring:"Your scoring's steady. Let's see if we can make it boring in a good way: more tons, fewer 26s.",cricket:"Cricket MPR up 0.12 this month. Quietly impressive. Let's keep it quiet and keep it climbing.",finishing:"You're leaving finishes on the table. Tonight we pick them up."};
const DR={loose:["Loosen up","Throw at anything, 3–5 min",3],dbl:["Doubles practice","Pick a double or cycle the common ones",10],sit:["Situational Cricket","Win from mid-game vs a bot",8],gate:["Three-mark game","3 marks a turn, 20 to Bull",5],treble:["Treble scoring","33 darts at T20",6],cc:["Checkout Challenge","Solo, first to 5",6],ladder:["121 ladder","10 numbers",8],pz:["Cricket puzzles","Take the lead",5],nine:["Game of Nine","3 in a row, 20 to 15",7],atd:["Around the doubles","D1 to Bull",7],bobs:["Bob's 27","D1 to Bull",10]};
const FOC={doubles:['dbl','atd','cc'],scoring:['treble','nine','treble'],cricket:['pz','gate','sit'],finishing:['cc','ladder','atd']};
function plan(){const f=S.tfocus||'doubles',t=S.tmin||20,n=t===10?2:t===20?3:4,w=t===10?3:t===20?4:5,list=['loose',...FOC[f]].slice(0,n);
  return list.map((k,i)=>[DR[k][0],`${i?Math.max(3,Math.round((t-w)/(n-1))):w} min`,k==='loose'?'Throw at anything, no scoring':DR[k][1],k])}
const ICON={home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',play:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',train:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',stats:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'};
const svgI=k=>`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const sampleNote='<p class="snote">Sample numbers. Your real match stats fill these in as you play.</p>';
function ring(v,max,label){const r=26,c=2*Math.PI*r,f=Math.min(1,v/max);return `<svg class="ring" viewBox="0 0 64 64" aria-label="${label}"><circle cx="32" cy="32" r="${r}" class="rb"/><circle cx="32" cy="32" r="${r}" class="rf" stroke-dasharray="${(c*f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 32 32)"/></svg>`}
function vHome(){
  const s=ME_S(),rk=rankOf(s.rating),nx=nextRank(s.rating),lv=lvlFor(s.rating),f=S.tfocus||'doubles',t=S.tmin||20;
  const live=S.match&&!S.match.over&&!S.match.sample;
  const hr=new Date().getHours(),greet=hr<12?'Good morning':hr<18?'Good afternoon':'Good evening';
  const monday=new Date().getDay()===1;
  return `<div class="hub home">
  ${live?`<button class="resume" data-a="view" data-v="game"><span>Match in progress</span><b>${GAMES[S.match.game].name} · tap to resume</b></button>`:''}
  ${surveyCard()}${wordCard()}
  ${(()=>{const la=P.last,q=myBotLv('x'),fa={doubles:'dbl',scoring:'treble',cricket:'gate',finishing:'cc'}[f]||'dbl',first=isNew()&&!(prof(ME_EMAIL).games);
    return `<div class="shead hhead"><h1 class="h">${greet}, ${esc(ME)}</h1></div>
    <section class="hacts">
      <button class="pagain hplay" data-a="${la?'again':'tab'}" data-v="${la?'':'play'}"><span class="pa1">${la?'Play again':'Play'}</span><b>${la?esc(la.series?'Chicago series':GAMES[la.game]?.name||'New game'):'New game'}</b><small>${la?esc(allNames(la).join(' vs ')):esc(lastGameLabel())}</small><i aria-hidden="true">▶</i></button>
      ${la?'<button class="hnew" data-a="tab" data-v="play">Set up a different game ›</button>':''}
      <div class="grow n2 hcards">
        <button class="gcard t-dbl htrain" data-a="trainstart"><span class="gart">${TART[fa]}</span><span class="gtx"><b>Today's training</b><span>${FOCUS[f]} · ${t} min · 3 drills</span><small>Start</small></span></button>
        <button class="gcard t-cr hbot" data-a="quickbot"><span class="gart"><svg viewBox="0 0 120 70" aria-hidden="true"><text x="60" y="54" text-anchor="middle" class="gnum">L${LV(q)}</text></svg></span><span class="gtx"><b>${first?'Try your first game':'Play a bot'}</b><span>${btOf(q)} · about ${Math.round(avgOf(q))} avg</span><small>${myBotKnown('x')?'Matched to you':'Adjusts as you play'}</small></span></button>
      </div>
    </section>`})()}
  ${P.me&&!P.me.guest&&!isNew()?(()=>{const u=lvStep(myBotLv('x'),1);return `<button class="chal" data-a="quickbot" data-v="up"><span><small>Up for a challenge?</small><b>${btOf(u)} · L${LV(u)}</b><i>About ${Math.round(avgOf(u))} avg, a little better than you</i></span><em>Play</em></button>`})():''}
  ${(S.chal??[]).filter(c=>c.dir==='in').map(c=>`<button class="chal" data-a="tab" data-v="battles" style="width:100%;text-align:left;display:flex;flex-direction:row;justify-content:space-between;align-items:center"><span><b>${esc(c.who)} challenged you</b><small>${esc(c.st)}</small></span><i class="pill2">Play</i></button>`).join('')}
  ${P.me&&P.me.guest?'<section class="card guestc"><h2>You\'re playing as a guest</h2><p class="sub">Join free to keep your stats, get a rank and train.</p><button class="btn" data-a="objoinguest">Join Ton+</button></section>':''}${lvlUpCard()}${welcomeCard()}${P.me?.level==='new'?pathCard():''}${P.newTips&&!welcomeOn()?`<section class="card tips"><div class="ch"><h2>Getting started</h2><button class="k q" data-a="tipsx" style="min-height:36px">Got it</button></div><ul class="howto"><li><b>Play:</b> pick players, pick a game, and the app keeps score. The <b>i</b> button explains each game.</li><li><b>Placement:</b> your first 5 rated games set your rank. Bots count too.</li><li><b>Train:</b> one drill a day keeps your streak going. Start with the Three-mark game.</li></ul><button class="k q" data-a="gloss" style="min-height:40px;margin-top:8px">Darts terms explained</button></section>`:''}
  <section class="hero scard hnums">
    <div class="htop"><div class="pch"><h2>Your numbers</h2><button class="btn sm alt" data-a="view" data-v="stats">Stats</button></div><div class="ranks2"><button class="rank" data-a="view" data-v="stats">${(()=>{const pp=prof(ME_EMAIL);return pp.r01!=null?`01 · ${rk} ${s.rating.toLocaleString()}`:`01 rank: play 5 games · ${pp.r01pl?.g||0}/5`})()}</button><button class="rank" data-a="view" data-v="stats">${(()=>{const pp=prof(ME_EMAIL);return pp.rcr!=null?`Cricket · ${rankOf(s.crating)} ${s.crating.toLocaleString()}`:`Cricket rank: play 5 games · ${pp.rcrpl?.g||0}/5`})()}</button><button class="rank" data-a="tab" data-v="battles">Battle · ${rankOf(P.cc?.rating||1000)} ${(P.cc?.rating||1000).toLocaleString()}</button></div></div>
    <div class="avgs2">
      <button data-a="view" data-v="stats"><span>01 average${plain()?' <small>(points per 3 darts)</small>':''}</span><b>${s.avg}</b>${s.avgD?`<em>▲ ${s.avgD}</em>`:''}</button>
      <i></i>
      <button data-a="view" data-v="stats"><span>Cricket MPR${plain()?' <small>(marks per 3 darts)</small>':''}</span><b>${s.mpr}</b>${s.mprD?`<em>▲ ${s.mprD}</em>`:''}</button>
    </div>
    <p class="win30">Last 30 days of matches${nx?` · 01: ${nx[0]-s.rating} to ${nx[1]}`:''}</p>
  </section>
  <section class="today hday" aria-label="Today">
    ${(()=>{const T=[['Finish a 10-min session','train'],['Play one Checkout Battle','battles'],['Beat the bot at your level','play'],['Win 3 Cricket puzzles','train'],['Finish the Three-mark game','train'],['Finish a 10-min session','train'],['Play one rated match','play']],d=Math.floor(Date.now()/864e5),tk=T[d%T.length],done=!!P.taskDone&&P.taskDone===d;return `<button data-a="tab" data-v="${tk[1]}"><b class="n">${done?'✓':'○'}</b><span>${tk[0]}<br><small>${done?'Done · streak safe':"Today's task"}</small></span></button>`})()}
    <div><b class="n">${s.streak}</b><span>Day streak<br><small>${s.freezes} freezes saved</small></span></div>
    <button data-a="tab" data-v="stats"><b class="n">${prof(ME_EMAIL).hiOut||'–'}</b><span>Best checkout<br><small>Your record</small></span></button>
  </section>
  ${whatsNewRow()}
  <section class="scard llist"><button class="lrow" data-a="view" data-v="recap"><span><b>${monday?'Your weekly recap is ready':'Weekly recap'}</b><small>Your week in darts, every Monday</small></span><em>${monday?'Open':'›'}</em></button><button class="lrow" data-a="invite"><span><b>Invite a friend</b><small>Share a link to Ton+</small></span><em>Share</em></button><button class="lrow fbl" data-a="fbopen"><span><b>Send feedback</b><small>Bugs, ideas, anything confusing</small></span><em>Report</em></button></section>
  </div>`;
}
const TART={
  loose:`<svg viewBox="0 0 120 70" aria-hidden="true" class="gln"><path d="M18 46c14-18 28-18 42 0s28 18 42 0"/><path d="M18 30c14-18 28-18 42 0s28 18 42 0" opacity=".55"/></svg>`,
  treble:`<svg viewBox="0 0 120 70" aria-hidden="true"><text x="60" y="52" text-anchor="middle" class="gnum" style="font-size:40px">T20</text></svg>`,
  nine:`<svg viewBox="0 0 120 70" aria-hidden="true"><text x="60" y="56" text-anchor="middle" class="gnum">9</text></svg>`,
  dbl:`<svg viewBox="0 0 120 70" aria-hidden="true"><text x="60" y="52" text-anchor="middle" class="gnum" style="font-size:40px">D16</text></svg>`,
  atd:`<svg viewBox="0 0 120 70" aria-hidden="true"><text x="60" y="52" text-anchor="middle" class="gnum" style="font-size:36px">D1→B</text></svg>`,
  bobs:`<svg viewBox="0 0 120 70" aria-hidden="true"><text x="60" y="56" text-anchor="middle" class="gnum">27</text></svg>`,
  cc:`<svg viewBox="0 0 120 70" aria-hidden="true" class="gln"><circle cx="60" cy="35" r="24"/><path d="M48 36l8 8 16-17"/></svg>`,
  ladder:`<svg viewBox="0 0 120 70" aria-hidden="true" class="gln"><path d="M44 62V8M76 62V8M44 18h32M44 32h32M44 46h32"/></svg>`,
  pz:`<svg viewBox="0 0 120 70" aria-hidden="true" class="gln"><path d="M38 20h14a8 8 0 1 1 16 0h14v14a8 8 0 1 1 0 16v14H38V50a8 8 0 1 0 0-16z"/></svg>`,
  gate:`<svg viewBox="0 0 120 70" aria-hidden="true" class="gln"><path d="M30 56L46 14M54 56L70 14M78 56L94 14"/></svg>`,
  sit:`<svg viewBox="0 0 120 70" aria-hidden="true" class="gln"><path d="M24 54L40 16"/><path d="M50 18L74 52M74 18L50 52"/><path d="M86 35h18M98 27l8 8-8 8"/></svg>`};
const TGROUPS=[['Warm-up','Get loose first',['loose'],'warm'],['Scoring','Hit the big numbers',['treble','nine'],'score'],['Doubles & checkouts','Finish the job',['dbl','atd','bobs','cc','ladder'],'dbl'],['Cricket','Marks and strategy',['pz','gate','sit'],'cr']];
function dBest(k){const L=P.dlog?.[k],M=DMETA[k];if(!M||!L||!L.length)return '';const up=M[2],b=(up?Math.max:Math.min)(...L.map(x=>x.v));if(k==='sit')return `${L.filter(x=>x.v).length} won`;const pc=k==='dbl'||k==='treble'||k==='cc';return `Best ${b}${pc?'%':k==='nine'||k==='atd'?' darts':k==='gate'?' turns':''}`}
function vTrain(){
  const f=S.tfocus||'doubles',t=S.tmin||20,open=!!S.tadj,pl=plan();
  const hero=`<button class="pagain thero" data-a="trainstart"><span class="pa1">Today's session · ${t} min</span><b>${esc(FOCUS[f])} focus</b><small>${pl.map(x=>esc(x[0])).join(' · ')}</small><i aria-hidden="true">▶</i></button>`;
  const adj=`<section class="scard${open?' open':''}"><div class="pch"><h2>Session</h2>${open?'<button class="btn sm" data-a="tadj">Done</button>':'<button class="btn sm alt" data-a="tadj">Change</button>'}</div>
    ${open?`<p class="lbl">Focus</p>${seg('tfocus',f,Object.entries(FOCUS),'segf four')}<p class="lbl">Time</p>${seg('tmin',t,[[10,'10 min'],[20,'20 min'],[30,'30 min']],'segf')}<ol class="plan">${pl.map(([a,b,c])=>`<li><b>${esc(a)}</b><span>${esc(c)}</span><i>${b}</i></li>`).join('')}</ol>`
    :`<button class="pchips" data-a="tadj" aria-label="Change today's session"><span class="pchip">${esc(FOCUS[f])}</span><span class="pchip">${t} min</span><span class="pchip">${pl.length} drills</span></button>`}</section>`;
  const card=(k,th)=>{const b=dBest(k);return `<button class="gcard t-${th}" data-a="dopen" data-v="${k}"><span class="gart">${TART[k]||''}</span><span class="gtx"><b>${esc(DR[k][0])}</b><span>${esc(DR[k][1])}</span>${b?`<small>${esc(b)}</small>`:''}</span></button>`};
  const groups=TGROUPS.map(([g,sub,ks,th])=>`<section class="ggrp"><div class="ggh"><h2>${g}</h2><span>${sub}</span></div><div class="grow n${Math.min(ks.length,3)}${ks.length>3?' many':''}">${ks.map(k=>card(k,th)).join('')}</div></section>`).join('');
  return `<div class="hub play2 train2">
  <div class="shead"><h1 class="h">Train</h1></div>
  ${P.me?.level==='new'||(P.path&&P.path<PATH.length)?pathCard():''}
  ${hero}${adj}${groups}
  </div>${S.dsheet?drillSheet(S.dsheet):''}`;
}
const RULES={loose:'Throw at any target to loosen your arm up. Nothing is scored. When the timer runs out you\'re warm.',sit:'You\'re dropped into a Cricket game already in progress, a few points behind a bot at your level. Play it out normally and win.',dbl:'Throw at one double, or cycle through the common ones for a few minutes each. Tap Hit or Miss for every dart.',gate:'Hit 3 marks on 20 in one turn to move to 19, then down to 15 and the bull. Fall short and you start again at 20.',treble:'Throw at T20 or T19. Count your trebles each visit. You get your treble rate at the end.',cc:'A finish you\'d often be left on. One visit (3 darts) to take it out.',ladder:'Finish the number to go up 10. Miss and it drops 1. Score is the highest number you finished.',pz:'A real Cricket board with a situation filled in. Throw your turn and take the points lead.',nine:'Stay in the 20 wedge for the set number of darts in a row, then 19 down to 15. A dart outside resets that number. Finish with a bull in 3 turns in a row.',atd:'D1 to D20, then the bull. Hit one and your next dart goes at the next double. Score is total darts.',bobs:'Start on 27. Three darts at each double, D1 to D20 then bull. Hits add the double\'s value; miss all three and you lose it.'};
function drillSheet(k){const t=S.drs??={tt:20,tn:33,g9:3},s=S.ccs??={rounds:5,type:'mix',mode:'solo',opp:''};let o='';
  if(k==='treble')o=seg('drtt',t.tt,[[20,'T20'],[19,'T19']],'segf')+seg('drtn',t.tn,[[33,'33 darts'],[66,'66 darts'],[99,'99 darts']],'segf');
  if(k==='cc')o=`<p class="lbl">First to</p>${seg('ccr',s.rounds,[[3,'3'],[5,'5'],[10,'10'],[0,'Unlimited']],'segf four')}<p class="lbl">Finishes</p>${seg('cct',s.type,[['easy','Easy ≤40'],['2','Medium'],['3','Hard'],['mix','Mix']],'segf four')}`;
  if(k==='dbl'){const ds=S.dbs??={mode:'cycle',tgt:16};const one=ds.mode==='one',n=ds.n||(one?10:2);o=seg('dbm',ds.mode,[['cycle','Cycle common doubles'],['one','One double']],'segf')+(one?`<div class="dblpick">${[...Array(20)].map((_,i)=>i+1).concat(25).map(n=>`<button class="chip ${ds.tgt===n?'on':''}" data-a="dbt" data-v="${n}">${n===25?'Bull':'D'+n}</button>`).join('')}</div>`:`<p class="sub">D20, D16, D8, D10, D12, D18, D4, Bull</p>`)+`<p class="sub">Throw 3 darts at the double, then tap how many hit (0 to 3). It moves on by itself.</p><p class="lbl">${one?'Visits (3 darts each)':'Times around'}</p>`+seg('dbn',n,one?[[5,'5'],[10,'10'],[15,'15'],[20,'20']]:[[1,'1'],[2,'2'],[3,'3'],[4,'4']],'segf four')}
  if(k==='loose')o=`<p class="lbl">Length</p>`+seg('lsm',S.lsm||4,[[3,'3 min'],[4,'4 min'],[5,'5 min']],'segf');
  if(k==='nine')o=seg('drg9',t.g9,[[3,'3 in a row'],[6,'6 in a row'],[9,'9 in a row']],'segf');
  if(k==='ladder')o=`<label class="ladst">Start at <input type="number" data-lad="1" inputmode="numeric" min="61" max="170" value="${P.ladStart||121}" aria-label="Ladder starting number"></label>${seg('ladd',S.ladD||9,[[3,'3 darts'],[6,'6 darts'],[9,'9 darts']],'segf')}`;
  return `<div class="scrim" data-a="dclose"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="ds-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="ds-t">${DR[k][0]}</h2><button class="k q done" data-a="dclose">Close</button></div>
  <p class="sub">${RULES[k]}</p>${o}<button class="btn" data-a="dstart">Start</button></div>`}
function dlog(k,v,lab){count('drill:'+k);if(k!=='pz'||v)pathDone(k);(P.dlog??={})[k]??=[];P.dlog[k].push({t:Date.now(),v,lab});if(P.dlog[k].length>200)P.dlog[k].shift();saveP()}
const DMETA={dbl:['Doubles practice','Hit %',1],sit:['Situational Cricket','Won (1) / lost (0)',1],treble:['Treble scoring','Treble %',1],cc:['Checkout Challenge','Checkout %',1],pz:['Cricket puzzles','Puzzle rating',1],gate:['Three-mark game','Turns',0],nine:['Game of Nine','Darts',0],atd:['Around the doubles','Darts',0],bobs:["Bob's 27",'Score',1],ladder:['121 ladder','Highest finished',1]};
function vDrillDetail(k){const [name,unit,up]=DMETA[k],L=(P.dlog?.[k]||[]).slice(-30),W=600,H=140;
  const lo=Math.min(...L.map(x=>x.v)),hi=Math.max(...L.map(x=>x.v)),pad=(hi-lo)||1,pts=L.map((x,i)=>`${(L.length>1?i/(L.length-1)*W:W/2).toFixed(1)},${(H-10-(x.v-lo)/pad*(H-20)).toFixed(1)}`).join(' ');
  const last=L.slice(-10).reverse(),best=L.length?(up?Math.max:Math.min)(...(P.dlog[k]).map(x=>x.v)):null,avg=L.length?(L.reduce((a,x)=>a+x.v,0)/L.length).toFixed(1):'–';
  return `<div class="hub"><div class="ch"><h1 class="h">${name}</h1><button class="k q" data-a="dstat" data-v="" style="min-height:44px">Back</button></div>
  <section class="card"><div class="tiles2"><div><b>${best??'–'}</b><span>Best ${unit.toLowerCase()}</span></div><div><b>${avg}</b><span>Average, last ${L.length||0}</span></div></div>
  ${L.length>1?`<p class="lbl">${unit} over time <span class="sub">· ${up?'higher':'lower'} is better</span></p><svg class="chart" style="height:110px" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${name} trend"><polyline points="${pts}" class="line"/></svg>`:'<p class="sub">Play it twice to see a trend.</p>'}</section>
  <section class="card"><h2>Last 10 sessions</h2>${last.length?`<div class="mh">${last.map(x=>`<div class="chal"><span><b>${x.v}${k==='treble'||k==='cc'?'%':''}</b><small>${esc(x.lab||'')}</small></span><i class="sub">${new Date(x.t).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</i></div>`).join('')}</div>`:'<p class="sub">No sessions yet.</p>'}</section></div>`}
function vDrillStats(){if(S.dstat)return vDrillDetail(S.dstat);const c=(t,rows,k)=>`<section class="card dcard" data-a="dstat" data-v="${k}" role="button" tabindex="0"><div class="ch"><h2>${t}</h2><span class="sub">${(P.dlog?.[k]||[]).length} sessions ›</span></div><div class="tiles2">${rows.map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div></section>`,x=v=>v==null?'–':v;
  const pb=P.profiles[ME_EMAIL]?.bob27,tb=P.tb||{},g9=P.g9||{};
  return `<div class="hub"><h1 class="h">Stats</h1>${seg('stab','drills',[['m','Matches'],['drills','Drills']],'segf')}<p class="note">Each drill keeps its own stats. They also help pick Today's training.</p>
  ${c('Treble scoring',[[x(tb['20-33'])+(tb['20-33']!=null?'%':''),'T20 · 33 darts'],[x(tb['20-66'])+(tb['20-66']!=null?'%':''),'T20 · 66 darts'],[x(tb['20-99'])+(tb['20-99']!=null?'%':''),'T20 · 99 darts'],[x(tb['19-33'])+(tb['19-33']!=null?'%':''),'T19 · 33 darts'],[x(tb['19-66'])+(tb['19-66']!=null?'%':''),'T19 · 66 darts'],[x(tb['19-99'])+(tb['19-99']!=null?'%':''),'T19 · 99 darts']],'treble')}
  ${c('Checkout Challenge',[[P.cc?.solo?P.cc.solo.pct+'%':'–','Best checkout %'],[P.cc?.solo?P.cc.solo.avg:'–','Avg darts per checkout']],'cc')}
  ${c('Cricket puzzles',[[P.pzr||1000,'Puzzle rating']],'pz')}
  ${c('Three-mark game',[[x(P.gate),'Fewest turns']],'gate')}
  ${c('Game of Nine',[[x(g9[3]),'Best · 3 in a row'],[x(g9[6]),'Best · 6 in a row'],[x(g9[9]),'Best · 9 in a row']],'nine')}
  ${c('Doubles practice',[[x((P.dlog?.dbl||[]).length?Math.max(...P.dlog.dbl.map(z=>z.v))+'%':null),'Best hit %']],'dbl')}
  ${c('Situational Cricket',[[ (P.dlog?.sit||[]).filter(z=>z.v).length+'–'+(P.dlog?.sit||[]).filter(z=>!z.v).length,'Won–lost']],'sit')}
  ${c('Around the doubles',[[x(P.atd),'Fewest darts']],'atd')}
  ${c("Bob's 27",[[x(pb),'Best score']],'bobs')}
  ${c('121 ladder',[['–','Highest finished']],'ladder')}</div>`}

/* ---------- Weekly recap ---------- */
function weekStart(off=0){const d=new Date(Date.now()-4*3600e3);const day=(d.getDay()+6)%7;d.setHours(4,0,0,0);d.setDate(d.getDate()-day-7*off);return d.getTime()}
function wk(off){const a=weekStart(off),b=off?weekStart(off-1):Infinity,L=(prof(ME_EMAIL).mlog||[]).filter(x=>x.t>=a&&x.t<b);
  const x=L.filter(z=>z.k==='x01'),c=L.filter(z=>z.k==='cricket'),sum=(A,k)=>A.reduce((s,z)=>s+(z[k]||0),0);
  const D=Object.entries(P.dlog||{}).flatMap(([k,arr])=>arr.filter(z=>z.t>=a&&z.t<b).map(z=>({...z,k})));
  return{n:L.length,w:L.filter(z=>z.w).length,avg:sum(x,'darts')?sum(x,'pts')/sum(x,'darts')*3:null,mpr:sum(c,'cd')?sum(c,'marks')/sum(c,'cd')*3:null,
    co:sum(x,'dAt')?100*sum(x,'dHit')/sum(x,'dAt'):null,hi:Math.max(0,...x.map(z=>z.hi||0)),out:Math.max(0,...x.map(z=>z.out||0)),t180:sum(x,'t180'),dAt:sum(x,'dAt'),drills:D,a,b}}
function vRecap(){const W=wk(0),L=wk(1),f=(v,d=2)=>v==null?'–':(+v).toFixed(d),dl=(a,b,d=2)=>a==null||b==null?'':`<em class="${a>=b?'up':'dn'}">${a>=b?'▲':'▼'} ${Math.abs(a-b).toFixed(d)}</em>`;
  const rh=(P.rh||[]).filter(z=>z.t<W.a),r0=rh.length?rh[rh.length-1]:{r01:null,rcr:null},pm=prof(ME_EMAIL),rd=(now,was)=>now==null?'<small class="plc">Placing</small>':`${now}${was!=null?` (${now-was>=0?'+':''}${now-was})`:''}`;
  const byDrill={};W.drills.forEach(z=>{byDrill[z.k]=(byDrill[z.k]||0)+1});
  const days=new Set([...(pm.mlog||[]).filter(z=>z.t>=W.a).map(z=>new Date(z.t-4*3600e3).toDateString()),...W.drills.map(z=>new Date(z.t-4*3600e3).toDateString())]).size;
  let best='Nothing yet this week.';if(W.out>=100)best=`A Ton+ checkout: ${W.out}.`;else if(W.t180)best=`${W.t180} × 180.`;else if(W.out)best=`Best checkout: ${W.out}.`;else if(W.hi)best=`Best turn: ${W.hi}.`;
  let work='Play a few matches so we can spot what to work on.';if(W.co!=null&&W.co<30)work=`Doubles: ${f(W.co,0)}% this week. Try the Doubles drill.`;else if(W.mpr!=null&&W.mpr<2)work=`Cricket scoring: ${f(W.mpr)} MPR. Try the Three-mark game.`;else if(W.avg!=null)work=`Scoring: ${f(W.avg)} average. Treble scoring will push it up.`;
  const range=new Date(W.a).toLocaleDateString(undefined,{month:'short',day:'numeric'})+' – today';
  return `<div class="hub"><div class="ch"><h1 class="h">Weekly recap</h1><span class="sub">${range}</span></div>
  <section class="card"><h2>Matches</h2><div class="recap"><div><b>${W.n}</b><span>played</span></div><div><b>${W.w}–${W.n-W.w}</b><span>won–lost</span></div><div><b>${days}</b><span>days you threw</span></div></div></section>
  <section class="card"><h2>Averages vs last week</h2><div class="tiles2"><div><b>${f(W.avg)} ${dl(W.avg,L.avg)}</b><span>01 average</span></div><div><b>${f(W.mpr)} ${dl(W.mpr,L.mpr)}</b><span>Cricket MPR</span></div><div><b>${W.co==null?'–':f(W.co,0)+'%'} ${dl(W.co,L.co,0)}</b><span>Checkout %</span></div><div><b>${W.dAt}</b><span>darts at doubles</span></div></div></section>
  <section class="card"><h2>Ratings</h2><div class="tiles2"><div><b>${rd(pm.r01,r0.r01)}</b><span>01 · ${pm.r01!=null?rankOf(pm.r01):'placing'}</span></div><div><b>${rd(pm.rcr,r0.rcr)}</b><span>Cricket · ${pm.rcr!=null?rankOf(pm.rcr):'placing'}</span></div></div></section>
  <section class="card"><h2>Highlights</h2><div class="tiles2"><div><b>${W.hi||'–'}</b><span>best turn</span></div><div><b>${W.out||'–'}</b><span>best checkout</span></div><div><b>${W.t180}</b><span>180s</span></div><div><b>${W.drills.length}</b><span>drills finished</span></div></div>
    <p class="sub"><b>Best moment:</b> ${esc(best)}</p></section>
  ${W.drills.length?`<section class="card"><h2>Training</h2><ul class="howto">${Object.entries(byDrill).map(([k,n])=>`<li>${DR[k]?DR[k][0]:k}: ${n} session${n>1?'s':''}</li>`).join('')}</ul></section>`:''}
  <section class="card pzok"><h2>One thing to work on</h2><p>${esc(work)}</p></section>
  <button class="btn alt" data-a="tab" data-v="home">Back to Home</button></div>`}
function pstat(e){const p=prof(e);return{avg:p.xDarts?p.xPts/p.xDarts*3:null,mpr:p.cDarts?p.cMarks/p.cDarts*3:null,co:p.dAt?100*p.dHit/p.dAt:null,r01:p.r01??null,rcr:p.rcr??null,t180:p.t180||0,hiOut:p.hiOut||0,bestAvg:p.bestAvg||0,t140:p.t140||0,games:p.games||0,sample:!!p.sample}}
const SK=[['avg','01 average',2],['mpr','Cricket MPR',2],['co','Checkout %',0],['r01','01 rating',0],['rcr','Cricket rating',0],['t180','180s',0],['hiOut','Best checkout',0],['bestAvg','Best match avg',1]];
function friends(){return Object.keys(P.accounts).filter(e=>e!==ME_EMAIL)}
function vStats(){
  if(S.stab==='drills')return vDrillStats();
  const me=pstat(ME_EMAIL),ml=prof(ME_EMAIL).mlog||[],fr=friends().sort((a,b)=>ml.filter(x=>x.opp.includes(b)).length-ml.filter(x=>x.opp.includes(a)).length),f=S.vsF&&fr.includes(S.vsF)?S.vsF:fr[0],them=f?pstat(f):null,fname=f?P.accounts[f].name:'';
  const fmt=(k,v,d)=>v==null||(v===0&&['bestAvg','hiOut'].includes(k))?'–':(+v).toFixed(d)+(k==='co'?'%':'');
  let lead=[0,0];
  const rows=them?SK.map(([k,l,d])=>{const a=me[k],b=them[k];const mx=Math.max(a||0,b||0)||1;const wa=a!=null&&b!=null&&a>b,wb=a!=null&&b!=null&&b>a;if(wa)lead[0]++;if(wb)lead[1]++;
    return `<div class="vsr"><span class="vl ${wa?'vw':''}">${fmt(k,a,d)}</span><div class="vbar"><i style="width:${(a||0)/mx*100}%" class="${wa?'vw':''}"></i></div><em>${l}</em><div class="vbar r"><i style="width:${(b||0)/mx*100}%" class="${wb?'vw':''}"></i></div><span class="vr ${wb?'vw':''}">${fmt(k,b,d)}</span></div>`}).join(''):'';
  const h2h=f?(prof(ME_EMAIL).mlog||[]).filter(x=>x.opp.includes(f)):[];const hw=h2h.filter(x=>x.w).length;
  const LB=S.lbK||'avg',lbd=SK.find(x=>x[0]===LB),all=[ME_EMAIL,...fr].map(e=>({e,n:e===ME_EMAIL?ME:P.accounts[e].name,v:pstat(e)[LB]})).sort((x,y)=>(y.v??-1)-(x.v??-1)),top=Math.max(...all.map(x=>x.v||0))||1;
  const advStats=()=>`  <section class="card"><h2>Your numbers</h2><div class="tiles2">${[[fmt('avg',me.avg,2),'01 average'],[fmt('mpr',me.mpr,2),'Cricket MPR'],(!dblTrack()&&!me.co?['Off','Checkout % <button class="tlink" data-a="cotrack">Turn on darts at double to track it</button>']:[fmt('co',me.co,0),'Checkout %']),[me.hiOut||'–','Best checkout'],[me.t180,'180s'],[me.bestAvg||'–','Best match avg'],[(()=>{const p=prof(ME_EMAIL);return p.legsWon?(p.legDarts/p.legsWon).toFixed(1):'–'})(),'Darts per leg won'],[prof(ME_EMAIL).bestLeg||'–','Best leg (darts)'],[prof(ME_EMAIL).hiLegAvg||'–','Highest leg avg'],[(prof(ME_EMAIL).t140||0),'140+ turns'],[(prof(ME_EMAIL).t100||0),'100+ turns']].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>${me.games?'':'<p class="sub">Play a match to start filling these in.</p>'}</section>
  <section class="card"><div class="ch"><h2>You vs</h2>${them?`<span class="pill2">${lead[0]}–${lead[1]}</span>`:''}</div>
    ${fr.length?`<div class="chips">${fr.map(e=>`<button class="chip ${e===f?'on':''}" data-a="vsf" data-v="${esc(e)}">${esc(P.accounts[e].name)}</button>`).join('')}</div>
    <div class="vshead"><b>${esc(ME)}</b><span>${h2h.length?`Head to head ${hw}–${h2h.length-hw}`:'No matches together yet'}</span><b>${esc(fname)}</b></div>${rows}
    ${them.sample?'<p class="note">Rosa and Dev are sample members with made-up stats.</p>':''}`:'<p class="sub">Play a member and they show up here to compare.</p>'}</section>
  <section class="card"><div class="ch"><h2>Leaderboard</h2><span class="sub">You and your friends</span></div>
    <div class="chips">${SK.slice(0,5).map(([k,l])=>`<button class="chip ${k===LB?'on':''}" data-a="lbk" data-v="${k}">${l}</button>`).join('')}</div>
    <ol class="lb">${all.map((x,i)=>`<li class="${x.e===ME_EMAIL?'me':''}"><span class="pos">${i+1}</span><b>${esc(x.n)}</b><div class="vbar"><i style="width:${(x.v||0)/top*100}%"></i></div><span>${fmt(LB,x.v,lbd[2])}</span></li>`).join('')}</ol></section>
`;
  return `<div class="hub">
  <h1 class="h">Stats</h1>${seg('stab',S.stab||'m',[['m','Matches'],['drills','Drills']],'segf')}
  ${playerCard(ME_EMAIL)}${pcExtras()}
  ${trendCard()}
  <button class="advbtn" data-a="advstats" aria-expanded="${!!S.adv}">${S.adv?'Hide advanced stats':'Show advanced stats'}</button>
  ${S.adv?advStats():''}
  <section class="card"><h2>Match history</h2>${(P.matches||[]).length?`<div class="mh">${P.matches.map(x=>`<button data-a="match" data-v="${x.id}"><span><b>${esc(x.title)}</b><small>${esc(x.d)} · ${esc(x.fmt)}</small></span><span class="mw">${esc(x.win)}${x.setsWon?` · ${x.setsWon.join('–')} sets`:x.won.some(w=>w>1)?` · ${x.won.join('–')}`:''}</span></button>`).join('')}</div>`:'<p class="sub">Finished matches show up here with every turn.</p>'}</section>
  </div>`;
}
function mdelCard(x){if(!x.mid||!P.mdel||!P.mdel[x.mid]||Date.now()-x.at>864e5)return '';const opp=(x.emails||[]).filter(e=>e&&e!==ME_EMAIL),A=S.mdelAsk;
  if(A&&A.mid===x.mid&&A.notMine)return `<section class="card mdel"><h2>Delete this match?</h2><p class="sub">You're not signed in as one of this match's players, so it can't be deleted from this account. Sign in as a player from the match to delete it.</p><button class="btn alt" data-a="mdelx">OK</button></section>`;
  if(A&&A.mid===x.mid)return `<section class="card mdel"><h2>Delete this match?</h2><p class="sub">${opp.length?`${esc((P.accounts[A.e]||{}).name||'The other player')} confirms with their PIN. Stats and ratings from this match are taken back for both of you.`:'Stats and ratings from this match are taken back.'}</p>
    ${opp.length?`<input type="password" inputmode="numeric" maxlength="4" data-mdpin="1" value="${esc(A.pin||'')}" placeholder="Their 4-digit PIN" class="fbt" style="max-width:220px">`:''}${A.err?`<p class="err">${esc(A.err)}</p>`:''}
    <div class="pzb"><button class="btn" data-a="mdelgo" ${A.busy?'disabled':''}>${A.busy?'Checking…':'Delete match'}</button><button class="btn alt" data-a="mdelx">Cancel</button></div></section>`;
  return `<section class="card"><h2>Scored wrong?</h2><p class="sub">Within 24 hours you can delete a mis-scored match. ${opp.length?'The other player confirms with their PIN.':''}</p><button class="btn alt" data-a="mdel" data-v="${x.id}">Delete this match</button></section>`}
function vMatch(){
  const x=(P.matches||[]).find(y=>y.id===S.mid);
  if(!x)return `<div class="hub"><p class="sub">Match not found.</p><button class="btn alt" data-a="view" data-v="stats">Back to Stats</button></div>`;
  let turns='';
  if(x.acts){let leg=1,i=0;const legs=[[]];x.acts.forEach(a=>{if(a.t==='kk'||a.t==='st')return;legs[legs.length-1].push(a);if(a.t==='o')legs.push([])});
    turns=legs.filter(l=>l.length).map((l,li)=>`<h3 class="lg">Leg ${li+1}</h3><div class="scroll"><table class="tt"><thead><tr><th>#</th><th>Player</th><th>Scored</th><th>Left</th></tr></thead><tbody>${l.map((a,k)=>`<tr class="${a.t==='o'?'out':''}"><td>${k+1}</td><td>${esc(a.who)}</td><td>${a.t==='o'?`${a.v} out (${a.k} dart${a.k>1?'s':''})`:esc(a.res==='Bust'?'Bust':a.res==='No double'?'No double':a.v)}</td><td>${a.t==='o'?0:a.after}</td></tr>`).join('')}</tbody></table></div>`).join('');}
  else if(x.tlog){const legs={};x.tlog.forEach(t=>(legs[t.leg]??=[]).push(t));
    turns=Object.entries(legs).map(([lg,l])=>`<h3 class="lg">Leg ${lg}</h3><div class="scroll"><table class="tt"><thead><tr><th>#</th><th>Player</th><th>Darts</th></tr></thead><tbody>${l.map((t,k)=>`<tr><td>${k+1}</td><td>${esc(t.who)}</td><td>${esc(t.l)}</td></tr>`).join('')}</tbody></table></div>`).join('');}
  return `<div class="hub"><button class="back" data-a="view" data-v="stats">← Stats</button>
  <section class="card"><div class="ch"><h2>${esc(x.title)}</h2><span class="sub">${esc(x.d)}</span></div><p style="margin:0"><b>${esc(x.win)}</b>${x.setsWon?` · sets ${x.setsWon.join('–')}`:''} · legs ${x.won.join('–')} · ${esc(x.fmt)}</p>
  <div class="tiles2">${x.players.map((n,i)=>`<div><b>${esc(x.stats[i].replace(/^\D+/,''))}</b><span>${esc(n)} · ${esc(x.stats[i].replace(/[\d.–]+.*$/,'').trim())}</span></div>`).join('')}</div></section>
  <section class="card"><h2>Every turn</h2>${turns||'<p class="sub">No turns recorded.</p>'}</section>${mdelCard(x)}</div>`;
}
const CRESTS={
 board:'<circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="32" r="13" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="32" r="4" fill="currentColor"/>',
 darts:'<path d="M14 50L44 20M20 50L50 20" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M44 20l6-8 2 10zM50 20l6-8 2 10z" fill="currentColor"/><path d="M14 50l-4 4M20 50l-4 4" stroke="currentColor" stroke-width="3"/>',
 crown:'<path d="M12 44l4-22 10 10 6-14 6 14 10-10 4 22z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M12 50h40" stroke="currentColor" stroke-width="3"/>',
 laurel:'<path d="M32 52C18 46 14 34 16 18M32 52c14-6 18-18 16-34" fill="none" stroke="currentColor" stroke-width="3"/>'+[0,1,2,3].map(i=>'<ellipse cx="'+(20-i)+'" cy="'+(44-i*8)+'" rx="5" ry="2.6" transform="rotate(-40 '+(20-i)+' '+(44-i*8)+')" fill="currentColor"/><ellipse cx="'+(44+i)+'" cy="'+(44-i*8)+'" rx="5" ry="2.6" transform="rotate(40 '+(44+i)+' '+(44-i*8)+')" fill="currentColor"/>').join(''),
 shield:'<path d="M32 10l18 6v14c0 12-8 20-18 24-10-4-18-12-18-24V16z" fill="none" stroke="currentColor" stroke-width="3"/><text x="32" y="39" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor" font-family="Cormorant Garamond,serif">T+</text>',
 flight:'<path d="M32 10l14 22-14 22-14-22z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M32 10v44M18 32h28" stroke="currentColor" stroke-width="2"/>'
};
const crestSvg=k=>`<svg viewBox="0 0 64 64" aria-hidden="true">${(CRESTS[k]||CRESTS.shield)}</svg>`;
function vProfile(){
  const s=ME_S();
  return `<div class="hub">
  ${playerCard(ME_EMAIL)}${pcExtras()}
  <section class="card"><h2>Public profile</h2><p class="sub">Choose what anyone with your link can see.</p>${[['pub_card','Membership card'],['pub_ranks','Ranks and ratings'],['pub_best','Best stats'],['pub_form','Recent form (30 days)']].map(([k,l])=>`<label class="tg"><span>${l}</span><input type="checkbox" id="${k}" data-pub="${k}" ${(S.pub||{})[k]??(k!=='pub_form')?'checked':''}></label>`).join('')}</section>
  <section class="card"><h2>Achievements</h2><ul class="ach"><li><b>Ton+ Finish</b><span>Check out 100 or more</span><i>Not yet</i></li><li><b>Five-Mark Round</b><span>5+ marks in one Cricket turn</span><i>3 of 10</i></li><li><b>Iron Arm</b><span>14-day streak</span><i>${s.streak} of 14</i></li></ul></section>
  <section class="scard llist"><button class="lrow" data-a="view" data-v="recap"><span><b>Weekly recap</b><small>Your week in darts</small></span><em>›</em></button><button class="lrow" data-a="view" data-v="settings"><span><b>Settings</b><small>Scoring, matches, caller, account</small></span><em>›</em></button><button class="lrow fbl" data-a="fbopen"><span><b>Send feedback or report a bug</b><small>Goes straight to the club admin</small></span><em>Report</em></button></section>
  </div>`;
}

/* ---------- Settings: grouped, each group opens its own page ---------- */
const SGROUPS=[['scoring','Scoring','Entry style, quick scores, checkout routes'],['matches','Matches & bots','Who starts, bot speed, Cricket'],['caller','Caller & sound','When it calls, voice, volume'],['notif','Notifications','Match alerts, reminders, recap'],['display','Display & help','Text size, tour, darts terms'],['account','Account & privacy','Backup, shared device, sign out, delete'],['testing','Testing','Start over on this device']];
function sPage(k){
  if(k==='scoring')return `${P.me&&!P.me.guest?myNums():''}<p class="lbl">Experience level</p>${seg('lvlset',LVL(),[['new','New'],['beginner','Beginner'],['intermediate','Intermediate'],['expert','Expert']],'segf four')}<p class="note">Changes the help you get: dart-by-dart entry and tips for New, simple routes for Beginner.</p><p class="lbl">Dart-by-dart entry</p>${seg('pdset',(P.pdMode??isNew())?'on':'off',[['on','On'],['off','Off']],'segf')}<p class="lbl">Tap your score to check out</p>${seg('tapo',P.tapOut!==false?'on':'off',[['on','On'],['off','Off']],'segf')}<p class="note">When you\'re on a finish, tap the number you have left to check it out. It has a dotted gold underline.</p><p class="lbl">Ask darts at double</p>${seg('dbltk',dblTrack()?'on':'off',[['on','On'],['off','Off']],'segf')}<p class="note">${dblTrack()?'On a finish you\'re asked how many darts went at the double, for your checkout %. Busts on a finish ask too.':'Off: a checkout only asks how many darts you used (skipped when it had to be 3). No checkout % tracking.'}</p>
    <p class="lbl">01 quick scores</p>${seg('qk',S.qk||'mine',[['std','Standard'],['mine','My most common']],'segf')}<p class="note">Standard: 26 40 41 43 · 45 60 81 85. My most common swaps in the scores you hit most once you've played about 5 games of 01.</p>
    <p class="lbl">Checkout routes</p>${seg('routes',simpleRoutes()?'simple':'pro',[['simple','Simple'],['pro','Pro']],'segf')}<p class="note">Simple shows easy single-then-double routes. Pro shows the best routes for strong players.</p>`;
  if(k==='matches')return `<p class="lbl">Who starts each new leg</p>${seg('autoalt',P.autoAlt?'on':'off',[['off','Ask every leg'],['on','Always alternate']],'segf')}<p class="lbl">Against bots</p>${seg('botaltset',P.botAlt?'on':'off',[['off','Coin toss'],['on','Take turns, I start']],'segf')}
    <p class="lbl">Bot speed</p>${seg('speed',S.speed||'med',[['slow','Slow'],['med','Medium'],['fast','Fast']],'segf')}
    <p class="lbl">Cricket: next player after 3 darts</p>${seg('crauto',P.crAuto?'on':'off',[['off','Tap Enter'],['on','Automatic']],'segf')}`;
  if(k==='caller')return `<p class="lbl">Caller</p>${seg('sound',mode(),[['off','Off'],['fin','Finishes only'],['all','Every score']],'segf')}<label class="vol"><span>Caller volume</span><input type="range" min="10" max="100" step="10" value="${Math.round((P.vol==null?1:P.vol)*100)}" onchange="setVol(this.value)"></label><p class="note">Finishes only: "You require 81" when a player is on a finish, and "Game shot" on a checkout. Every score: that plus each turn's score, read plainly.</p>
    <p class="lbl">Caller voice</p>${(()=>{let vs=[];try{vs=speechSynthesis.getVoices().filter(v=>/^en[-_](US|GB)/i.test(v.lang))}catch(e){}const cur=callerVoice();return vs.length?`<div class="vrow"><select class="fbt" aria-label="Caller voice" onchange="setVoice(this.value)">${vs.map(v=>`<option value="${esc(v.name)}" ${cur&&cur.name===v.name?'selected':''}>${esc(v.name.replace(/^(Microsoft|Google) /,'').replace(/ \(.*\)$/,''))} · ${/GB/i.test(v.lang)?'UK':'US'}</option>`).join('')}</select><button class="btn alt" data-a="vtest">Test</button></div><p class="note">Picks the most natural voice on this device. Phones and computers each have their own voices.</p>`:'<p class="note">This device has no built-in voices.</p>'})()}`;
  if(k==='notif')return `${pushSettings()}`;
  if(k==='display')return `<p class="lbl">Text size</p>${seg('tsize',S.tsize||'n',[['n','Normal'],['l','Large']],'segf')}
    <p class="lbl">Guided tour</p><button class="btn alt" data-a="tourgo">Take the tour again</button>
    <p class="lbl">Darts terms</p><button class="k q" data-a="gloss" style="min-height:44px;width:100%">Darts terms explained</button>`;
  if(k==='account')return `${(()=>{if(!P.me)return '';const t=P.lastSync?Math.round((Date.now()-P.lastSync)/60000):null;const st=/@example\.com$/.test(ME_EMAIL)?'Sample member: stays on this device.':!P.synced?(SB.err?esc(SB.err):'Not backed up yet. Connects when you are online.'):SB.err?esc(SB.err):t==null?'Backed up to your club account.':`Backed up ${t<1?'just now':t+' min ago'}. Your stats follow you to any device you sign in on.`;
    return `<p class="sub">${esc(ME_EMAIL)} · Member #${String((P.accounts[ME_EMAIL]||{}).no||'').padStart(4,'0')}</p><p class="note">${st}</p>${SB.note?`<p class="note">${esc(SB.note)}</p>`:''}
    <label class="tg"><span>This is a shared device<br><small class="sub">Signs out after 1 hour without a tap. For the bar iPad.</small></span><input type="checkbox" data-a="shared" ${P.shared?'checked':''}></label>
    <div class="pzb"><button class="btn alt" data-a="syncnow">Sync now</button><button class="btn alt" data-a="signout">${S.soConf?'Tap again to sign out':'Sign out'}</button></div>`})()}
    ${cloudOK()?`<button class="rowlink" data-a="wdopen"><span>Security word<br><small class="sub">${P.hasWord?'Set. Lets you reset a forgotten PIN.':'Not set yet. Lets you reset a forgotten PIN.'}</small></span><em>${P.hasWord?'Change':'Set'}</em></button>`:''}
    ${cloudOK()?`<button class="rowlink" data-a="mgopen"><span>Move an old account here<br><small class="sub">Made another account before? Bring its games and stats into this one.</small></span><em>Move</em></button>`:''}
    <button class="rowlink" data-a="rstopen"><span>Reset my stats<br><small class="sub">Start fresh. Keeps your account, member number, ranks and ratings.</small></span><em>Reset</em></button>
    <button class="rowlink" data-a="delopen"><span>Delete my account</span><em>Delete</em></button><p class="note legal"><a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a> · <a href="/terms" target="_blank" rel="noopener">Terms</a></p>`;
  if(k==='testing')return `<p class="sub">Start over as a brand-new member on this device.</p><button class="btn alt" data-a="restart">${S.rsure?"Tap again to erase everything here":"Reset and start over"}</button>`;
  return ''}
function vSettings(){const k=S.sp,g=SGROUPS.find(x=>x[0]===k);
  if(g)return `<div class="hub"><div class="ch"><button class="sback" data-a="sp" data-v="">‹ Settings</button></div><h1 class="h">${g[1]}</h1><section class="card spage">${sPage(k)}</section></div>${S.del?deleteSheet():''}${S.rst?resetSheet():''}${S.wd?wordSheet():''}${S.mg?mergeSheet():''}`;
  return `<div class="hub set2"><h1 class="h">Settings</h1><section class="card slist">${SGROUPS.map(([k,t,d])=>`<button class="srow" data-a="sp" data-v="${k}"><span class="sic" aria-hidden="true">${SICON[k]||''}</span><span><b>${t}</b><small>${d}</small></span><i aria-hidden="true">›</i></button>`).join('')}</section>
  <section class="scard llist"><button class="lrow fbl" data-a="fbopen"><span><b>Send feedback or report a bug</b><small>Goes straight to the club admin</small></span><em>Report</em></button></section></div>`}
const SICON={scoring:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/></svg>',matches:'<svg viewBox="0 0 24 24"><path d="M4 20L20 4M14 4h6v6M4 4l6 6M14 14l6 6M20 14v6h-6"/></svg>',caller:'<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',notif:'<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',display:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',account:'<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8.4-8 9-4.6-.6-8-4.5-8-9V6z"/></svg>',testing:'<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/></svg>'};

let WL=null;
function isLive(){return (S.view==='game'&&!!S.match&&!S.match.over)||(S.view==='cc'&&!!S.cc&&!S.cc.over)||(S.view==='dr'&&!!S.dr)}
async function wake(on){try{if(on&&!WL&&navigator.wakeLock&&document.visibilityState==='visible'){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}else if(!on&&WL){await WL.release();WL=null}}catch(e){WL=null}}
document.addEventListener('visibilitychange',()=>{const s=S&&S.sess;if(s&&!s.up&&document.visibilityState==='hidden'&&!s.pausedAt)s.pausedAt=Date.now();if(document.visibilityState==='visible'&&S)wake(isLive())});

/* ---------- Training session runner: timer per drill, extend or move on ---------- */
function flashT(t){CEL={big:'✓',sub:t};render()}
function sessGo(){const s=S.sess,k=s.keys[s.i];s.end=Date.now()+s.mins[s.i]*60000;s.up=false;S.sessMenu=false;S.match=null;S.dr=null;S.cc=null;S.dsheet=k;H.dstart()}
function dblFinish(d){d.over=true;const tot=d.list.reduce((a,x)=>[a[0]+(d.hits[x]||0),a[1]+(d.darts[x]||0)],[0,0]);if(tot[1])dlog('dbl',Math.round(100*tot[0]/tot[1]),`${tot[0]}/${tot[1]} · ${d.list.length>1?'cycle':'D'+d.list[0]}`);render()}
function sessActive(){const s=S&&S.sess;if(!s)return false;const k=s.keys[s.i];
  if(['treble','atd','ladder','nine','dbl','loose'].includes(k))return S.view==='dr'&&S.dr?.k===k;
  if(k==='cc')return S.view==='cc'&&!!S.cc&&!S.cc.battle;
  if(k==='pz'||k==='gate')return S.view==='game'&&S.match?.drill?.k===k;
  if(k==='bobs')return S.view==='game'&&S.match?.kind==='bobs';return false}
function fmtT(ms){const t=Math.max(0,Math.ceil(ms/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function tickTimer(){const el=document.getElementById('stimer');if(!el)return;const s=S&&S.sess;
  if(!s){el.hidden=true;return}el.hidden=false;const left=s.end-Date.now();el.textContent=(s.up?"Time's up":s.pausedAt?'Paused '+fmtT(s.end-s.pausedAt):fmtT(left))+' · '+(s.i+1)+'/'+s.keys.length;el.classList.toggle('up',!!s.up)}
setInterval(()=>{const d=S&&S.view==='dr'&&S.dr;if(d&&d.k==='loose'&&!d.over){const e=document.getElementById('lstime');if(Date.now()>=d.end){d.over=true;count('drill:loose');render()}else if(e)e.textContent=fmtT(d.end-Date.now())}},1000);

setInterval(()=>{const s=S&&S.sess;if(!s)return;const act=sessActive()&&document.visibilityState==='visible';
  if(!act){if(!s.pausedAt&&!s.up)s.pausedAt=Date.now();tickTimer();return}if(s.pausedAt){s.end+=Date.now()-s.pausedAt;s.pausedAt=null}if(!s.up&&Date.now()>=s.end){s.up=true;render();return}tickTimer()},1000);
function sessSheet(){const s=S.sess,k=s.keys[s.i],nx=s.keys[s.i+1];
  return `<div class="scrim" data-a="sessclose"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" tabindex="-1"><div class="grab"></div>
  <div class="shead"><h2>${s.up?"Time's up":DR[k][0]}</h2>${s.up?'':'<button class="k q done" data-a="sessclose">Close</button>'}</div>
  <p class="sub">${s.up?`${DR[k][0]} · drill ${s.i+1} of ${s.keys.length}`:`${fmtT(s.end-Date.now())} left on this drill`}</p>
  <p class="lbl">Keep playing ${DR[k][0]}</p><div class="segf">${[1,2,3,4,5].map(n=>`<button data-a="sessadd" data-v="${n}">+${n} min</button>`).join('')}</div>
  ${!sessActive()?`<button class="btn" data-a="sessback">Back to ${DR[k][0]}</button>`:''}<button class="btn${sessActive()?'':' alt'}" data-a="sessnext"${sessActive()?'':' style="margin-top:8px"'}>${nx?'Next: '+DR[nx][0]:'Finish session'}</button>
  <button class="btn alt" data-a="sessend" style="margin-top:8px">End session</button></div>`}

/* ---------- First run: 3 intro screens, sign up, goal ---------- */
const COUNTRIES=[['US','United States'],['CA','Canada'],['GB','United Kingdom'],['IE','Ireland'],['AU','Australia'],['NZ','New Zealand'],['NL','Netherlands'],['DE','Germany'],['BE','Belgium'],['ZA','South Africa'],['PH','Philippines'],['MX','Mexico'],['XX','Other']];
const obNum=(k,l,ph)=>`<label class="obnum"><span>${l}</span><input data-ob="${k}" inputmode="decimal" value="${esc(S.ob[k]||'')}" placeholder="${ph}" aria-label="${l}"></label>`;
function vWelcome(){const o=S.ob??={step:0,email:'',name:'',pin:'',country:'US',mkt:false,gavg:60,grank:'Regular'};const st=o.step;
  const dots=`<div class="obdots">${[0,1,2,3,4,5,6].map(i=>`<i class="${i===st?'on':i<st?'done':''}"></i>`).join('')}</div>`;
  const intro=[['Welcome to Ton+ Society','A private club for steel-tip darts players. Score your matches, train with drills, and climb the ranks.'],
   ['Ranks','Everyone starts at 1000. Your first 5 rated games place you. Guest, Member, Regular, Captain, Chairman: separate ranks for 01 and Cricket.'],
   ['Train and battle','Daily drills keep your streak alive. Battles pit you against friends on the same checkouts. Every match builds your stats.']];
  if(st<3)return `<div class="ob">${dots}<div class="obc"><div class="obcrest">${document.querySelector('.brand svg')?.outerHTML||''}</div><h1>${intro[st][0]}</h1><p>${intro[st][1]}</p></div><button class="btn" data-a="obnext">${st<2?'Next':'Join the Society'}</button>${st===0?'<button class="btn alt" data-a="obsi">Already a member? Sign in</button>':''}<div class="obskip"><button class="lnk" data-a="obguest">Just score a game</button>${st<2?'<button class="lnk" data-a="obskip">Skip intro</button>':''}</div></div>`;
  if(st==='si')return `<div class="ob"><h1 class="h">Sign in</h1>${o.note?`<p class="sub">${esc(o.note)}</p>`:''}
    <label class="obf"><span>Email</span><input data-ob="email" type="email" inputmode="email" autocomplete="email" value="${esc(o.email||'')}" placeholder="you@email.com"></label>
    <label class="obf"><span>4-digit PIN</span><input data-ob="pin" type="password" inputmode="numeric" maxlength="4" value="${esc(o.pin||'')}" placeholder="••••"></label>
    ${o.err?`<p class="err" role="alert">${esc(o.err)}</p>`:''}
    <button class="btn" data-a="obsignin" ${o.busy?'disabled':''}>${o.busy?'Signing in…':'Sign in'}</button>
    <button class="btn alt" data-a="objoin">New here? Join the Society</button>
    <button class="lnk fpl" data-a="fpgo">Forgot your PIN?</button>
    <p class="note">Signing in here signs you out of any other device.</p></div>`;
  if(st==='fp')return `<div class="ob"><h1 class="h">Forgot your PIN?</h1><p class="sub">Enter the security word you chose when you joined, then pick a new PIN.</p>
    <label class="obf"><span>Email</span><input data-ob="email" type="email" inputmode="email" autocomplete="email" value="${esc(o.email||'')}" placeholder="you@email.com"></label>
    <label class="obf"><span>Security word</span><input data-ob="word" autocomplete="off" maxlength="40" value="${esc(o.word||'')}" placeholder="Your security word"></label>
    <label class="obf"><span>New 4-digit PIN</span><input data-ob="pin" type="password" inputmode="numeric" maxlength="4" value="${esc(o.pin||'')}" placeholder="••••"></label>
    ${o.err?`<p class="err" role="alert">${esc(o.err)}</p>`:''}
    <button class="btn" data-a="fpword" ${o.busy?'disabled':''}>${o.busy?'Saving…':'Set new PIN and sign in'}</button>
    <p class="note">No security word yet, or can't remember it? Ask the club admin to reset your PIN.</p>
    <button class="btn alt" data-a="obsi">Back to sign in</button></div>`;
  if(st===3)return `<div class="ob">${dots}<h1 class="h">Join the Society</h1>
    <label class="obf"><span>Email</span><input id="ob_email" data-ob="email" type="email" inputmode="email" autocomplete="email" value="${esc(o.email)}" placeholder="you@email.com"></label>
    <label class="obf"><span>Name</span><input data-ob="name" autocomplete="nickname" maxlength="20" value="${esc(o.name)}" placeholder="What people call you at the board"></label>
    <label class="obf"><span>4-digit PIN</span><input data-ob="pin" type="password" inputmode="numeric" maxlength="4" pattern="\\d{4}" value="${esc(o.pin)}" placeholder="••••"></label>
    <label class="obf"><span>Security word</span><input data-ob="word" autocomplete="off" maxlength="40" value="${esc(o.word||'')}" placeholder="A word only you'd know"></label><p class="note obhint">If you forget your PIN, this word lets you set a new one. Example: your first darts' brand.</p>
    <label class="obf"><span>Country</span><select data-ob="country">${COUNTRIES.map(([c,n])=>`<option value="${c}" ${o.country===c?'selected':''}>${n}</option>`).join('')}</select></label>
    <label class="obck"><input type="checkbox" data-ob="mkt" ${o.mkt?'checked':''}> <span>Send me Ton+ news</span></label>
    ${o.err?`<p class="err" role="alert">${esc(o.err)}</p>`:''}
    <button class="btn" data-a="obsign" ${o.busy?'disabled':''}>${o.busy?'Creating…':'Create my membership'}</button><button class="btn alt" data-a="obsi">Already a member? Sign in</button><p class="note">You use your PIN to confirm it's you when you play on someone else's phone.</p><p class="note legal">By joining you agree to the <a href="/terms" target="_blank" rel="noopener">Terms</a> and <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a>.</p></div>`;
  if(st===4)return `<div class="ob">${dots}<h1 class="h">How well do you know darts?</h1><p class="sub">We'll set the app up to suit you. You can change any of it later in settings.</p>
    ${[['new','New to darts','Never really played. Tap each dart, tips as you go, an easy first bot.'],['beginner','Beginner','Played a bit and know the rules. Simple checkout routes, friendly bots.'],['intermediate','I play regularly','Standard setup: checkout routes on, bots around your level.'],['expert','Experienced','Clean screens, no checkout routes, tougher bots from the start.']].map(([k,t,d])=>`<button class="drow lvl" data-a="obl" data-v="${k}"><span><b>${t}</b><small>${d}</small></span><i aria-hidden="true">›</i></button>`).join('')}</div>`;
  if(st===5)return `<div class="ob">${dots}<h1 class="h">Your 01 game</h1><p class="sub">Pick the closest, or type your own. Change it any time in Settings.</p>
    <p class="lbl">About what do you average now?</p>${seg('obself',o.selfc?'':(o.self??'?'),[['?','Not sure'],[25,'~25'],[35,'~35'],[45,'~45'],[55,'~55'],[70,'70+']],'segf')}
    ${obNum('selfc','Or type your average','e.g. 47.5')}<p class="note">Your first 01 bot starts here, then adjusts as you play.</p>
    <p class="lbl">Target 01 average</p>${seg('obavg',o.gavgc?'':o.gavg,[[40,'40'],[50,'50'],[60,'60'],[70,'70'],[80,'80+']],'segf')}
    ${obNum('gavgc','Or type your target','e.g. 65')}
    ${o.err?`<p class="err" role="alert">${esc(o.err)}</p>`:''}<button class="btn" data-a="ob01">Next: Cricket</button></div>`;
  return `<div class="ob">${dots}<h1 class="h">Your Cricket game</h1><p class="sub">MPR is marks per round: how many marks you average each turn of 3 darts.</p>
    <p class="lbl">About what's your MPR now?</p>${seg('obmself',o.mselfc?'':(o.mself??'?'),[['?','Not sure'],[1,'~1.0'],[1.5,'~1.5'],[2,'~2.0'],[2.5,'~2.5'],[3,'3.0+']],'segf')}
    ${obNum('mselfc','Or type your MPR','e.g. 1.8')}<p class="note">Your first Cricket bot starts here.</p>
    <p class="lbl">Target MPR</p>${seg('obmavg',o.gmprc?'':(o.gmpr??2.5),[[1.5,'1.5'],[2,'2.0'],[2.5,'2.5'],[3,'3.0'],[3.5,'3.5+']],'segf')}
    ${obNum('gmprc','Or type your target','e.g. 2.2')}
    ${o.err?`<p class="err" role="alert">${esc(o.err)}</p>`:''}
    <button class="tourpick${o.tour===false?'':' on'}" data-a="obtour" role="switch" aria-checked="${o.tour!==false}"><span class="tpbox"></span><span><b>Show me around</b><small>A one-minute guided tour of the app</small></span></button>
    <button class="btn" data-a="obdone">Enter the clubhouse</button></div>`}
// Old Safari (iOS 12/13): buttons can't be flex/grid containers and `gap` is
// dropped. Detect once; after each render wrap such buttons and re-apply gaps
// (collected at build time into window.__GAPS) as margins / grid-gap.