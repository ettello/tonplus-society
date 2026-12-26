function vGame(){
  const m=S.match;
  if(!m)return `<div class="empty"><h1 class="h">No game running</h1><button class="btn" data-a="view" data-v="setup">Set up a game</button></div>`;
  const meta=[];
  if(m.series)meta.push(`Chicago best of 3 · game ${m.series.n+1}`);
  {const f=!m.koth&&fmtMeta(m);if(f)meta.push(f)} // King of the Hill says how many points on its own line
  if(m.drill||m.kind==='bobs')meta.length=0;else if(isRated(m))meta.push('Rated');else if(!m.koth&&m.players.length>1&&/^(x01|cricket)$/.test(m.kind))meta.push('Casual'); // the others are never rated
  if(m.hc)meta.push('Handicap · unrated');else if(m.custom)meta.push('Custom start · unrated');
  if(m.kind==='x01'&&m.din)meta.push('Double in'); // single in, double out is what everyone expects
  if(m.kind==='bobs')meta.push('Training');
  if(m.members.some(x=>x.length>1)&&!m.koth)meta.push('Teams');
  if(m.over&&!S.choose&&!S.review)return `<div class="endwrap">${serStrip(m)}${endScreen(m)}</div>`;
  const right=S.choose?choosePanel(m):m.pending==='koth'?kothPanel(m):m.pending==='coin'?coinPanel(m):m.over?`<div class="pad"><p class="lbl" style="margin:0">Final board</p><button class="btn" data-a="review" data-v="0">Back to results</button></div>`:pad(m);
  const crLive=m.kind==='cricket'&&!m.over&&!m.pending&&!S.choose;
  const dcLive=m.kind==='x01'&&!m.over&&!m.pending&&!S.choose;
  const pre=m.pending==='coin'||!!S.choose;
  const say=m.msg||(m.drill?.k==='gate'&&!m.drill.done?`Round ${m.drill.ti+1}: hit 3 marks on ${nm(m.drill.ti)} this turn.`:m.drill?.k==='sit'&&!m.over&&m.drill.cur?`You started down ${m.drill.cur.cp[0]}–${m.drill.cur.cp[1]}. Win it from here.`:m.drill?.k==='pz'&&!m.drill.fail&&m.drill.cur?`You trail ${m.drill.cur.cp[0]}–${m.drill.cur.cp[1]}. Take the lead this turn.`:crLeadMsg(m)),sayx=`<div class="msg${say?'':' empty'}${m.drill?' drl':''}" role="status">${say?esc(say):'&nbsp;'}</div>`;
  return `<div class="game${pre?' pre':''}"><div class="top${say&&!m.drill&&!pre?' hasmsg':''}"><h1>${mTitle(m)}</h1><span class="meta">${meta.join(' · ')}</span>${m.drill?'':sayx}<button class="ibtn" data-a="rules" aria-label="How to play">i</button>${!m.over?'<button class="pausebtn" data-a="pause" aria-label="Match menu"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>Menu</button>':''}${m.sample?'<span class="sample">Sample 2v2 match with made-up players and a bot partner on Flights. Tap New game to start your own.</span>':''}</div>
  ${serStrip(m)}
  ${m.drill?sayx:''}
  ${pre?`<div class="vsline">${m.players.map(n=>`<b>${esc(fn(m,n))}</b>`).join('<i>vs</i>')}</div>`:''}${crLive?`${m.drill?drillPanel(m):''}<div class="crw${m.players.length===1?' solo':m.players.length>2?' wide n'+m.players.length:''}">${crBoard(m)}</div>`:dcLive?`<div class="dcw">${dcBoard(m)}</div>`:`<div class="gbd${m.players.length>2?" many n"+m.players.length:""}">${board(m)}</div><div class="grt">${right}</div>`}</div>${S.pause?pauseSheet(m):''}${m.kind==='cricket'&&!m.over&&!m.pending&&!m.drill&&P.crAuto===undefined&&m.bots.some(b=>b.some(x=>!x))?crAskSheet():''}${S.rules?rulesSheet(m):''}${m.legcard&&!m.over?legCard(m):''}${m.coachMsg&&!m.over&&!m.pending&&!S.choose&&!S.rules&&!(dcLive&&m.walk!=null&&!OLD)?`<button class="coachtip" data-a="coachx"><b>Tip</b> ${esc(m.coachMsg)}<small>Tap to close</small></button>`:''}`;
}
function seg(act,cur,opts,cls){return `<div class="${cls||'seg'}" role="group">${opts.map(([v,l])=>`<button data-a="${act}" data-v="${v}" aria-pressed="${String(cur)===String(v)}">${l}</button>`).join('')}</div>`}
function allNames(s){return s.mode==='teams'?s.teams.flatMap(t=>t.members):s.players}
function vsLine(s){return s.mode==='teams'?s.teams.map(t=>t.members.join(' & ')).join(' vs '):s.players.join(' vs ')}
function optList(s){
  const gid=s.series?'501':s.game,k=GAMES[gid].kind,a=[];
  if(gid==='koth'){a.push(`First to ${s.kpts||2} points`,`Challengers ${s.kst||501} · King ${(s.kst||501)+100}`)}
  else if((s.series||isMatchKind(k))&&(s.fmt||'bo')!=='bo')a.push(s.fmt==='sets'?`First to ${s.sets||2} sets`:`First to ${s.legs}`); // best of 1, 3, 5 or 7 is picked right above this line
  if(!s.series&&k==='x01'&&s.cstart>1&&gid!=='koth')a.push('Start '+s.cstart);
  if(!s.series&&s.hc&&isMatchKind(k))a.push('Handicap');
  if(s.series||k==='x01')a.push((s.din?'Double in':'Single in')+' · Double out');
  if(!s.series&&k==='killer')a.push('3 lives each');
  if(!s.series&&k==='bobs')a.push('Start on 27 · D1 to Bull');
  return a.length?a:['Standard'];
}
const swRow=(a,on,t,d,v)=>`<button class="lrow rtd" data-a="${a}" data-v="${v??!on}" role="switch" aria-checked="${on}"><span><b>${t}</b><small>${d}</small></span><span class="rt-sw" aria-hidden="true"><i></i></span></button>`;
const hasBots=s=>(s.mode==='teams'?s.teams.flatMap(t=>t.bots||[]):s.pbot||[]).some(Boolean);
function sheet(){
  const s=S.setup,gid=s.series?'501':s.game,k=GAMES[gid].kind,x01=s.series||k==='x01',koth=gid==='koth',f=s.fmt||'bo',sw=[];
  const opt=(t,body,note)=>`<div class="opt"><p class="lbl">${t}</p>${body}${note?`<p class="note">${note}</p>`:''}</div>`;
  let o='';
  if(koth)o+=opt('Challengers start on',seg('kst',s.kst||501,[[301,'301'],[501,'501'],[701,'701']],'segf'),`The King starts 100 higher, on ${(s.kst||501)+100}. Closest to the bull is King; the other two share a score. Only the King scores points, and whoever knocks the King off shoots for the crown.`);
  if(!koth&&(s.series||isMatchKind(k))){
    o+=opt(s.series?'Length of each game':'Match length',seg('fmt',f,[['bo','Best of'],['ft','First to'],['sets','Sets']],'segf')
      +(f==='bo'?seg('legs',s.legs,[[1,'1'],[3,'3'],[5,'5'],[7,'7']],'segf four1')
       :f==='ft'?seg('legs',s.legs,[[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6'],[7,'7']],'segf')
       :`<p class="lbl" style="margin:8px 0 4px">First to</p>${seg('sets',s.sets||2,[[2,'2 sets'],[3,'3 sets'],[4,'4 sets']],'segf')}<p class="lbl" style="margin:8px 0 4px">Each set</p>${seg('legs',[3,5].includes(s.legs)?s.legs:3,[[3,'Best of 3 legs'],[5,'Best of 5 legs']],'segf')}`),
      f==='ft'?`First to ${s.legs} leg${s.legs>1?'s':''} wins.`:'');}
  if(!s.series&&k==='x01'&&!koth)o+=opt('Starting score',seg('cs',s.cstart>1?'c':'std',[['std',String(GAMES[gid].start)],['c','Custom']],'segf')+(s.cstart>1?`<input type="number" id="cstart" data-cs="1" inputmode="numeric" min="2" max="9999" value="${s.cstart}" aria-label="Custom starting score" style="margin-top:8px">`:''),s.cstart>1?'Custom starting scores are casual (unrated).':'');
  if(!koth&&(s.series||isMatchKind(k))&&(f==='sets'||s.legs>1))sw.push(swRow('wb2',!!s.wb2,'Win by two',f==='sets'?'The deciding set needs a two-leg lead. Sudden death after 2 extra legs':'The deciding leg needs a two-leg lead. Sudden death after 2 extra legs',s.wb2?'off':'on'));
  if(x01)sw.push(swRow('din',!!s.din,'Double in','Hit a double to start scoring. Every 01 game ends on one'));
  if(!s.series&&isMatchKind(k)&&s.mode!=='teams'&&s.players.length===2){const v=s.hcv||[0,0];
    sw.push(swRow('hc',!!s.hc,'Handicap',s.hc?`${k==='x01'?'Points taken off the start':'Points to start with'}, worked out from your ratings. Not rated`:'A head start for the weaker player')+(s.hc?`<div class="hcrow">${s.players.map((n,i)=>`<label><span>${esc(n)}</span><input type="number" id="hc${i}" data-hc="${i}" inputmode="numeric" min="0" max="400" value="${v[i]||0}"></label>`).join('')}</div>`:''))}
  if(x01)sw.push(swRow('cohint',S.coHint!==false,'Checkout suggestions',"The best route under your score when you're on a finish"));
  if(sw.length)o+=`<div class="opt swl">${sw.join('')}</div>`;
  if(!s.series&&k==='killer')o+=opt('Rules','','Everyone gets a random number and 3 lives. Hit your own double to become a Killer, then hit other people\'s doubles to take their lives. Last one standing wins.');
  if(s.series)o+=opt('How it goes','','501 first, then Cricket. Tied 1–1? You pick the last game.');
  if(hasBots(s))o+=opt('Bot speed',seg('speed',S.speed||'med',[['slow','Slow'],['med','Medium'],['fast','Fast']],'segf'),'');
  if(s.mode!=='teams'&&!koth)o+='<button class="btn alt" data-a="homeaway">Just keep score: Home vs Away</button><p class="note">No names, nothing saved.</p>';
  return `<div class="scrim" data-a="sheetx"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="sh-t">${s.series?'Chicago':GAMES[gid].name} settings</h2><button class="k q done" data-a="sheetx">Done</button></div>${o}</div>`;
}
function miniBadge(e){const ac=P.accounts[e]||{name:frName(e)},pr=P.profiles[e]||{};const r1=pr.r01!=null?pr.r01.toLocaleString():pr.r01pl?`Placement ${pr.r01pl.g}/5`:'Unrated',r2=pr.rcr!=null?pr.rcr.toLocaleString():pr.rcrpl?`Placement ${pr.rcrpl.g}/5`:'Unrated';
  return `<div class="mini"><span class="pcrest">${crestSvg(ac.crest||'shield')}</span><div><p class="mn">${esc(ac.name)}</p><p class="sub">No. ${String(ac.no||0).padStart(4,'0')}${(ac.no||999)<=100?' · Founding Member':''}</p></div><div class="mr"><span>01</span><b>${esc(r1)}</b><span>Cricket</span><b>${esc(r2)}</b></div></div>`}
function slotStatus(email){const e=(email||'').trim().toLowerCase();return !e?'guest':P.accounts[e]?'found':validEmail(e)?'new':'typing'}
function hcSuggest(s){
  const k=GAMES[s.series?'501':s.game].kind,key=k==='cricket'?'rcr':'r01';
  const r=s.players.map((n,i)=>{const l=(s.pbot||[])[i];return l?(k==='cricket'?Math.round(600+375*mprOf(l)):600+15*avgOf(l)):(P.profiles[((s.pemail||[])[i]||'').toLowerCase()]?.[key]??1000)});
  const d=Math.abs(r[0]-r[1]),spot=k==='cricket'?Math.round(d/10/5)*5:Math.min(300,Math.round(d/3/5)*5),out=[0,0];
  if(d)out[r[0]<r[1]?0:1]=spot;return out;
}
function ratedWhy(s){
  const gid=s.series?'501':s.game,k=GAMES[gid].kind;
  if(fbUsed(s).length)return'Friend bots are just for fun';
  if(s.mode==='teams'||s.players.length!==2)return'Only for two players, one on one';
  if(s.players.some((n,i)=>!(s.pbot||[])[i]&&!validEmail((s.pemail||[])[i])))return'Both players need an account';
  if(!s.series&&!isMatchKind(k))return GAMES[gid].name+' is casual';
  if(!s.series&&k==='x01'&&s.cstart>1)return'Not with a custom starting score';
  if(!s.series&&s.hc)return'Not with a handicap';
  return'';
}
const GART={
  x01:n=>`<svg viewBox="0 0 120 70" aria-hidden="true"><text x="60" y="56" text-anchor="middle" class="gnum">${n}</text></svg>`,
  cricket:()=>`<svg viewBox="0 0 120 70" aria-hidden="true" class="gln"><path d="M20 56 L40 14"/><path d="M52 18 L76 52 M76 18 L52 52"/><circle cx="100" cy="35" r="17"/><path d="M89 24 L111 46 M111 24 L89 46"/></svg>`,
  killer:()=>`<svg viewBox="0 0 120 70" aria-hidden="true" class="gln"><circle cx="60" cy="35" r="24"/><circle cx="60" cy="35" r="11"/><path d="M60 3 V20 M60 50 V67 M28 35 H45 M75 35 H92"/><circle cx="60" cy="35" r="2.5" class="gdot"/></svg>`,
  koth:()=>`<svg viewBox="0 0 120 70" aria-hidden="true" class="gln"><path d="M30 54 L24 20 L44 36 L60 12 L76 36 L96 20 L90 54 Z"/><path d="M32 62 H88"/><circle cx="60" cy="12" r="3" class="gdot"/><circle cx="24" cy="20" r="3" class="gdot"/><circle cx="96" cy="20" r="3" class="gdot"/></svg>`,
  chicago:()=>`<svg viewBox="0 0 120 70" aria-hidden="true"><g class="gchip"><rect x="10" y="16" width="30" height="38" rx="7"/><rect x="45" y="16" width="30" height="38" rx="7"/><rect x="80" y="16" width="30" height="38" rx="7"/></g><text x="25" y="44" text-anchor="middle" class="gsm">501</text><text x="60" y="44" text-anchor="middle" class="gsm">CR</text><text x="95" y="44" text-anchor="middle" class="gsm">?</text></svg>`};
const GGROUPS=[['Match play','The classics',[['501','x01','1–4 or teams'],['301','x01','1–4 or teams'],['cricket','cricket','1–4 or teams'],['chicago','chicago','Best of 3 · 2 sides']]],['Party games','For a group at the board',[['killer','killer','2+ players'],['koth','koth','Exactly 3']]]];
/* ---------- hub screens (sample numbers until real match data exists) ---------- */
let ME=P.me?.name||'You';
const FOCUS={doubles:'Doubles',scoring:'Scoring',cricket:'Cricket',finishing:'Checkouts'};
const DR={loose:["Loosen up","Throw at anything, 3–5 min",3],dbl:["Doubles practice","Pick a double or cycle the common ones",10],sit:["Situational Cricket","Win from mid-game vs a bot",8],gate:["Three-mark game","3 marks a turn, 20 to Bull",5],treble:["Treble scoring","One treble, or 20 to 15",6],cc:["Checkout Challenge","Solo, first to 5",6],ladder:["121 ladder","10 numbers",8],take:["9-dart takeout","9 darts to finish each number",10],pz:["Cricket puzzles","Take the lead",5],nine:["Game of Nine","3 in a row, 20 to 15",7],atd:["Around the doubles","D1 to Bull",7],bobs:["Bob's 27","D1 to Bull",10]};
const FOC={doubles:['dbl','atd','cc'],scoring:['treble','nine','treble'],cricket:['pz','gate','sit'],finishing:['cc','take','ladder','atd']};
const DOPT=['treble','nine','dbl','cc','take','ladder']; // drills with settings you can change inside a training session
// what each drill is set to, for the session list
function dNow(k){const t=S.drs,s=S.ccs,b=S.dbs,q=tkSet();if(k==='take')return q.t==='auto'?'Auto · around '+tkLv():`${TKN[q.t]} · ${(TKR[q.t]||[q.lo,q.hi]).join(' to ')}`;
  if(k==='treble'&&t)return t.tt?`${t.tn} darts at T${t.tt}`:`20 to 15, ${t.tr||3} round${(t.tr||3)>1?'s':''} each`;if(k==='nine'&&t)return `${t.g9} in a row, 20 to 15`;if(k==='dbl'&&b&&b.mode==='one')return `Only ${b.tgt===25?'Bull':'D'+b.tgt}`;
  if(k==='cc'&&s)return `${{easy:'Easy',2:'Medium',3:'Hard',mix:'Mix'}[s.type]}, ${s.rounds?'first to '+s.rounds:'unlimited'}`;if(k==='ladder')return `Start at ${P.ladStart||121}, ${S.ladD||9} darts each`;return DR[k][1]}
function plan(min){const own=!min&&tOwn();if(own)return own.map(x=>[DR[x.k][0],x.m+' min',x.k==='loose'?'Throw at anything, no scoring':dNow(x.k),x.k]);const t=min||S.tmin||20,n=t===10?2:t===20?3:4,w=t===10?3:t===20?4:5,list=tKeys(n);
  return list.map((k,i)=>[DR[k][0],`${i?Math.max(3,Math.round((t-w)/(n-1))):w} min`,k==='loose'?'Throw at anything, no scoring':dNow(k),k])}
// a few matches in: medals, club rank, duels and the weekly board come out. Before that they'd only be in the way
const GATE=3,played=()=>{const p=prof(ME_EMAIL);return (p.games||0)+(p.solo||0)},settled=()=>!!P.me&&!P.me.guest&&(played()>=GATE||clubIx()>0);
// hasn't thrown a dart here yet
const firstDay=()=>!played()&&!P.last&&!Object.values(P.dlog||{}).some(x=>x.length);
const lrow=(a,v,t,d,e='›',num)=>`<button class="lrow" data-a="${a}"${v?` data-v="${v}"`:''}><span><b>${t}</b>${d?`<small>${d}</small>`:''}</span>${num!=null?`<strong>${num}</strong>`:''}<em>${e}</em></button>`;
function firstHome(){return `<button class="pagain hplay hfirst" data-a="quickbot"><span class="pa1">Start here</span><b>Play your first game</b><small>${isNew()?'A quick 301 against an easy bot':'501 against a bot around your level'}</small><i aria-hidden="true">▶</i></button>
  <section class="scard llist">${lrow('tab','play','Score a game with friends','Pick a game, add players, throw')}${lrow('tab','train','Just practice','Drills for doubles, scoring and Cricket')}${isNew()?lrow('gloss','','Darts terms explained','What a leg, a treble and a checkout are'):''}</section>`}
// won your last two against bots? then the bot button offers a harder one
function botUp(){const L=(prof(ME_EMAIL).mlog||[]).filter(x=>x.k==='x01'&&(x.opp||[]).join()==='bot').slice(-2);return !isNew()&&L.length===2&&L.every(x=>x.w)}
/* ---------- Home ---------- who you are, one big button, then today's task. Whatever else needs you waits its turn on one line above the task */
function homeLine(){if(!settled())return '';const k=clubIx(),s=skillOf(ME_EMAIL),r=Math.round(s.rust||0);
  return `<button class="hline" data-a="rankhelp" data-v="r">${k?`<b>${CLUB[k]}</b> `:''}<span>${s.a&&r>=1?`${r} point${r===1?'':'s'} lost to time away`:rkNote(s,k)}</span></button>`}
// a line you can wave away
const nrow=(a,v,t,d,x)=>`<div class="nrow">${lrow(a,v,t,d,'')}<button class="nhide" data-a="${x}" aria-label="Hide: ${t}">✕</button></div>`;
function a2hsRow(){return standalone()||P.a2hsDone||!played()?'':nrow('a2hs','','Add Ton+ to your home screen','Opens full screen and works offline','a2hsno')}
function headsUp(){
  if(P.me&&P.me.guest)return lrow('objoinguest','','Join free','Keep your stats and get a rank');
  const d=duelHome();if(d)return d;
  if(new Date().getDay()===1&&settled()&&P.rcpd!==dayNo())return lrow('view','recap','Your week in darts','Your Monday recap is ready');
  for(const c of [wordRow,lvlUpRow,surveyRow,a2hsRow]){const h=c();if(h)return h}
  return ''}
function todayRow(){if(!P.me||P.me.guest)return '';const t=dayTask(),z=stNow(),row=lrow('todaygo','',t.t,t.done?(z.n?'✓ ':'')+'Done for today':z.cov?"Today's task · a freeze saved your streak":"Today's task",t.done&&!z.n?'✓':z.n?'':'›');
  return z.n?`<div class="nrow">${row}<button class="hsd" data-a="stinfo"><b>${z.n}</b><small>day${z.n===1?'':'s'}</small></button></div>`:row}
function homeSheet(){const k=S.hsh,t={sv:"How's the app so far?",lv:"You've got the hang of it",a2:'Add to home screen'}[k];if(!t)return '';
  return `<div class="scrim" data-a="hshx"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="hs-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="hs-t">${t}</h2><button class="k q done" data-a="hshx">Close</button></div>${k==='sv'?surveyBody():k==='lv'?lvlUpBody():'<p><b>iPhone or iPad</b><br>Tap Share (the square with an arrow), then Add to Home Screen.</p><p><b>Android</b><br>Tap ⋮, then Install app.</p>'}</div>`}
function vHome(){
  const la=P.last,live=S.match&&!S.match.over&&!S.match.sample,g=P.me&&P.me.guest,hr=new Date().getHours();
  const head=`<div class="hhead"><h1 class="h">Good ${hr<12?'morning':hr<18?'afternoon':'evening'}${g?'':', '+esc(ME)}</h1>${homeLine()}</div>`;
  if(firstDay()&&!live)return `<div class="hub home">${head}${firstHome()}${frHome()}${g?`<section class="scard llist">${headsUp()}</section>`:''}</div>`;
  const big=(a,v,t,b,d)=>`<button class="pagain hplay" data-a="${a}"${v?` data-v="${v}"`:''}><span class="pa1">${t}</span><b>${b}</b><small>${d}</small><i aria-hidden="true">▶</i></button>`,up=botUp();
  const bot=`<button class="againc" data-a="quickbot"${up?' data-v="up"':''}>${up?'Try a harder bot':'Play a bot'}</button>`;
  const hero=live?big('view','game','Match in progress',GAMES[S.match.game].name,esc(S.match.players.join(' vs '))):`<div class="againw">${la?big('again','','Play again',esc(gName(la)),esc(vsLine(la))):big('tab','play','Play','New game','501, Cricket and more')}<div class="agst">${la?'<button class="againc" data-a="chglast">Change players</button>':''}${bot}</div></div>`;
  const ask=frHome()||bcHome(),list=(ask?'':headsUp())+todayRow();
  return `<div class="hub home">${head}${hero}${ask}${list?`<section class="scard llist">${list}</section>`:''}</div>${homeSheet()}`;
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
  take:`<svg viewBox="0 0 120 70" aria-hidden="true"><text x="60" y="52" text-anchor="middle" class="gnum" style="font-size:36px">87→0</text></svg>`,
  pz:`<svg viewBox="0 0 120 70" aria-hidden="true" class="gln"><path d="M38 20h14a8 8 0 1 1 16 0h14v14a8 8 0 1 1 0 16v14H38V50a8 8 0 1 0 0-16z"/></svg>`,
  gate:`<svg viewBox="0 0 120 70" aria-hidden="true" class="gln"><path d="M30 56L46 14M54 56L70 14M78 56L94 14"/></svg>`,
  sit:`<svg viewBox="0 0 120 70" aria-hidden="true" class="gln"><path d="M24 54L40 16"/><path d="M50 18L74 52M74 18L50 52"/><path d="M86 35h18M98 27l8 8-8 8"/></svg>`};
const TGROUPS=[['Scoring','Warm up and hit the big numbers',['treble','nine','loose'],'score'],['Doubles & checkouts','Finish the job',['dbl','atd','bobs','cc','take','ladder'],'dbl'],['Cricket','Marks and strategy',['pz','gate','sit'],'cr']];
function dBest(k){if(k==='take')return P.tk&&P.tk.top?'High '+P.tk.top:'';const L=P.dlog?.[k],M=DMETA[k];if(!M||!L||!L.length)return '';const up=M[2],b=(up?Math.max:Math.min)(...L.map(x=>x.v));if(k==='sit')return `${L.filter(x=>x.v).length} won`;const pc=k==='dbl'||k==='treble'||k==='cc'||k==='take';return `Best ${b}${pc?'%':k==='nine'||k==='atd'?' darts':k==='gate'?' turns':''}`}
// what you just did, on top of Train until you leave the page
function sessDone(){const d=S.sdone;if(!d)return '';const z=stNow(),st=z.today?z.n:0;
  return `<section class="scard sdone"><div class="pch"><h2 role="status">Session complete</h2><button class="pfind" data-a="sdonex">Close</button></div><ul class="sdl">${d.k.map(k=>{const x=(P.dlog?.[k]||[]).filter(z=>z.t>=d.t).pop();return `<li><span>${esc(DR[k][0])}</span><b>${k==='loose'?'Done':x?esc(drVal(k,x.v)):'<i>No score</i>'}</b></li>`}).join('')}</ul><p class="note">${d.m} minutes${st?`, and today's task is done. ${st===1?'Day 1 of your streak.':st+' days in a row.'}`:'.'}</p></section>`}
function vTrain(){
  const own=!!tOwn(),f=tFocus(),au=!own&&tAuto(),pl=plan(),t=own?tMins():S.tmin||20,open=!!S.tadj;
  const hero=`<div class="againw"><button class="pagain thero" data-a="trainstart"><span class="pa1">${S.sdone?'Go again':"Today's session"} · ${t} min</span><b>${own?'Your session':esc(FOCUS[f])+' focus'}</b><small>${pl.map(x=>esc(x[0])).join(' · ')}</small><i aria-hidden="true">▶</i></button><button class="againc" data-a="tadj" aria-expanded="${open}">${open?'Done':'Change'}</button></div>`;
  const adj=!open?'':`<section class="scard open">${au?`<p class="twhy">${esc(weakSpots().why)}</p>`:''}
    ${own?`<p class="twhy">Your own drills, ${t} minutes. Tap one to change it.</p>${tRows()}<button class="btn alt tpauto" data-a="tauto">Go back to Picked for you</button>`:`<p class="lbl">Focus</p>${seg('tfocus',au?'auto':f,[['auto','Picked for you'],...Object.entries(FOCUS)],'segf four tfo')}<p class="lbl">Time</p>${seg('tmin',t,[[10,'10 min'],[20,'20 min'],[30,'30 min']],'segf')}<p class="lbl">Drills <span class="sub">· tap one to change it</span></p>${tRows()}`}</section>`;
  const card=(k,th)=>{const b=dBest(k);return `<button class="gcard t-${th}" data-a="dopen" data-v="${k}"><span class="gart">${TART[k]||''}</span><span class="gtx"><b>${esc(DR[k][0])}</b><span>${esc(DR[k][1])}</span>${b?`<small>${esc(b)}</small>`:''}</span></button>`};
  const groups=TGROUPS.map(([g,sub,ks,th])=>`<section class="ggrp"><div class="ggh"><h2>${g}</h2><span>${sub}</span></div><div class="grow n${Math.min(ks.length,3)}${ks.length>3?' many':''}">${ks.map(k=>card(k,th)).join('')}</div></section>`).join('');
  return `<div class="hub play2 train2">
  <div class="shead"><h1 class="h">Train</h1></div>
  ${P.me?.level==='new'||(P.path&&P.path<PATH.length)?pathCard():''}
  ${sessDone()}${hero}${adj}${tryCard()}${groups}
  </div>${S.dsheet?drillSheet(S.dsheet):S.tadd?tAddSheet():''}`;
}
const RULES={loose:'Throw at any target to loosen your arm up. Nothing is scored. When the timer runs out you\'re warm.',sit:'You\'re dropped into a Cricket game already in progress, a few points behind a bot at your level. Play it out normally and win.',dbl:'Throw at one double, or cycle through the common ones for a few minutes each. Tap Hit or Miss for every dart.',gate:'Hit 3 marks on 20 in one turn to move to 19, then down to 15 and the bull. Fall short and you start again at 20.',treble:'Count your trebles each turn. You get your treble rate at the end.',cc:'A finish you\'d often be left on. One visit (3 darts) to take it out. Challenge rounds mix in: one double to hit, or 9 darts to take out a number. Count your own darts and enter the total when you\'re done.',take:'9 darts to finish each number on a double. Type each turn\'s score like a normal game and it counts down for you. If you bust, you go back to where that turn started.',ladder:'Finish the number to go up 10. Miss and it drops 1. Score is the highest number you finished.',pz:'A real Cricket board with a situation filled in. Throw your turn and take the points lead.',nine:'Stay in the 20 wedge for the set number of darts in a row, then 19 down to 15. A dart outside resets that number. Finish with a bull in 3 turns in a row.',atd:'D1 to D20, then the bull. Hit one and your next dart goes at the next double. Score is total darts.',bobs:'Start on 27. Three darts at each double, D1 to D20 then bull. Hits add the double\'s value; miss all three and you lose it.'};
function drillSheet(k){const t=S.drs??={tt:20,tn:33,g9:3},s=S.ccs??={rounds:5,type:'mix',mode:'solo',opp:''};let o='';
  if(k==='treble')o=`<p class="lbl">Treble</p>${seg('drtt',t.tt,[...TBN.map(n=>[n,n]),[0,'All']],'segf tbn')}<p class="lbl">${t.tt?'Darts':'Rounds at each'}</p>${t.tt?seg('drtn',t.tn,[[33,'33'],[66,'66'],[99,'99']],'segf'):seg('drtr',t.tr||3,[[1,'1'],[3,'3'],[5,'5']],'segf')}`;
  if(k==='cc')o=`<p class="lbl">First to</p>${seg('ccr',s.rounds,[[3,'3'],[5,'5'],[10,'10'],[0,'Endless']],'segf')}<p class="lbl">Finishes</p>${seg('cct',s.type,[['easy','Easy ≤40'],['2','Medium'],['3','Hard'],['mix','Mix']],'segf')}${chSeg()}`;
  if(k==='dbl'){const ds=S.dbs??={mode:'cycle',tgt:16};const one=ds.mode==='one',n=ds.n||(one?10:2);o=seg('dbm',ds.mode,[['cycle','Cycle common doubles'],['one','One double']],'segf')+(one?`<div class="dblpick">${[...Array(20)].map((_,i)=>i+1).concat(25).map(n=>`<button class="chip ${ds.tgt===n?'on':''}" data-a="dbt" data-v="${n}">${n===25?'Bull':'D'+n}</button>`).join('')}</div>`:`<p class="sub">D20, D16, D8, D10, D12, D18, D4, Bull</p>`)+`<p class="sub">Throw 3 darts at the double, then tap how many hit (0 to 3). It moves on by itself.</p><p class="lbl">${one?'Visits (3 darts each)':'Times around'}</p>`+seg('dbn',n,one?[[5,'5'],[10,'10'],[15,'15'],[20,'20']]:[[1,'1'],[2,'2'],[3,'3'],[4,'4']],'segf four')}
  if(k==='loose')o=`<p class="lbl">Length</p>`+seg('lsm',S.lsm||4,[[3,'3 min'],[4,'4 min'],[5,'5 min']],'segf');
  if(k==='nine')o=seg('drg9',t.g9,[[3,'3 in a row'],[6,'6 in a row'],[9,'9 in a row']],'segf');
  if(k==='take')o=tkSheet();
  if(k==='ladder')o=`<label class="ladst">Start at <input type="number" data-lad="1" inputmode="numeric" min="61" max="170" value="${P.ladStart||121}" aria-label="Ladder starting number"></label>${seg('ladd',S.ladD||9,[[3,'3 darts'],[6,'6 darts'],[9,'9 darts']],'segf')}`;
  return `<div class="scrim" data-a="dclose"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="ds-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="ds-t">${DR[k][0]}</h2><button class="k q done" data-a="dclose">Close</button></div>
  <p class="sub">${RULES[k]}</p>${o}<button class="btn" data-a="${S.dsave?'dclose':'dstart'}">${S.dsave?'Save':k==='treble'&&!t.tt?`Start · ${(t.tr||3)*18} darts`:'Start'}</button></div>`}
function dlog(k,v,lab){count('drill:'+k);if(k!=='pz'||v)pathDone(k);(P.dlog??={})[k]??=[];P.dlog[k].push({t:Date.now(),v,lab});if(P.dlog[k].length>200)P.dlog[k].shift();saveP()}
const DMETA={dbl:['Doubles practice','Hit %',1],sit:['Situational Cricket','Won',1],treble:['Treble scoring','Treble %',1],cc:['Checkout Challenge','Checkout %',1],take:['9-dart takeout','Finish %',1],pz:['Cricket puzzles','Puzzle rating',1],gate:['Three-mark game','Turns',0],nine:['Game of Nine','Darts',0],atd:['Around the doubles','Darts',0],bobs:["Bob's 27",'Score',1],ladder:['121 ladder','Highest finished',1]};
function vDrillDetail(k){if(k==='take')return tkDetail();const [name,unit,up]=DMETA[k],L=(P.dlog?.[k]||[]).slice(-30),W=600,H=140;
  const lo=Math.min(...L.map(x=>x.v)),hi=Math.max(...L.map(x=>x.v)),pad=(hi-lo)||1,pts=L.map((x,i)=>`${(L.length>1?i/(L.length-1)*W:W/2).toFixed(1)},${(H-10-(x.v-lo)/pad*(H-20)).toFixed(1)}`).join(' ');
  const last=L.slice(-10).reverse();
  return `<div class="hub">${pgHead(name,'dstat','')}
  <section class="card"><div class="tiles2">${L.length?dTiles(k).map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join(''):''}</div>
  ${k==='sit'?'':L.length>1?`<p class="lbl">${unit} over time <span class="sub">· ${up?'higher':'lower'} is better</span></p><svg class="chart" style="height:110px" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${name} trend"><polyline points="${pts}" class="line"/></svg>`:'<p class="sub">Play it twice to see a trend.</p>'}</section>
  <section class="card"><h2>${L.length>10?'Last 10 sessions':'Your sessions'}</h2>${last.length?`<div class="mh">${last.map(x=>`<div class="chal"><span><b>${esc(drVal(k,x.v))}</b><small>${esc(x.lab||'')}</small></span><i class="sub">${new Date(x.t).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</i></div>`).join('')}</div>`:'<p class="sub">No sessions yet.</p>'}</section></div>`}
// the numbers worth keeping for each drill. The first one stands for the drill in the list, the rest show on its own page
function dTiles(k){const L=(P.dlog?.[k]||[]).map(z=>z.v),hi=Math.max(...L),lo=Math.min(...L),w=L.filter(Boolean).length,avg=L.slice(-30),A=Math.round(avg.reduce((a,b)=>a+b,0)/avg.length),av=[drVal(k,A),`Average, last ${avg.length}`],g9=P.g9||{},c=P.cc||{};
  const T={treble:()=>{const t=tbTiles(P.tb||{}).filter(x=>x[0]!=='–');return [[hi+'%','Best treble rate'],av,...(t.length>1?t:[])]},cc:()=>[[(c.solo?c.solo.pct:hi)+'%','Best checkout rate'],av,[c.solo?.avg,'Darts per checkout'],[c.ch?.n?`${c.ch.hit}/${c.ch.n}`:null,'Challenge rounds hit']],
    take:()=>[[hi+'%','Best round']],pz:()=>[[(P.pzr||1000).toLocaleString(),'Puzzle rating'],[hi.toLocaleString(),'Best']],gate:()=>[[lo,'Fewest turns'],av],nine:()=>[[g9[3],'Best, 3 in a row'],[g9[6],'Best, 6 in a row'],[g9[9],'Best, 9 in a row']],
    dbl:()=>[[hi+'%','Best hit rate'],av],sit:()=>[[w+'–'+(L.length-w),'Won–lost'],[Math.round(100*w/L.length)+'%','Won']],atd:()=>[[Math.min(P.atd??lo,lo),'Fewest darts'],av],bobs:()=>[[Math.max(prof(ME_EMAIL).bob27??hi,hi),'Best score'],av],ladder:()=>[[hi,'Highest finish'],av]};
  return T[k]().filter(x=>x[0]!=null)}
function vDrillStats(){if(S.dstat)return vDrillDetail(S.dstat);const lg=k=>P.dlog?.[k]||[],K=Object.keys(DMETA),on=K.filter(k=>lg(k).length).sort((a,b)=>lg(b)[lg(b).length-1].t-lg(a)[lg(a).length-1].t),off=K.filter(k=>!lg(k).length);
  const row=k=>{const n=lg(k).length,[v,l]=dTiles(k)[0];return lrow('dstat',k,DMETA[k][0],`${l} · ${n} session${n===1?'':'s'}`,'›',v)};
  return `<div class="hub">${pgHead('Stats')}${stabSeg('drills')}${on.length?`<section class="scard dnot"><div class="pch"><h2>Your drills</h2></div>${on.map(row).join('')}</section>`:'<section class="card"><p class="sub">Finish a drill and your numbers show up here.</p></section>'}
  ${off.length?`<section class="scard dnot"><div class="pch"><h2>${on.length?'Not tried yet':'Pick one to start'}</h2></div>${off.map(k=>lrow('trygo',k,esc(DR[k][0]),esc(DR[k][1]))).join('')}</section>`:''}</div>`}

/* ---------- Weekly recap ---------- */
function weekStart(off=0){const d=new Date(Date.now()-4*3600e3);const day=(d.getDay()+6)%7;d.setHours(4,0,0,0);d.setDate(d.getDate()-day-7*off);return d.getTime()}
function wk(off){const a=weekStart(off),b=off?weekStart(off-1):Infinity,L=(prof(ME_EMAIL).mlog||[]).filter(x=>x.t>=a&&x.t<b);
  const x=L.filter(z=>z.k==='x01'),c=L.filter(z=>z.k==='cricket'),sum=(A,k)=>A.reduce((s,z)=>s+(z[k]||0),0);
  const D=Object.entries(P.dlog||{}).flatMap(([k,arr])=>arr.filter(z=>z.t>=a&&z.t<b).map(z=>({...z,k})));
  return{n:L.length,w:L.filter(z=>z.w).length,avg:sum(x,'darts')?sum(x,'pts')/sum(x,'darts')*3:null,mpr:sum(c,'cd')?sum(c,'marks')/sum(c,'cd')*3:null,
    co:sum(x,'dAt')?100*sum(x,'dHit')/sum(x,'dAt'):null,hi:Math.max(0,...x.map(z=>z.hi||0)),out:Math.max(0,...x.map(z=>z.out||0)),t180:sum(x,'t180'),dAt:sum(x,'dAt'),drills:D,a,b}}
function vRecap(){const W=wk(0),L=wk(1),f=(v,d=2)=>v==null?'–':(+v).toFixed(d),dl=(a,b,d=2)=>a==null||b==null?'':`<em class="${a>=b?'up':'dn'}">${a>=b?'▲':'▼'} ${Math.abs(a-b).toFixed(d)}</em>`;
  const rh=(P.rh||[]).filter(z=>z.t<W.a),r0=rh.length?rh[rh.length-1]:{r01:null,rcr:null},pm=prof(ME_EMAIL),rd=(now,was)=>now==null?'<small class="plc">Placing</small>':`${now.toLocaleString()}${was!=null?` (${now-was>=0?'+':''}${now-was})`:''}`;
  const byDrill={};W.drills.forEach(z=>{byDrill[z.k]=(byDrill[z.k]||0)+1});
  const days=new Set([...(pm.mlog||[]).filter(z=>z.t>=W.a).map(z=>new Date(z.t-4*3600e3).toDateString()),...W.drills.map(z=>new Date(z.t-4*3600e3).toDateString())]).size;
  let best='Nothing yet this week.';if(W.out>=100)best=`A Ton+ checkout: ${W.out}.`;else if(W.t180)best=`${W.t180} × 180.`;else if(W.out)best=`Best checkout: ${W.out}.`;else if(W.hi)best=`Best turn: ${W.hi}.`;
  let work='Play a few matches so we can spot what to work on.';if(W.co!=null&&W.co<30)work=`Doubles: ${f(W.co,0)}% this week. Try the Doubles drill.`;else if(W.mpr!=null&&W.mpr<2)work=`Cricket scoring: ${f(W.mpr)} MPR. Try the Three-mark game.`;else if(W.avg!=null)work=`Scoring: ${f(W.avg)} average. Treble scoring will push it up.`;
  const cw=weakSpots().weak[0];if(cw)work=`${cw.why} Try ${DR[coDrills(cw.a)[0]][0]}.`;
  const range=new Date(W.a).toLocaleDateString(undefined,{month:'short',day:'numeric'})+' – today';
  return `<div class="hub">${pgHead('Weekly recap','tab','profile',`<span class="sub">${range}</span>`)}
  <section class="card"><h2>Matches</h2><div class="recap"><div><b>${W.n}</b><span>played</span></div><div><b>${W.w}–${W.n-W.w}</b><span>won–lost</span></div><div><b>${days}</b><span>days you threw</span></div></div></section>
  <section class="card"><h2>Averages vs last week</h2><div class="tiles2"><div><b>${f(W.avg)} ${dl(W.avg,L.avg)}</b><span>01 average</span></div><div><b>${f(W.mpr)} ${dl(W.mpr,L.mpr)}</b><span>Cricket MPR</span></div><div><b>${W.co==null?'–':f(W.co,0)+'%'} ${dl(W.co,L.co,0)}</b><span>Checkout %</span></div><div><b>${W.dAt}</b><span>darts at doubles</span></div></div></section>
  <section class="card"><h2>Ratings</h2><div class="tiles2"><div><b>${rd(pm.r01,r0.r01)}</b><span>01${pm.r01!=null?'':' · placing'}</span></div><div><b>${rd(pm.rcr,r0.rcr)}</b><span>Cricket${pm.rcr!=null?'':' · placing'}</span></div></div></section>
  <section class="card"><h2>Highlights</h2><div class="tiles2"><div><b>${W.hi||'–'}</b><span>best turn</span></div><div><b>${W.out||'–'}</b><span>best checkout</span></div><div><b>${W.t180}</b><span>180s</span></div><div><b>${W.drills.length}</b><span>drills finished</span></div></div>
    <p class="sub"><b>Best moment:</b> ${esc(best)}</p></section>
  ${W.drills.length?`<section class="card"><h2>Training</h2><ul class="howto">${Object.entries(byDrill).map(([k,n])=>`<li>${DR[k]?DR[k][0]:k}: ${n} session${n>1?'s':''}</li>`).join('')}</ul></section>`:''}
  <section class="card pzok"><h2>One thing to work on</h2><p>${esc(work)}</p></section>
  </div>`}
function pstat(e){const p=prof(e);return{avg:p.xDarts?p.xPts/p.xDarts*3:null,mpr:p.cDarts?p.cMarks/p.cDarts*3:null,co:p.dAt?100*p.dHit/p.dAt:null,r01:p.r01??null,rcr:p.rcr??null,t180:p.t180||0,hiOut:p.hiOut||0,bestAvg:p.bestAvg||0,t140:p.t140||0,games:p.games||0,sample:!!p.sample}}
const SK=[['rk','Club rank',0],['avg','01 average',2],['mpr','Cricket MPR',2],['co','Checkout %',0],['r01','01 rating',0],['rcr','Cricket rating',0],['t180','180s',0],['hiOut','Best checkout',0],['bestAvg','Best match avg',1]];
// every page that isn't a tab starts the same way: a round ← and its name on one line. The phone's own Back uses the same button
const pgHead=(t,a='tab',v='profile',r='')=>`<div class="shead pkh"><button class="back pgb" data-a="${a}" data-v="${v}" aria-label="Back">←</button><h1 class="h">${t}</h1>${r}</div>`;
// the separate ratings behind the matches: here for anyone who wants them, nowhere else
function rateCard(){const p=prof(ME_EMAIL),r=(k,l,v,pl)=>`<button data-a="rankhelp" data-v="${k}"><b>${v==null?'–':v.toLocaleString()}</b><span>${l}<i class="vh"> rating</i></span>${v==null?`<small>${(pl&&pl.g)||0} of 5 games</small>`:''}</button>`;
  return `<section class="scard"><div class="pch"><h2>Match ratings</h2></div><div class="rts">${r('x','01',p.r01,p.r01pl)}${r('c','Cricket',p.rcr,p.rcrpl)}<button data-a="tab" data-v="battles"><b>${(P.cc?.rating||1000).toLocaleString()}</b><span>Battles</span></button></div></section>`}
function vStats(){
  if(S.stab==='drills')return vDrillStats();if(S.stab==='ach')return vAch();
  const me=pstat(ME_EMAIL),pr=prof(ME_EMAIL),fmt=skFmt;
  const advStats=()=>`  <section class="card"><h2>Your numbers</h2><div class="tiles2 t3">${[[fmt('avg',me.avg,1),'01 average'],[fmt('mpr',me.mpr,2),'Cricket MPR'],(!dblTrack()&&!me.co?['Off','Checkout % <button class="tlink" data-a="cotrack" aria-label="Turn on darts at double to track it">Turn on</button>']:[fmt('co',me.co,0),'Checkout %']),[me.bestAvg||'–','Best match'],[pr.hiLegAvg||'–','Best leg'],[me.hiOut||'–','Best checkout'],[pr.legsWon||0,'Legs won'],[pr.legsWon?(pr.legDarts/pr.legsWon).toFixed(1):'–','Darts a leg'],[pr.leg5||pr.bestLeg||'–','Fewest darts'],[me.t180,'180s'],[pr.t140||0,'140+'],[pr.t100||0,'100+']].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>${me.games?'':'<p class="sub">Play a match to start filling these in.</p>'}</section>
  ${vsPplCard()}
  ${lbCard2()}
`;
  return `<div class="hub">${pgHead('Stats')}${stabSeg('m')}
  ${trendCard()}${rateCard()}${vsCard()}
  <button class="advbtn" data-a="advstats" aria-expanded="${!!S.adv}">${S.adv?'Show less':'Leaderboard and all your numbers'}</button>
  ${S.adv?advStats():''}
  ${mhCard()}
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
  if(!x)return `<div class="hub">${pgHead('Match','view','stats')}<p class="sub">Match not found.</p></div>`;
  let turns='',sum='';const nb=x.players.map(n=>String(n).replace(/ \(bot L[^)]*\)$/,'')),px=a=>{const i=nb.indexOf(a.who);return i>=0?i:a.p},two=x.players.length===2,side=(rows,cell)=>{const L=[[],[]];rows.forEach(r=>L[px(r)].push(cell(r)));return `<div class="t2 t2h"><span>${esc(x.players[0])}</span><i></i><span>${esc(x.players[1])}</span></div>${L[L[0].length>=L[1].length?0:1].map((_,k)=>`<div class="t2">${L[0][k]||'<span></span>'}<i>${k+1}</i>${L[1][k]||'<span></span>'}</div>`).join('')}`};
  if(x.acts){const legs=[[]];x.acts.forEach(a=>{if(a.t==='kk'||a.t==='st')return;legs[legs.length-1].push(a);if(a.t==='o')legs.push([])});const T0=legs.flat(),ok2=two&&T0.every(a=>x.players.includes(a.who)),sc=a=>a.t==='o'?a.v+' out':a.res==='Bust'||a.res==='No double'?a.res:a.v,lf=a=>a.t==='o'?`${a.k} dart${a.k>1?'s':''}`:a.after;
    turns=legs.filter(l=>l.length).map((l,li)=>`<h3 class="legh">Leg ${li+1}</h3>`+(ok2?side(l,a=>`<span class="${a.t==='o'?'out':''}"><b>${esc(sc(a))}</b><small>${esc(lf(a)??'')}</small></span>`):`<div class="scroll"><table class="tt"><thead><tr><th>#</th><th>Player</th><th>Scored</th><th>Left</th></tr></thead><tbody>${l.map((a,k)=>`<tr class="${a.t==='o'?'out':''}"><td>${k+1}</td><td>${esc(a.who)}</td><td>${a.t==='o'?`${a.v} out (${a.k} dart${a.k>1?'s':''})`:esc(sc(a))}</td><td>${a.t==='o'?0:a.after}</td></tr>`).join('')}</tbody></table></div>`)).join('');
    if(x.players.length>1&&T0.every(a=>px(a)>=0)){const T=x.players.map((_,p)=>{const t={a:0,b:0,c:0,h:0,o:0};T0.forEach(a=>{if(px(a)!==p||a.res==='Bust'||a.res==='No double')return;t.h=Math.max(t.h,a.v);if(a.t==='o')t.o=Math.max(t.o,a.v);a.v===180?t.c++:a.v>=140?t.b++:a.v>=100&&t.a++});return t});
      sum=`<div class="scroll"><table class="tt sumt"><thead><tr><th></th>${x.players.map(n=>`<th>${esc(n)}</th>`).join('')}</tr></thead><tbody>${[['100+','a'],['140+','b'],['180s','c'],['High turn','h'],['Best out','o']].map(([l,k])=>`<tr><td>${l}</td>${T.map(t=>`<td>${t[k]||(k==='o'?'–':0)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}}
  else if(x.tlog){const legs={};x.tlog.forEach(t=>{const L=legs[t.leg]??=[],z=L[L.length-1];if(z&&x.players.length>1&&z.who===t.who&&z.l===t.l)return;L.push(t)}); // before 1.15 the winning turn was written down twice
    const dt=l=>/^No /.test(l)?l:String(l).split(' ').join(' · ');
    turns=Object.entries(legs).map(([lg,l])=>`<h3 class="legh">Leg ${lg}</h3>`+(two&&l.every(t=>x.players.includes(t.who))?`<div class="t2w">${side(l,t=>`<span><b>${esc(dt(t.l))}</b></span>`)}</div>`:`<div class="scroll"><table class="tt"><thead><tr><th>#</th><th>Player</th><th>Darts</th></tr></thead><tbody>${l.map((t,k)=>`<tr><td>${k+1}</td><td>${esc(t.who)}</td><td>${esc(dt(t.l))}</td></tr>`).join('')}</tbody></table></div>`)).join('');}
  return `<div class="hub">${pgHead(esc(x.title),'view','stats',`<span class="sub">${esc(x.d)}</span>`)}
  <section class="card"><p style="margin:0"><b>${esc(x.win)}</b>${x.setsWon?` · sets ${x.setsWon.join('–')}`:''} · ${/points$/.test(x.fmt)?'points':'legs'} ${x.won.join('–')} · ${esc(x.fmt)}</p>
  <div class="tiles2${x.players.length===3?' t3':''}">${x.players.map((n,i)=>`<div><b>${esc(x.stats[i].replace(/^\D+/,''))}</b><span>${esc(n)} · ${esc(x.stats[i].replace(/[\d.–]+.*$/,'').trim())}</span></div>`).join('')}</div>${sum}</section>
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
const youNews=()=>!!P.me&&!P.me.guest&&(settled()&&!!(P.ach&&P.ach.n)||cloudOK()&&frIn().length>0);
function vProfile(){const g=!P.me||P.me.guest,h1='<h1 class="vh">You</h1>',fr=!g&&canFriend()&&cloudOK(),n=fr?frSorted().length:0,[e,t]=acTot(),nw=P.ach&&P.ach.n;
  return `<div class="hub youp">${g?'<h1 class="h">You</h1><section class="card guestc"><h2>You\'re playing as a guest</h2><p class="sub">Join free to keep your stats and get a rank.</p><button class="btn" data-a="objoinguest">Join Ton+</button></section>':h1+playerCard(ME_EMAIL)+pcExtras()+frHome()}
  <section class="scard llist">${lrow('stats','','Stats','Averages, records and every match')}${settled()?lrow('achopen','','Medals',`${e} of ${t} earned`,nw?`${nw} new`:'›'):''}${fr?lrow('view','friends','Friends',n?`${n} friend${n===1?'':'s'}`:'Add the people you play with'):''}${g?'':lrow('view','recap','Weekly recap','Your week in darts')}</section>
  <section class="scard llist">${lrow('gear','','Settings','Scoring, caller, bots, account')}${lrow('invite','','Invite a friend','Share a link to Ton+')}</section>
  </div>`;
}

/* ---------- Settings: grouped, each group opens its own page ---------- */
const SGROUPS=[['scoring','Scoring','Entry style, quick scores, checkout routes'],['matches','Matches & bots','Who starts, bot speed, Cricket'],['caller','Caller & sound','When it calls, voice, volume'],['notif','Notifications','Match alerts, reminders, recap'],['display','Display & help','Text size, tour, guide, darts terms'],['pub','What friends see','Your profile and your bot'],['account','Account & privacy','Backup, shared device, sign out, delete'],['testing','Testing','Start over on this device']];
function sPage(k){
  if(k==='scoring')return `${P.me&&!P.me.guest?myNums():''}<p class="lbl">Experience level</p>${seg('lvlset',LVL(),[['new','New'],['beginner','Beginner'],['intermediate','Intermediate'],['expert','Expert']],'segf four')}<p class="note">Changes the help you get: dart-by-dart entry and tips for New, simple routes for Beginner.</p><p class="lbl">Dart-by-dart entry</p>${seg('pdset',(P.pdMode??isNew())?'on':'off',[['on','On'],['off','Off']],'segf')}<p class="lbl">Tap your score to check out</p>${seg('tapo',P.tapOut!==false?'on':'off',[['on','On'],['off','Off']],'segf')}<p class="note">When you're on a finish, tap the number you have left to check it out. It has a dotted gold underline.</p><p class="lbl">Ask darts at double</p>${seg('dbltk',dblTrack()?'on':'off',[['on','On'],['off','Off']],'segf')}<p class="note">${dblTrack()?'On a finish you\'re asked how many darts went at the double, for your checkout %. Busts on a finish ask too.':'Off: a checkout only asks how many darts you used (skipped when it had to be 3). No checkout % tracking.'}</p>
    <p class="lbl">01 quick scores</p>${seg('qk',S.qk||'mine',[['std','Standard'],['mine','My most common']],'segf')}<p class="note">Standard: 26 40 41 43 · 45 60 81 85. My most common swaps in the scores you hit most once you've played about 5 games of 01.</p>
    <p class="lbl">Checkout routes</p>${seg('routes',simpleRoutes()?'simple':'pro',[['simple','Simple'],['pro','Pro']],'segf')}<p class="note">Simple shows easy single-then-double routes. Pro shows the best routes for strong players.</p>`;
  if(k==='matches')return `<p class="lbl">Who starts each new leg</p>${seg('autoalt',P.autoAlt?'on':'off',[['off','Ask every leg'],['on','Always alternate']],'segf')}<p class="lbl">Against bots</p>${seg('botaltset',P.botAlt?'on':'off',[['off','Coin toss'],['on','Take turns, I start']],'segf')}
    <p class="lbl">Bot speed</p>${seg('speed',S.speed||'med',[['slow','Slow'],['med','Medium'],['fast','Fast']],'segf')}
    <p class="lbl">Cricket: next player after 3 darts</p>${seg('crauto',P.crAuto?'on':'off',[['off','Tap Enter'],['on','Automatic']],'segf')}`;
  if(k==='caller')return `<p class="lbl">Caller</p>${seg('sound',mode(),[['off','Off'],['fin','Finishes only'],['all','Every score']],'segf')}<label class="vol"><span>Caller volume</span><input type="range" min="10" max="100" step="10" value="${Math.round((P.vol==null?1:P.vol)*100)}" onchange="setVol(this.value)"></label><p class="note">Finishes only: "You require 81" when a player is on a finish, and "Game shot" on a checkout. Every score: that plus each turn's score, read plainly.</p>${canBuzz()?`<label class="tg"><span>Buzz when you tap a score</span><input type="checkbox" data-a="buzzset" ${P.buzz===false?'':'checked'}></label>`:''}
    <p class="lbl">Caller voice</p>${(()=>{let vs=[];try{vs=speechSynthesis.getVoices().filter(v=>/^en[-_](US|GB)/i.test(v.lang))}catch(e){}const cur=callerVoice();return vs.length?`<div class="vrow"><select class="fbt" aria-label="Caller voice" onchange="setVoice(this.value)">${vs.map(v=>`<option value="${esc(v.name)}" ${cur&&cur.name===v.name?'selected':''}>${esc(v.name.replace(/^(Microsoft|Google) /,'').replace(/ \(.*\)$/,''))} · ${/GB/i.test(v.lang)?'UK':'US'}</option>`).join('')}</select><button class="btn alt" data-a="vtest">Test</button></div><p class="note">Picks the most natural voice on this device. Phones and computers each have their own voices.</p>`:'<p class="note">This device has no built-in voices.</p>'})()}`;
  if(k==='notif')return `${pushSettings()}`;
  if(k==='display')return `<p class="lbl">Text size</p>${seg('tsize',S.tsize||'n',[['n','Normal'],['l','Large']],'segf')}</section><section class="scard llist"><a class="lrow" href="/guide" target="_blank" rel="noopener"><span><b>App guide</b><small>What everything does, with a one-minute video</small></span><em>›</em></a>${lrow('tourgo','','Take the tour again','Four quick steps')}${lrow('gloss','','Darts terms','Every word explained')}${standalone()?'':lrow('a2hs','','Add Ton+ to your home screen','Opens full screen and works offline',INST?'Install':'›')}`;
  if(k==='pub')return `<p class="sub">Choose what friends see when they open your profile.</p>${[['pub_card','Membership card'],['pub_ranks','Ranks and ratings'],['pub_best','Best stats'],['pub_form','Recent form (30 days)']].map(([k,l])=>`<label class="tg"><span>${l}</span><input type="checkbox" id="${k}" data-pub="${k}" ${pubShow(k)?'checked':''}></label>`).join('')}`;
  if(k==='account'){const t=P.lastSync?Math.round((Date.now()-P.lastSync)/60000):null,c=cloudOK();
    const st=/@example\.com$/.test(ME_EMAIL)?'Sample member: stays on this device.':!P.synced?(SB.err?esc(SB.err):'Not backed up yet. Connects when you are online.'):SB.err?esc(SB.err):t==null?'Backed up to your club account.':`Backed up ${t<1?'just now':t+' min ago'}. Your stats follow you to any device you sign in on.`;
    return `${P.me?`<p class="sub">${esc(ME_EMAIL)} · Member #${String((P.accounts[ME_EMAIL]||{}).no||'').padStart(4,'0')}</p><p class="note">${st}</p>${SB.note?`<p class="note">${esc(SB.note)}</p>`:''}
    <label class="tg"><span>This is a shared device<br><small class="sub">Signs out after 1 hour without a tap. For the bar iPad.</small></span><input type="checkbox" data-a="shared" ${P.shared?'checked':''}></label>`:''}</section><section class="scard llist">
    ${P.me?lrow('syncnow','','Sync now','Bring this device and your account in line'):''}
    ${c?lrow('wdopen','','Security word',(P.hasWord?'Set':'Not set yet')+'. Lets you reset a forgotten PIN',P.hasWord?'Change':'Set'):''}
    ${c?lrow('mgopen','','Move an old account here','Made another account before? Bring its games and stats into this one'):''}
    ${lrow('rstopen','','Reset my stats','Start fresh. Keeps your account, member number, ranks and ratings')}
    ${P.me?lrow('signout','',S.soConf?'Tap again to sign out':'Sign out',''):''}
    ${lrow('delopen','','Delete my account','')}</section><p class="note legal"><a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a> · <a href="/terms" target="_blank" rel="noopener">Terms</a></p><section hidden>`}
  if(k==='testing')return `<p class="sub">Start over as a brand-new member on this device.</p><button class="btn alt" data-a="startover">${S.rsure?"Tap again to erase everything here":"Reset and start over"}</button>`;
  return ''}
function vSettings(){const k=S.sp,g=SGROUPS.find(x=>x[0]===k);
  if(g)return `<div class="hub">${pgHead(g[1],'sp','')}<section class="card spage">${sPage(k)}</section>${k==='pub'?myBotCard():''}</div>${homeSheet()}${S.del?deleteSheet():''}${S.rst?resetSheet():''}${S.wd?wordSheet():''}${S.mg?mergeSheet():''}`;
  return `<div class="hub set2">${pgHead('Settings')}<section class="card slist">${SGROUPS.filter(g=>g[0]!=='testing'||P.tester||/[?&]debug=1/.test(location.search)).map(([k,t,d])=>`<button class="srow" data-a="sp" data-v="${k}"><span class="sic" aria-hidden="true">${SICON[k]||''}</span><span><b>${t}</b><small>${d}</small></span><i aria-hidden="true">›</i></button>`).join('')}</section>
  <section class="scard llist"><button class="lrow" data-a="view" data-v="whatsnew"><span><b>What's new</b><small>v${APPV} · ${esc(CHANGELOG[0].t)}</small></span><em>›</em></button><button class="lrow fbl" data-a="fbopen"><span><b>Send feedback or report a bug</b><small>Goes straight to the club admin</small></span><em>Report</em></button></section></div>`}
const SICON={scoring:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/></svg>',matches:'<svg viewBox="0 0 24 24"><path d="M4 20L20 4M14 4h6v6M4 4l6 6M14 14l6 6M20 14v6h-6"/></svg>',caller:'<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',notif:'<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',display:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',pub:'<svg viewBox="0 0 24 24"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/></svg>',account:'<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8.4-8 9-4.6-.6-8-4.5-8-9V6z"/></svg>',testing:'<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/></svg>'};

let WL=null;
function isLive(){return (S.view==='game'&&!!S.match&&!S.match.over)||(S.view==='cc'&&!!S.cc&&!S.cc.over)||(S.view==='dr'&&!!S.dr&&!drDone(S.dr))}
async function wake(on){try{if(on&&!WL&&navigator.wakeLock&&document.visibilityState==='visible'){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}else if(!on&&WL){await WL.release();WL=null}}catch(e){WL=null}}
document.addEventListener('visibilitychange',()=>{const s=S&&S.sess;if(s&&!s.up&&document.visibilityState==='hidden'&&!s.pausedAt)s.pausedAt=Date.now();if(document.visibilityState==='visible'&&S)wake(isLive())});

/* ---------- Training session runner: timer per drill, extend or move on ---------- */
function flashT(t){CEL={big:'✓',sub:t};render()}
function sessGo(){if(S.dr&&S.dr.k==='take')tkSave(S.dr);const s=S.sess,k=s.keys[s.i];s.end=Date.now()+s.mins[s.i]*60000;s.up=false;S.sessMenu=false;S.match=null;S.dr=null;S.cc=null;S.dsheet=k;H.dstart()}
function dblFinish(d){d.over=true;const tot=d.list.reduce((a,x)=>[a[0]+(d.hits[x]||0),a[1]+(d.darts[x]||0)],[0,0]);dstAdd(d);if(tot[1])dlog('dbl',Math.round(100*tot[0]/tot[1]),`${tot[0]}/${tot[1]} · ${d.list.length>1?'cycle':'D'+d.list[0]}`);render()}
function sessActive(){const s=S&&S.sess;if(!s)return false;const k=s.keys[s.i];
  if(['treble','atd','ladder','take','nine','dbl','loose'].includes(k))return S.view==='dr'&&S.dr?.k===k;
  if(k==='cc')return S.view==='cc'&&!!S.cc&&!S.cc.battle;
  if(k==='pz'||k==='gate'||k==='sit')return S.view==='game'&&S.match?.drill?.k===k;
  if(k==='bobs')return S.view==='game'&&S.match?.kind==='bobs';return false}
function fmtT(ms){const t=Math.max(0,Math.ceil(ms/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function tickTimer(){const el=document.getElementById('stimer');if(!el)return;const s=S&&S.sess;
  if(!s){el.hidden=true;return}el.hidden=false;const left=s.end-Date.now();el.textContent=(s.up?"Time's up":s.pausedAt?'Paused '+fmtT(s.end-s.pausedAt):fmtT(left))+' · '+(s.i+1)+'/'+s.keys.length;el.classList.toggle('up',!!s.up)}
setInterval(()=>{const d=S&&S.view==='dr'&&S.dr;if(d&&d.k==='loose'&&!d.over){const e=document.getElementById('lstime');if(Date.now()>=d.end){d.over=true;count('drill:loose');render()}else if(e)e.textContent=fmtT(d.end-Date.now())}},1000);

setInterval(()=>{const s=S&&S.sess;if(!s)return;const act=sessActive()&&document.visibilityState==='visible';
  if(!act){if(!s.pausedAt&&!s.up)s.pausedAt=Date.now();tickTimer();return}if(s.pausedAt){s.end+=Date.now()-s.pausedAt;s.pausedAt=null}if(!s.up&&Date.now()>=s.end){s.up=true;render();return}tickTimer()},1000);
function sessSheet(){const s=S.sess,k=s.keys[s.i],nx=s.keys[s.i+1];
  return `<div class="scrim" data-a="sessclose"></div><div class="sheet" id="sheet" role="dialog" aria-label="${s.up?"Time's up":DR[k][0]}" aria-modal="true" tabindex="-1"><div class="grab"></div>
  <div class="shead"><h2>${s.up?"Time's up":DR[k][0]}</h2>${s.up?'':'<button class="k q done" data-a="sessclose">Close</button>'}</div>
  <p class="sub">${s.up?`${DR[k][0]} · drill ${s.i+1} of ${s.keys.length}`:`${fmtT(s.end-Date.now())} left on this drill`}</p>
  <p class="lbl">Keep playing ${DR[k][0]}</p><div class="segf">${[1,2,3,4,5].map(n=>`<button data-a="sessadd" data-v="${n}">+${n} min</button>`).join('')}</div>
  ${!sessActive()?`<button class="btn" data-a="sessback">Back to ${DR[k][0]}</button>`:''}<button class="btn${sessActive()?'':' alt'}" data-a="sessnext"${sessActive()?'':' style="margin-top:8px"'}>${nx?'Next: '+DR[nx][0]:'Finish session'}</button>
  <button class="btn alt" data-a="sessend" style="margin-top:8px">End session</button></div>`}

/* ---------- First run: one form, one question ---------- */
const COUNTRIES=[['US','United States'],['CA','Canada'],['GB','United Kingdom'],['IE','Ireland'],['AU','Australia'],['NZ','New Zealand'],['NL','Netherlands'],['DE','Germany'],['BE','Belgium'],['ZA','South Africa'],['PH','Philippines'],['MX','Mexico'],['XX','Other']];
const obNew=x=>({step:3,email:'',name:'',pin:'',word:'',country:obHere(),mkt:false,...x});
// where the phone thinks it is, if that's on the list
function obHere(){try{const c=(navigator.language||'').split('-')[1];if(COUNTRIES.some(x=>x[0]===c))return c}catch(e){}return 'US'}
const obDepth=()=>{const o=S.ob||{},g=o.fromGuest?1:0;return o.step==='fp'?2+g:o.step==='si'?1+g:o.step===3?1:0};
const obHead=t=>{const o=S.ob;return `<div class="shead pkh"><button class="back pgb" data-a="${o.step==='fp'?'obsi':!o.fromGuest?'obhi':o.step==='si'?'objoin':'obback'}" aria-label="Back">←</button><h1 class="h">${t}</h1></div>`};
function vWelcome(){let o=S.ob??=obNew({step:'hi'});if(o.step===4&&!P.me)o=S.ob=obNew({note:o.note});const st=o.step;
  // the front door: what it is, and the three ways in. A phone that somebody signed out of offers Sign in first
  if(st==='hi'){const dv=!!P.devOf,join=c=>`<button class="${c}" data-a="objoin">${c==='btn'?'Join free':'New here? Join free'}</button>`,sin=c=>`<button class="${c}" data-a="obsi">${c==='btn'?'Sign in':'Already a member? Sign in'}</button>`;return `<div class="ob obw"><div class="obart">${OLD?'<span class="obcrest">'+(document.querySelector('.brand svg')?.outerHTML||'')+'</span>':bdSvg([{x:-6,y:104},{x:4,y:101},{x:11,y:105}],null)+'<b>180</b>'}</div><h1 class="h">There’s always somebody to play</h1><p class="sub"${o.note?' role="status"':''}>${o.note?esc(o.note):'Keep score, train, and find out how good you are.'}</p>
    ${dv?sin('btn'):join('btn')}<button class="btn alt" data-a="obguest">Just score a game</button>${dv?join('lnk'):sin('lnk')}</div>`}
  if(st==='si')return `<div class="ob">${obHead('Sign in')}${o.note?`<p class="sub">${esc(o.note)}</p>`:''}
    <label class="obf"><span>Email</span><input data-ob="email" type="email" inputmode="email" autocomplete="email" value="${esc(o.email||'')}" placeholder="you@email.com"></label>
    <label class="obf"><span>4-digit PIN</span><input data-ob="pin" type="password" inputmode="numeric" maxlength="4" value="${esc(o.pin||'')}" placeholder="••••"></label>
    ${o.err?`<p class="err" role="alert">${esc(o.err)}</p>`:''}
    <button class="btn" data-a="obsignin" ${o.busy?'disabled':''}>${o.busy?'Signing in…':'Sign in'}</button>
    <div class="obskip"><button class="lnk fpl" data-a="fpgo">Forgot your PIN?</button><button class="lnk" data-a="objoin">New here? Join</button></div>
    <p class="note">Signing in here signs you out of any other device.</p></div>`;
  if(st==='fp')return `<div class="ob">${obHead('Forgot your PIN?')}<p class="sub">Enter the security word you chose when you joined, then pick a new PIN.</p>
    <label class="obf"><span>Email</span><input data-ob="email" type="email" inputmode="email" autocomplete="email" value="${esc(o.email||'')}" placeholder="you@email.com"></label>
    <label class="obf"><span>Security word</span><input data-ob="word" autocomplete="off" maxlength="40" value="${esc(o.word||'')}" placeholder="Your security word"></label>
    <label class="obf"><span>New 4-digit PIN</span><input data-ob="pin" type="password" inputmode="numeric" maxlength="4" value="${esc(o.pin||'')}" placeholder="••••"></label>
    ${o.err?`<p class="err" role="alert">${esc(o.err)}</p>`:''}
    <button class="btn" data-a="fpword" ${o.busy?'disabled':''}>${o.busy?'Saving…':'Set new PIN and sign in'}</button>
    <p class="note">No security word yet, or can't remember it? Ask the club admin to reset your PIN.</p></div>`;
  if(st===3)return `<div class="ob obj">${obHead('Join')}${o.note?`<p class="sub" role="status">${esc(o.note)}</p>`:''}
    <label class="obf"><span>Email</span><input id="ob_email" data-ob="email" type="email" inputmode="email" autocomplete="email" value="${esc(o.email)}" placeholder="you@email.com"></label>
    <label class="obf"><span>Name</span><input data-ob="name" autocomplete="nickname" maxlength="20" value="${esc(o.name)}" placeholder="What people call you at the board"></label>
    <label class="obf"><span>4-digit PIN</span><input data-ob="pin" type="password" inputmode="numeric" maxlength="4" pattern="\\d{4}" value="${esc(o.pin)}" placeholder="••••"></label>
    <label class="obf"><span>Security word</span><input data-ob="word" autocomplete="off" maxlength="40" value="${esc(o.word||'')}" placeholder="Resets your PIN if you forget it"></label>
    <div class="obmin"><label><span class="vh">Country</span><select data-ob="country">${COUNTRIES.map(([c,n])=>`<option value="${c}" ${o.country===c?'selected':''}>${n}</option>`).join('')}</select></label><label class="obck"><input type="checkbox" data-ob="mkt" ${o.mkt?'checked':''}> <span>Send me news</span></label></div>
    ${o.err?`<p class="err" role="alert">${esc(o.err)}</p>`:''}
    <button class="btn" data-a="obsign" ${o.busy?'disabled':''}>${o.busy?'Creating…':'Join free'}</button><div class="obskip"><button class="lnk" data-a="obsi">Already a member? Sign in</button></div><p class="note legal">By joining you agree to the <a href="/terms" target="_blank" rel="noopener">Terms</a> and <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a>.</p></div>`;
  return `<div class="ob"><h1 class="h">How well do you play?</h1><p class="sub">This sets up the app and your first bot. It learns the rest from your games.</p>
    ${[['new','New to darts','Tap each dart, with tips as you go'],['beginner','I play now and then','Simple checkout routes, friendly bots'],['intermediate','I play a lot','Full checkout routes, tougher bots']].map(([k,t,d])=>`<button class="drow lvl" data-a="obl" data-v="${k}"><span><b>${t}</b><small>${d}</small></span><i aria-hidden="true">›</i></button>`).join('')}</div>`;
}
// Old Safari (iOS 12/13): buttons can't be flex/grid containers and `gap` is
// dropped. Detect once; after each render wrap such buttons and re-apply gaps
// (collected at build time into window.__GAPS) as margins / grid-gap.