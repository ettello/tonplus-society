// ---------- Score duels + weekly leaderboard ----------
// Duels: same drill, same numbers, 3 days to play; their score stays hidden until you've played.
// Ties go to one checkout, fewest darts. Weekly board: best of 3 tries, resets Monday 12am Eastern.
const DNAME={bobs:"Bob's 27",cc:'Checkout Challenge'};
const LVLAB={new:'New',beginner:'Beg',intermediate:'Int',expert:'Exp'};
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function seedNums(seed,n){const r=rng(seed),out=[];while(out.length<n){const pool=r()<.5?CC_POOL[2]:CC_POOL[3];const x=pool[Math.floor(r()*pool.length)];if(x!==out[out.length-1])out.push(x)}return out}
function weekKey(){const d=new Date(new Date().toLocaleString('en-US',{timeZone:'America/New_York'}));const k=(d.getDay()+6)%7;d.setDate(d.getDate()-k);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const hashStr=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const social=(event,x)=>fetch('/api/social',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({device:devId(),event,...x})}).catch(()=>{});
const left=t=>{const ms=Date.parse(t)-Date.now();if(ms<=0)return 'expired';const h=Math.floor(ms/3600e3);return h>=24?`${Math.floor(h/24)}d ${h%24}h left`:`${h}h left`};

async function duelsLoad(force){if(!cloudOK())return;if(S.dLoading||(!force&&(S.duels||S.dErr)&&Date.now()-(S.dAt||0)<30e3))return;S.dLoading=1;S.dErr='';
  try{S.duels=(await rpc('duel_list',{p_device:devId()}))||[];S.dAt=Date.now()}catch(e){S.dErr=isOff(e)?'Offline. Duels need a connection.':e.message;S.dAt=Date.now()}S.dLoading=0;if(S.view==='battles'||S.view==='home')render()}
// opening Battles, or coming back to it, asks again: somebody may have just sent you one
function fresh(){const t=Date.now()-3e3;if((S.dAt||0)<t)S.dAt=0;['bobs','cc'].forEach(k=>{const b=S['b_'+k];if(b&&b.at<t)b.at=0})}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&S&&S.view==='battles'&&!S.dsh&&!S.bsheet){fresh();duelsLoad();boardLoad(S.bdrill||'bobs')}});
async function boardLoad(drill,force){if(!cloudOK())return;const k='b_'+drill;if(S['L'+k]||!force&&Date.now()-Math.max((S[k]||{}).at||0,S['E'+k]||0)<30e3)return;S['L'+k]=1;
  try{const r=await rpc('board_get',{p_device:devId(),p_drill:drill,p_prev:false});S[k]={...r,at:Date.now()};if(P.champs==null||P.champWk!==weekKey()){const e=ME_EMAIL;rpc('board_wins',{p_device:devId()}).then(n=>{if(e!==ME_EMAIL)return;P.champs=n;P.champWk=weekKey();saveP()},()=>{})}}catch(e){S['E'+k]=Date.now()}S['L'+k]=0;if(S.view==='battles')render()}

// start a scored attempt: a duel turn, a duel tiebreak, or a weekly-board try
function compPlay(ctx){count('feature:'+ctx.type);
  if(ctx.tb){S.ccs={rounds:1,type:'mix',mode:'solo',opp:''};S.ccFrom='battles';H.ccgo();Object.assign(S.cc,{fixed:1,nums:seedNums(ctx.tb,1),comp:ctx,chal:ctx.them});render();return}
  if(ctx.drill==='bobs'){const m=newMatch({game:'bobs',mode:'single',players:[ME],pemail:[ME_EMAIL],pbot:[null],legs:1,din:false});m.comp=ctx;begin(m);return}
  S.ccs={rounds:10,type:'mix',mode:'solo',opp:''};S.ccFrom='battles';H.ccgo();Object.assign(S.cc,{fixed:10,nums:chMix(seedNums(ctx.seed,10),ctx),comp:ctx,chal:ctx.them||'this week\'s board'});render()}
async function compDone(ctx,score){if(ctx.sent)return;ctx.sent=1;ctx.note='Sending your score…';const bd=ctx.type==='board',fn=bd?'board_submit':'duel_submit',args=bd?{p_device:devId(),p_drill:ctx.drill,p_score:score}:{p_device:devId(),p_id:ctx.id,p_score:score};
  try{const r=await rpc(fn,args);
    if(bd){ctx.left=r.tries_left;ctx.note=`${r.improved?`New weekly best: ${score}${ctx.drill==='cc'?' darts':''}.`:`Your best this week is still ${r.best}.`} ${r.tries_left} ${r.tries_left===1?'try':'tries'} left.`;S['b_'+ctx.drill]=null;social('board',{drill:ctx.drill})}
    else{let sc='';if(r.status==='done')try{S.duels=await rpc('duel_list',{p_device:devId()});const d=(S.duels||[]).find(x=>x.id===ctx.id);if(d&&d.my_score!=null&&d.their_score!=null&&!ctx.tb)sc=`, ${d.my_score} to ${d.their_score}${d.drill==='cc'?' darts':''}`}catch(x){}
      ctx.won=r.status==='done'?!!r.won:null;ctx.note=r.status==='done'?(r.won?`You beat ${ctx.them}${sc}!`:`${ctx.them} won this one${sc}.`):r.status==='tiebreak'?`Tied with ${ctx.them}. One checkout decides it.`:`Score sent. Waiting for ${ctx.them}.`;if(r.status!=='open')social('duel_done',{id:ctx.id});if(!sc)S.duels=null}
  }catch(e){if(isOff(e)){outbox(fn,args);ctx.note="You're offline. Your score goes up when you're connected."}else{ctx.note=e.message;ctx.sent=0}}
  S.compNote=ctx.note;render()}
// on the screen you finish on: how the duel or the board try went, and where to next
function compCard(ctx){const bd=ctx.type==='board',more=bd&&ctx.left>0;return `<section class="compc${ctx.won?' won':''}"><p class="lbl">${bd?"This week's board":'Duel with '+esc(ctx.them)}</p><b role="status">${esc(ctx.note||'Sending your score…')}</b><div class="row2">${more?`<button class="btn" data-a="boardplay" data-v="${ctx.drill}">Play again</button>`:''}<button class="btn${more?' alt':''}" data-a="tab" data-v="battles">${bd?'See the board':'See the duel'}</button></div></section>`}

function duelRow(d){const mine=d.my_score!=null,st=d.status;let txt,act='';
  if(st==='expired')txt='Expired · no result';
  else if(st==='done'){const a=d.my_score,b=d.their_score;txt=`${d.won?'You won':'You lost'} · ${a}–${b}${d.drill==='cc'?' darts':''}`}
  else if(st==='tiebreak'){txt=d.my_tb==null?'Tied! One checkout, fewest darts':'Tiebreak sent · waiting';if(d.my_tb==null)act='tb'}
  else if(!mine){txt=`Your turn · ${left(d.expires_at)}`;act='play'}
  else txt=`${d.their_played?'Settling…':'Waiting for '+esc(d.them)} · ${d.drill==='cc'?`you took ${d.my_score} darts`:`you scored ${d.my_score}`}`;
  return `<div class="duel${st==='done'?(d.won?' won':' lost'):''}"><span><b>${esc(d.them)}</b><small>${DNAME[d.drill]} · ${txt}</small></span>${act?`<button class="btn" data-a="duelplay" data-v="${d.id}">${act==='tb'?'Tiebreak':'Play'}</button>`:''}</div>`}

// Home only says so when it's your turn
function duelHome(){if(!cloudOK()||!P.me||P.me.guest)return '';if(Date.now()-(S.dAt||0)>3e5)duelsLoad();const L=(S.duels||[]).filter(d=>d.status==='open'&&d.my_score==null||d.status==='tiebreak'&&d.my_tb==null);return L.length?`${lrow('tab','battles',L.length>1?`${L.length} duels are waiting for you`:`${esc(L[0].them)} is waiting for you`,L.length>1?'Your turn in each':`${DNAME[L[0].drill]} · ${left(L[0].expires_at)}`,'Play')}`:''}
function duelsCard(){if(!cloudOK())return `<section class="card"><h2>Duels</h2><p class="sub">Sign in to a club account to duel friends.</p></section>`;
  duelsLoad();const L=S.duels||[],open=L.filter(d=>d.status==='open'||d.status==='tiebreak'),done=L.filter(d=>d.status==='done'||d.status==='expired').slice(0,5);
  const off=/offline/i.test(S.compNote||'');if(S.duels&&!L.length&&!off&&!S.dErr)return ''; // Challenge a friend, right above, says what this is
  return `<section class="card"><div class="ch"><h2>Duels ${betaTag('duels')}</h2><span class="sub">3 days to play</span></div>
  ${off?`<p class="cnote" role="status">${esc(S.compNote)}</p>`:''}${S.dErr?`<p class="err">${esc(S.dErr)}</p>`:''}
  <div class="duels">${!S.duels?(S.dErr?'':'<p class="sub">Loading…</p>'):!L.length?'<p class="sub">No duels yet. Challenge a friend: you both play the same drill, best score wins.</p>':open.map(duelRow).join('')+(done.length?`<p class="lbl">Recent</p>${done.map(duelRow).join('')}`:'')}</div></section>`}

function boardCard(){if(!cloudOK())return '';const dr=S.bdrill||'bobs';boardLoad(dr);const B=S['b_'+dr],my=P.me&&P.me.level,all=B&&B.rows||[],rows=all.filter(r=>!S.bmine||r.level===my);
  const me=all.find(r=>r.me),top=rows.slice(0,10),tries=me?3-me.tries:3;
  return `<section class="card wboard"><div class="ch"><h2>This week's board ${betaTag('board')}</h2><span class="sub">Resets Monday</span></div>
  ${seg('bdrill',dr,[['bobs',"Bob's 27"],['cc','Checkout']],'segf')}
  <p class="note">${dr==='bobs'?"Highest Bob's 27 score.":chOn({type:'board'})?'Same 8 finishes and 2 challenge doubles for everyone. Fewest darts.':'Same 10 finishes for everyone this week. Fewest darts.'} Best of 3 tries.</p>
  <ol class="lb2">${!B?`<li class="none">${S['Eb_'+dr]?"Can't load the board right now.":'Loading…'}</li>`:!top.length?'<li class="none">No scores yet this week. Be the first.</li>':top.map(r=>`<li class="${r.me?'me':''}${r.pos<=3?' top':''}"><span class="pos">${r.pos}</span><b>${esc(r.name)}</b>${r.level?`<i class="lvb">${LVLAB[r.level]||''}</i>`:''}<span class="sc">${r.best}${dr==='cc'?' darts':''}</span></li>`).join('')}${me&&rows.includes(me)&&!top.includes(me)?`<li class="me"><span class="pos">${me.pos}</span><b>${esc(me.name)}</b><span class="sc">${me.best}</span></li>`:''}</ol>
  ${all.length>1||S.bmine?`<label class="tg"><span>My level only</span><input type="checkbox" data-a="bmine" ${S.bmine?'checked':''}></label>`:''}
  <button class="btn" data-a="boardplay" ${tries>0?'':'disabled'}>${tries>0?`Play · ${tries} ${tries===1?'try':'tries'} left`:'No tries left this week'}</button>
  ${me||B&&B.hidden?`<label class="tg"><span>Hide me from the board<br><small class="sub">Your scores still count for you.</small></span><input type="checkbox" data-a="bhide" ${B&&B.hidden?'checked':''}></label>`:''}</section>`}

function duelSheet(){const ds=S.dsh;const rec=[...new Set([...frSorted().map(f=>f.e),...(P.recent||[])])].filter(e=>e!==ME_EMAIL&&!/@(example\.com|tonplus\.local)$/.test(e)).slice(0,12);
  return `<div class="scrim" data-a="duelx"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="du-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="du-t">Challenge a friend</h2><button class="k q done" data-a="duelx">Close</button></div>
  <p class="lbl">Drill</p>${seg('dudrill',ds.drill,[['bobs',"Bob's 27"],['cc','Checkout Challenge']],'segf')}
  <p class="note">${ds.drill==='bobs'?'Doubles 1 to the bull. Highest score wins.':'The same 10 finishes for both of you. Fewest darts wins.'} They get 3 days. Ties: one checkout, fewest darts.</p>
  <p class="lbl">Who</p>${rec.length?`<div class="ptiles duelt">${rec.map(e=>`<button class="ptile${ds.email===e?' on':''}" data-a="dupick" data-v="${esc(e)}" aria-pressed="${ds.email===e}">${face(e,frName(e))}<b>${esc(frName(e))}</b></button>`).join('')}</div>`:''}
  <input data-du="email" type="email" inputmode="email" enterkeyhint="send" value="${esc(rec.includes(ds.email)?'':ds.email||'')}" placeholder="${rec.length?'Or type an email':'Their email'}" aria-label="Friend's email" autocomplete="off" style="width:100%;min-height:48px;margin:8px 0">
  ${ds.err?`<p class="err" role="alert">${esc(ds.err)}</p>`:''}
  <button class="btn" data-a="duelsend" ${ds.busy?'disabled':''}>${ds.busy?'Sending…':'Send and play my turn'}</button></div>`}

Object.assign(H,{
  chalnew(){if(!cloudOK()){S.dErr='Sign in to a club account to duel friends.';render();return}S.dsh={drill:'bobs',email:''};render()},
  duelx(){S.dsh=null;render()},dudrill(v){S.dsh.drill=v;render()},dupick(v){S.dsh.email=S.dsh.email===v?'':v;render()},
  async duelsend(){const ds=S.dsh,e=(ds.email||'').trim().toLowerCase();ds.err='';if(!validEmail(e)){ds.err='Enter their email.';render();return}ds.busy=1;render();
    try{const r=await rpc('duel_create',{p_device:devId(),p_email:e,p_drill:ds.drill});S.dsh=null;S.duels=null;social('duel_new',{id:r.id});count('feature:duel-sent');compPlay({type:'duel',at:Date.now(),id:r.id,drill:ds.drill,seed:r.seed,them:r.to})}
    catch(x){ds.busy=0;ds.err=isOff(x)?"You're offline.":x.message;render()}},
  duelplay(id){const d=(S.duels||[]).find(x=>x.id===id);if(!d)return;S.compNote='';compPlay({type:'duel',at:Date.parse(d.created_at),id,drill:d.drill,seed:d.seed,them:d.them,tb:d.status==='tiebreak'?d.tb_seed:0})},
  bdrill(v){S.bdrill=v;render()},bmine(){S.bmine=!S.bmine;render()},
  async bhide(){const B=S['b_'+(S.bdrill||'bobs')];try{await rpc('board_hide',{p_device:devId(),p_hidden:!(B&&B.hidden)});S.b_bobs=S.b_cc=null}catch(e){}render()},
  boardplay(v){const dr=v||S.bdrill||'bobs';S.compNote='';compPlay({type:'board',drill:dr,seed:hashStr(weekKey()+'|cc')})}
});
document.addEventListener('input',e=>{const t=e.target;if(t.matches&&t.matches('[data-du]')&&S.dsh)S.dsh[t.dataset.du]=t.value});
