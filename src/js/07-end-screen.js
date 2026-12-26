function endScreen(m0){const m=kothFlat(m0),kh=m.kh;
  const w=m.winner,sr=m.series,solo=m.players.length===1;
  const title=w==null?esc(m.note||'Game over'):solo?(m.kind==='bobs'?esc(m.note||'Finished'):'Game complete'):`${esc(m.players[w])} wins`;
  const humanLost=!solo&&w!=null&&lvlOf(m,w,0)&&!team(m,w)&&m.bots.some((b,i)=>i!==w&&b.some(x=>!x));
  const sub=[];
  if(m.fmt==='sets')sub.push(`Sets ${m.setsWon.join('–')} · legs ${m.won.join('–')}`);else if(m.need>1&&!kh)sub.push(`Legs ${m.won.join('–')}`);
  if(w!=null&&m.note&&!solo)sub.push(esc(m.note));
  if(m.botAdj&&m.botAdj.from!==m.botAdj.to)sub.push(`Your ${m.botAdj.k==='c'?'Cricket':m.botAdj.k==='s'?'Situational Cricket':'01'} bot: ${btOf(m.botAdj.from)} L${LV(m.botAdj.from)} → ${btOf(m.botAdj.to)} L${LV(m.botAdj.to)}`);
  if(humanLost&&!fbHas(m))sub.push(`${btOf(lvlOf(m,w,0))} · L${LV(lvlOf(m,w,0))}. Rematch or try a lower level.`);
  if(solo&&m.kind==='cricket')sub.push(`All 7 closed in ${m.st[0].cd} darts`);
  const key=i=>{const s=m.st[i];return m.kind==='x01'?[avg(s),'3-dart avg']:m.kind==='cricket'?[mpr(s),'MPR']:m.kind==='killer'?[Math.max(0,m.lives[i]),'lives left']:[m.bs[i],'final score']};
  const rn=i=>{const e=!team(m,i)&&!lvlOf(m,i,0)&&m.emails&&m.emails[i]&&m.emails[i][0],r=e&&rkName(e);return r?`<small class="ern">${r}</small>`:''};
  const tiles=m.players.map((n,i)=>{const[k,l]=key(i);return `<div class="etile${i===w&&!solo?' w':''}"><span>${sname(m,i)}${i===w&&!solo?' <em>Winner</em>':''}</span>${rn(i)}<b>${esc(k)}</b><small>${l}${m.need>1?` · ${m.won[i]} ${kh?'point':'leg'}${m.won[i]===1?'':'s'}`:''}</small></div>`}).join('');
  let cols,row;
  if(m.kind==='x01'){cols=['Player',kh?'Points':'Legs','3-dart avg','Doubles','100+','140+','180s','High turn','Best out'];row=(n,i,s,x)=>[n,x?'':m.won[i],avg(s),s.dAt?`${s.dHit||0}/${s.dAt} (${Math.round(100*(s.dHit||0)/s.dAt)}%)`:'–',s.t100,s.t140,s.t180,s.hi,s.out||'–']}
  else if(m.kind==='cricket'){cols=['Player','Legs','MPR','Marks','Darts'];row=(n,i,s,x)=>[n,x?'':m.won[i],mpr(s),s.marks,s.cd]}
  else if(m.kind==='killer'){cols=['Player','Lives left','Hits','Darts'];row=(n,i,s,x)=>[n,x?'':Math.max(0,m.lives[i]),s.marks,s.cd]}
  else{cols=['Player','Final score','Doubles hit','Hit rate'];row=(n,i,s,x)=>[n,x?'':m.bs[i],s.marks,s.cd?Math.round(s.marks/s.cd*100)+'%':'–']}
  const nm=(i,j)=>m.members[i][j]+(lvlOf(m,i,j)?` (bot L${LV(lvlOf(m,i,j))})`:'');
  // the one thing most people want next stays in reach at the bottom, like Start does before a game
  const next=sessLead(m.drill?m.drill.k:m.kind)||`<button class="btn" data-a="rematch">${sr?'New series':m.kind==='bobs'||solo?'Go again':'Rematch'}</button>`;
  let bar=m.comp?'':next,serHtml='',btns=`${P.me&&P.me.guest?'<button class="btn claim" data-a="objoinguest">Claim this game: join Ton+ (free)</button>':''}${m.kind==='bobs'||m.drill||m.sample?'':'<button class="btn alt" data-a="chgp">Change players</button>'}<button class="btn alt" data-a="newg">New game</button>${frEndBtns(m)}${!solo&&!m.sample?'<button class="btn alt" data-a="sharecard">Share result</button>':''}`;
  if(sr){
    const top=Math.max(...sr.wins),done=top>=2;
    serHtml=`<p class="eser">Series: ${m.players.map((n,i)=>esc(n)+' '+sr.wins[i]).join(' – ')}${done?` · <b>${esc(m.players[sr.wins.indexOf(top)])} wins the series</b>`:''}</p>`;
    if(!done){const nx=sr.games[sr.n+1];bar=`<button class="btn" data-a="nextg">${nx?'Next: '+GAMES[nx].name:sr.n+1>=2?'Pick the decider':'Next game'}</button>`;btns='<button class="btn alt" data-a="view" data-v="setup">End series</button>'}
  }
  const pb=m.newPB&&m.newPB.length?`<p class="epb">New personal best for ${m.newPB.map(esc).join(', ')}</p>`:'';
  return `<div class="end" role="status"><p class="eg">${GAMES[m.game].name}${m.series?` · Chicago game ${m.series.n+1}`:''} · Game over</p><h1 class="etitle">${title}</h1>${sub.length?`<p class="esub">${sub.join(' · ')}</p>`:''}${serHtml}${pb}
  ${m.comp?compCard(m.comp):''}
  ${settled()?rkEnd(m):''}
  ${m.rchg?`<details class="more rmore"><summary>${m.kind==='cricket'?'Cricket':'01'} ratings</summary>`+Object.entries(m.rchg).map(([i,r])=>{if(r.placing)return `<div class="rchg"><div class="rl"><span>${esc(m.players[i])} · ${m.kind==='cricket'?'Cricket':'01'} rating</span><span class="pill2">Placement</span></div><p class="rv"><b>${r.placing} of 5</b></p><div class="meter"><i style="width:${r.placing*20}%"></i></div><p class="sub">Your rating appears after 5 rated games, based on your average across all five.</p></div>`;const d=r.after-(r.before??r.after);return `<div class="rchg"><div class="rl"><span>${esc(m.players[i])} · ${m.kind==='cricket'?'Cricket':'01'} rating</span></div><p class="rv"><b>${r.after.toLocaleString()}</b>${r.placed?'<em>Placed</em>':`<em class="${d>=0?'up':'dn'}">${d>=0?'+':''}${d}</em>`}</p>${r.placed?'<p class="sub">Placed from your average over 5 rated games</p>':''}</div>`}).join('')+'</details>':''}
  <div class="etiles${m.players.length>2?' many':''}">${tiles}</div>
  ${achEnd(m)}
  <div class="ebtns">${fbEnd(m)}${btns}</div>${S.bc?bcSheet():''}
  ${(()=>{const R=m.players.map((n,i)=>row(team(m,i)?n:nm(i,0),i,m.st[i],false));
    return `<div class="res cmp"><table><thead><tr><th></th>${R.map((r,i)=>`<th class="${m.winner===i?'w':''}">${esc(r[0])}</th>`).join('')}</tr></thead><tbody>${cols.slice(1).map((c,ci)=>`<tr><td>${c}</td>${R.map(r=>`<td>${esc(r[ci+1])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`})()}
  ${S.cardUrl?`<div class="scrim" data-a="cardx"></div><div class="sheet" role="dialog" aria-label="Your result card" aria-modal="true"><div class="shead"><h2>Your result card</h2><button class="k q done" data-a="cardx">Done</button></div><img src="${S.cardUrl}" alt="Match result card" style="width:100%;border-radius:12px"><p class="note">Press and hold the image to save or share it.</p><a class="btn" href="${S.cardUrl}" download="tonplus-result.png">Download image</a></div>`:''}
  ${!m.sample&&!m.drill?pushCard():''}
  ${legTable(m)}
  <div class="row"><button class="k q" data-a="review" data-v="1">See final board</button></div>
  <p class="note">${m.sample?'Sample matches are not saved.':m.untracked?'Home vs Away games are not saved.':!(m.emails||[]).flat().some(e=>e&&!/@tonplus\.local$/.test(e))?'Guest games are kept on this phone only.':navigator.onLine===false?"Saved on this phone. It goes up when you're back online.":'Saved for everyone who signed in. Bot games stay private to you.'}</p></div>
  ${bar?`<div class="startbar endbar"><div class="sum"><b>${esc(mTitle(m))}</b><span>${esc(m.players.join(' vs '))}</span></div>${bar}</div>`:''}${S.rkh?rankSheet():''}`;
}
function choosePanel(m){
  const c=S.choose,how=c.how||'alt';
  return `<div class="pad"><h2>Deciding game</h2><p class="sub">Series tied ${c.sr.wins.join('–')}. Choose how game 3 starts, then pick the game.</p>
  <p class="lbl">First throw</p>${seg('how',how,[['alt',`Alternate (${esc(m.players[c.starter])})`],['coin','Coin toss'],['pick','Closest to the bull']])}<div class="tiles">${MATCH_GAMES.map(id=>`<button class="tile" data-a="pick3" data-v="${id}"><b>${GAMES[id].name}</b><span>${GAMES[id].blurb}</span></button>`).join('')}</div></div>`;
}
const isRated=m=>m.rated!==false&&!fbHas(m)&&m.emails&&m.emails.every((e,i)=>lvlOf(m,i,0)||e[0])&&!m.sample&&!m.custom&&!m.hc&&(m.kind==='x01'||m.kind==='cricket')&&m.players.length>=2&&m.members.every(x=>x.length===1);
const humansIn=m=>m.members.map((x,i)=>lvlOf(m,i,0)?null:i).filter(i=>i!=null);
const MIC={end:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',ppl:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5.2a3.5 3.5 0 0 1 0 5.8M18 14.5c1.9.9 3 2.900 3 5.500"/></svg>',re:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.600-5.900M4 4v4.500h4.500"/></svg>'};
function pauseSheet(m){
  const body=S.pause==='confirm'
    ?`<h2 id="pz-t">${isRated(m)?'Forfeit this rated match?':'Discard this match?'}</h2><p class="sub">${isRated(m)?`It's rated, so quitting counts as a loss${humansIn(m).length===1?' for '+esc(m.players[humansIn(m)[0]]):' for whoever forfeits'}. Stats from the unfinished match aren't saved.`:'Nothing from it is saved: no stats, no rating change, no streak darts.'}${m.series?' The rest of the Chicago series ends too.':''}</p><div class="pzb">${isRated(m)&&humansIn(m).length>1?`<p class="lbl" style="margin:0">Who's forfeiting?</p>${humansIn(m).map(i=>`<button class="btn danger" data-a="discard" data-v="${i}">${esc(m.players[i])} forfeits</button>`).join('')}<button class="btn alt" data-a="discard" data-v="nc">No contest<small>Both players agree, nobody takes a loss</small></button>`:`<button class="btn danger" data-a="discard">${isRated(m)?'Forfeit match':'Discard match'}</button>`}<button class="btn alt" data-a="pause">Keep playing</button></div>`
    :(()=>{const dr=m.drill||m.kind==='bobs',rt=mustForfeit(m),who=m.koth?m.koth.pp.map(x=>x.n):m.players;return `<div class="shead"><h2 id="pz-t">${dr?'Drill menu':'Game menu'}</h2><button class="k q done" data-a="pausex">Close</button></div><p class="sub">${GAMES[m.game].name}${m.need>1&&!m.koth?` · leg ${m.legNo}`:''}${dr?'':' · '+who.map(esc).join(' vs ')}</p>
    <div class="pzb"><button class="btn" data-a="pausex">Keep playing</button></div>
    <div class="menu3${dr?' two':''}"><button data-a="endg">${MIC.end}<b>${dr?'End drill':'End game'}</b></button>${dr?'':`<button data-a="chgp">${MIC.ppl}<b>Change players</b></button>`}${m.comp?'':`<button data-a="restart">${MIC.re}<b>Restart</b></button>`}</div>
    <p class="note" style="text-align:center">${rt?'This match is rated, so ending it counts as a loss.':"Ending it saves nothing: no stats, no history."}</p>
    ${m.comp?'':'<div class="pzb"><button class="btn alt" data-a="leave">Save and leave<small>Pick it up from Home later</small></button></div>'}${dr||innerWidth>560?'':'<p class="note sidetip">Turn your phone on its side for a big scoreboard</p>'}`})();
  return `<div class="scrim" data-a="pausex"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="pz-t" tabindex="-1"><div class="grab"></div>${body}</div>`;
}
const GRULES={koth:'One King against two Challengers who share a score. The King starts 100 higher. Turns go King, Challenger 1, King, Challenger 2. Normal 01 rules: finish exactly on a double. King checks out first: the King gets a point and keeps the hill. Challengers check out first: they shoot for the bull and the closest becomes the new King. Only Kings score points; first to the target wins.',x01:'Score down from the start to exactly zero. Your last dart must be a double (or the bullseye). Go below zero, or leave 1, and it\'s a bust: your score goes back to where the turn started.',cricket:'Close 20 down to 15 and the bull with 3 marks each (single 1, double 2, treble 3). Once you\'ve closed a number and they haven\'t, extra marks score its value. Close everything with the most points to win.',killer:'Each side gets a random number and 3 lives. Hit your own double to become a Killer, then hit other sides\' doubles to take their lives. Last side standing wins.',bobs:'Start on 27. Three darts at each double, D1 to D20 then the bull. Hits add the double\'s value; miss all three and you lose it. Drop to zero and you\'re out.'};

/* ---------- Beginner helpers: simple checkout routes, Cricket coaching, first-week path, glossary ---------- */
function simpleRoutes(){return P.routes?P.routes==='simple':isNew()||isBeg()}
function simpleOut(r){const L=l=>LBL.get(l),DP=[20,16,8,10,12,18,4,14,6,2,19,17,15,13,11,9,7,5,3,1];
  if(r===50)return [L('Bull')];if(r<=40&&r%2===0)return [L('D'+r/2)];
  for(const d of DP){const s=r-2*d;if(s>=1&&s<=20)return [L('S'+s),L('D'+d)];if(s===25)return [L('25'),L('D'+d)]}
  for(const d of DP){const s=r-2*d;if(s>20&&s<=40){const a=20,b=s-20;if(b>=1)return [L('S'+a),L('S'+b),L('D'+d)]}}
  return checkout(r)}
function coach(m,ti,mult,before){if(P.me?.level!=='new'||m.drill||m.kind!=='cricket'||m.turn!==0)return;const c=P.coach??={};const n=CR[ti]===25?'the bull':CR[ti];
  const o=m.mk.length>1?m.mk[1][ti]:0;let t='';
  if(!c.mark&&before<3){t=`Each hit is a mark: single = 1, double = 2, treble = 3. 3 marks closes ${n}.`;c.mark=1}
  else if(!c.close&&before<3&&m.mk[0][ti]>=3){t=`You closed ${n}! Extra hits on it now score ${CR[ti]} points each, until your opponent closes it too.`;c.close=1}
  else if(!c.pts&&before>=3&&o<3){t=`Points! Hitting a number you've closed scores while it's still open for them.`;c.pts=1}
  if(t){m.coachMsg=t;saveP()}}
const PATH=[['gate','Three-mark game','Get the feel for hitting one number.'],['dbl','Doubles practice','3 darts at each common double, count your hits.'],['atd','Around the doubles','D1 to the bull, every double once.'],['treble','Treble scoring','33 darts at T20.'],['cc','Checkout Challenge','2-dart finishes, first to 3.'],['bot301','301 vs a bot','Your first full game against an easy bot.'],['sit','Situational Cricket','Win a Cricket game from the middle.']];
function pathDone(k){const st=P.path||0;if(st<PATH.length&&PATH[st][0]===k){P.path=st+1;saveP();CEL={big:'✓',sub:st+1<PATH.length?`Step ${st+1} done · next: ${PATH[st+1][1]}`:'First week complete!'}}}
function pathCard(){const st=P.path||0;if(st>=PATH.length||P.pathHide)return '';
  return `<section class="card path"><div class="ch"><h2>Your first week</h2><span class="pill2">${st} of ${PATH.length}</span></div>
  <ol class="pathl">${PATH.map(([k,t,d],i)=>`<li class="${i<st?'done':i===st?'now':'lock'}"><span>${i<st?'✓':i+1}</span><div><b>${t}</b><small>${d}</small></div>${i===st?`<button class="k go" data-a="pathgo" data-v="${k}">Start</button>`:''}</li>`).join('')}</ol>
  <button class="k q" data-a="pathx" style="min-height:36px;margin-top:6px">Hide this</button></section>`}
const GLOSS=[['Average (3-dart)','Points scored per 3 darts in 01. A pub player might average 40–60; pros average 95+.'],['Bed','A section of the board: single, double or treble.'],['Bogey number','A score you can\'t finish in 3 darts: 169, 168, 166, 165, 163, 162 and 159.'],['Bull / Bullseye','Outer bull (green) is 25. Inner bull (red) is 50 and counts as a double.'],['Bust','In 01, going below zero, leaving 1, or reaching zero without a double. The turn scores nothing.'],['Checkout','Finishing a 01 leg by hitting exactly zero with a double.'],['Checkout %','Doubles hit divided by darts thrown at doubles.'],['Closed','In Cricket, a number with 3 marks. Once closed, extra hits score points if your opponent hasn\'t closed it.'],['Cricket','Close 20 down to 15 and the bull. Most points with everything closed wins.'],['Double in','A 01 rule where your score only starts counting from a double.'],['Double out','You must finish a 01 leg on a double (or the bullseye).'],['3B','Three bulls in one turn (any mix of single and double bull). Also called a Hat Trick.'],['Leg / Set','A leg is one game. A set is a group of legs, e.g. best of 5 legs wins a set.'],['Mark','A hit in Cricket: single 1, double 2, treble 3.'],['MPR','Marks per round in Cricket: average marks per 3 darts.'],['Oche','The line you throw from (pronounced "ockey").'],['Shanghai','Single, double and treble of the same number in one turn.'],['Ton','A score of 100. "Ton-40" is 140, "Ton-80" is 180, the maximum.'],['Ton+ finish','A checkout of 100 or more.'],['Treble','The thin inner ring. Triple the number.']];
const FBA=['Scoring 01','Cricket','Killer','Training','Battles','Stats','Sign-up','Looks / layout','Other'];
function fbText(){const f=S.fb||{};const lv={new:'New',intermediate:'Intermediate',expert:'Expert'}[P.me?.level]||'-';
  return `Ton+ Society feedback\nFrom: ${P.me?.name||'guest'}\nRating: ${f.r?f.r+'/5':'-'}\nArea: ${(f.a||[]).join(', ')||'-'}\n\n${(f.t||'').trim()||'(no comment)'}\n\n--\nLevel: ${lv} · Screen: ${innerWidth}x${innerHeight} · Last page: ${S.fbFrom||'-'} · ${new Date().toLocaleString()}\n${navigator.userAgent.replace(/\s*\(KHTML.*$/,'')}`}
function fbKeep(){const t=document.getElementById('fbt');S.fb??={a:[],t:'',r:0};if(t)S.fb.t=t.value}
function vFb(){const f=S.fb||(S.fb={a:[],t:'',r:0});
  return `<div class="hub">${pgHead('Feedback','fbback','')}
  <section class="card"><p class="sub">Anything feel off, confusing, or great? Tell me straight. Bugs, ideas, and "I didn't get this" are all useful.</p>
  <p class="lbl">Overall so far</p><div class="chips">${[1,2,3,4,5].map(n=>`<button class="chip${f.r===n?' on':''}" data-a="fbr" data-v="${n}" aria-pressed="${f.r===n}">${'★'.repeat(n)}</button>`).join('')}</div>
  <p class="lbl">What's it about? (pick any)</p><div class="chips">${FBA.map(a=>`<button class="chip${f.a.includes(a)?' on':''}" data-a="fba" data-v="${esc(a)}" aria-pressed="${f.a.includes(a)}">${esc(a)}</button>`).join('')}</div>
  <p class="lbl">Tell me more</p><textarea id="fbt" class="fbt" rows="6" placeholder="What happened? What did you expect?">${esc(f.t)}</textarea>
  <p class="lbl">Screenshots (up to 3)</p><div class="fbimgs">${(f.imgs||[]).map((u,i)=>`<span class="fbthumb"><img src="${u}" alt="Screenshot ${i+1}"><button class="x" data-a="fbimgx" data-v="${i}" aria-label="Remove screenshot ${i+1}">✕</button></span>`).join('')}${(f.imgs||[]).length<3?`<label class="fbadd"><input type="file" accept="image/*" multiple data-fbimg style="display:none"><span>${f.imgBusy?'Adding…':'+ Add screenshot'}</span></label>`:''}</div>
  <button class="btn" data-a="fbsend" style="width:100%;margin-top:12px">Send</button>
  <p class="note">${S.fbDone?esc(S.fbDone):'Goes straight to the club admin, screenshots included. Your screen size and phone type are added to help track down bugs.'}</p></section></div>`}
function vGloss(){return `<div class="hub">${pgHead('Darts terms','back','')}<section class="card"><dl class="gloss">${GLOSS.map(([t,d])=>`<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl></section></div>`}
function rulesSheet(m){const k=m.drill?(m.drill.k==='pz'?'pz':'gate'):m.koth?'koth':m.kind,txt=m.drill?RULES[k]:GRULES[k];return `<div class="scrim" data-a="rulesx"></div><div class="sheet" id="sheet" role="dialog" aria-label="How to play" aria-modal="true" tabindex="-1"><div class="grab"></div><div class="shead"><h2>How to play</h2><button class="k q done" data-a="rulesx">Close</button></div>${!m.drill&&m.kind==='x01'&&(isNew()||isBeg())?bdKey():''}<p>${txt}</p>${m.kind==='cricket'?'<p class="sub">Tap a number for a single, D or T for a double or treble. Enter after fewer than 3 darts counts the rest as misses.</p>':''}${m.kind==='x01'&&m.walk==null?`<p class="sub">${pdOn(m)?'Tap each dart as it lands. For a double or treble, tap Double or Treble first.':'Add up your three darts, type the total and press Enter.'} Tap a score in the history to fix it, or use Back to undo.</p>`:''}<button class="btn" data-a="rulesx" style="margin-top:12px">${m.walk!=null&&!gStarted(m)?"Let's play":'Got it'}</button><button class="fpl" data-a="gloss">Darts terms explained</button></div>`}
function mTitle(m){if(m.drill)return m.drill.k==='pz'?'Cricket puzzle':m.drill.k==='sit'?'Situational Cricket':'Three-mark game';return m.kind==='x01'&&m.custom?`${m.startV} (custom)`:GAMES[m.game].name}
function fmtMeta(m,done){
  if(m.koth||m.kh)return done?`First to ${(m.koth||m.kh).need} points`:`Leg ${m.legNo} · first to ${m.koth.need} points`;
  if(!isMatchKind(m.kind))return'';
  if(m.fmt==='sets')return done?`First to ${m.setNeed} sets`:`Set ${m.setNo}, leg ${m.legNo} · first to ${m.setNeed} sets (best of ${m.need*2-1} legs)`;
  if(m.need<=1)return done?'Single leg':'';
  return m.fmt==='ft'?(done?`First to ${m.need}`:`Leg ${m.legNo} · first to ${m.need}`):(done?`Best of ${m.need*2-1}`:`Leg ${m.legNo} · best of ${m.need*2-1}`);
}