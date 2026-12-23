/* ---------- Friends list + the "Who's playing?" sheet ----------
   Friends are a personal shortcut list saved with your account (P.friends, synced in your own data).
   A friend still enters their own PIN on your device, because the match changes their stats.
   P.frOf remembers whose list is on this device, so it never shows up under another account. */
var PTR={}; // wrong PIN tries per player, until the app is reopened
function friendList(){return P.friends&&P.frOf===ME_EMAIL?P.friends:[]}
function isFriend(e){return friendList().some(f=>f.e===e)}
function canFriend(){return !!(P.me&&!P.me.guest)}
function frName(e){const a=P.accounts[e],f=friendList().find(x=>x.e===e);return a&&a.name||f&&f.n||e}
function frSave(list){P.friends=list;P.frOf=ME_EMAIL;saveP();syncSoon(1500)}
function frPut(e){if(!canFriend()||!e||e===ME_EMAIL||isFriend(e))return;frSave([...friendList(),{e,n:frName(e),no:(P.accounts[e]||{}).no||0}]);count('feature:friend-add')}
function frAcct(e){const f=friendList().find(x=>x.e===e);if(!P.accounts[e]&&f)P.accounts[e]={name:f.n,no:f.no,remote:1}}
function frRank(e){const p=P.profiles[e]||{},u=((P.pubs||{})[e]||{}).stats;return u&&u.sh&&!(u.sh.card&&u.sh.ranks)?'Ranks hidden':p.r01!=null?`${rkOf(p.r01)} · ${p.r01}`:p.rcr!=null?`Cricket ${rkOf(p.rcr)} · ${p.rcr}`:'Not rated yet'}
function memberIn(e,r){P.accounts[e]={...(P.accounts[e]||{}),name:r.name,no:r.member_no,remote:1};const pr=prof(e);if(r.r01!=null)pr.r01=r.r01;if(r.rcr!=null)pr.rcr=r.rcr;if(r.crest)P.accounts[e].crest=r.crest;(P.pubs??={})[e]={cc:r.country,since:r.since,stats:r.stats||null}}
// Names and ranks refresh quietly, at most once an hour
async function frRefresh(){if(!cloudOK()||Date.now()-(S.frAt||0)<3600e3)return;S.frAt=Date.now();
  for(const f of friendList().slice(0,30)){try{const r=await rpc('find_player',{p_email:f.e});if(r){memberIn(f.e,r);f.n=r.name;f.no=r.member_no}}catch(x){if(isOff(x))return}}saveP()}
function pinFresh(e){const a=P.accounts[e];return !!a&&Date.now()-((P.pinOk||{})[e]||0)<72e5&&(!a.remote||!!confirmTok(e))}
function crestOf(e){return crestSvg((P.accounts[e]||{}).crest||'shield')}

/* ----- sheet: who is in this spot? ----- */
function psSlots(){const s=S.setup;return s.mode==='teams'?s.teams.flatMap((t,ti)=>(t.emails||[]).map((x,j)=>[`t:${ti}:${j}`,(x||'').toLowerCase()])):(s.pemail||[]).map((x,i)=>[`s:${i}`,(x||'').toLowerCase()])}
function psWho(){const ps=S.psheet,sl=psSlots(),inG=new Set(sl.filter(([k,e])=>e&&k!==ps.key).map(x=>x[1])),here=(sl.find(([k])=>k===ps.key)||[])[1];
  const row=e=>{const used=inG.has(e),rec=!isFriend(e)&&canFriend();
    return `<div class="frow"><button class="fpick" data-a="psrecent" data-v="${esc(e)}" ${used?'disabled':''}><span class="pcrest">${crestOf(e)}</span><span class="ftx"><b>${esc(frName(e))}</b><small>${esc(frRank(e))}</small></span><em>${used?'In this game':pinFresh(e)?'Ready ✓':'PIN'}</em></button>${rec?`<button class="fadd" data-a="psfriend" data-v="${esc(e)}" aria-label="Add ${esc(frName(e))} to friends">+ Friend</button>`:''}</div>`};
  const fr=friendList().map(f=>f.e),rec=(P.recent||[]).filter(e=>P.accounts[e]&&e!==ME_EMAIL&&!isFriend(e)).slice(0,8);
  const me=ME_EMAIL&&P.me?`<button class="fpick fme" data-a="psme"><span class="pcrest">${crestSvg(S.crest||'shield')}</span><span class="ftx"><b>${esc(ME)}</b><small>${here===ME_EMAIL?'You · already in this spot':inG.has(ME_EMAIL)?'You · swap into this spot':"You · signed in, no PIN needed"}</small></span><em>${here===ME_EMAIL?'✓':'Pick me'}</em></button>`:'';
  return `${me}${fr.length?`<p class="lbl">Friends</p><div class="flist">${fr.map(row).join('')}</div>`:''}${rec.length?`<p class="lbl">Recent players</p><div class="flist">${rec.map(row).join('')}</div>`:''}
  <p class="lbl">Someone else</p><div class="ffind"><input type="email" id="ps_email" data-ps="email" value="${esc(ps.email||'')}" placeholder="Their email" aria-label="Their email" autocomplete="off" inputmode="email" enterkeyhint="search"><button class="btn" data-a="psfind" ${ps.busy?'disabled':''}>${ps.busy?'Finding…':'Find'}</button></div>${ps.err?`<p class="err" role="alert">${esc(ps.err)}</p>`:''}
  <button class="btn alt" data-a="psguest">Play as a guest (no stats)</button>`}
function psBody(){const ps=S.psheet,hd=(t,b)=>`<div class="shead"><h2 id="ps-t">${t}</h2><button class="k q done" data-a="${b||'psclose'}">${b?'Back':'Close'}</button></div>`;
  if(ps.step==='email')return hd("Who's playing?")+psWho();
  if(ps.step==='found')return hd('Is this you?','psback')+miniBadge(ps.email)+`<div class="pzb"><button class="btn" data-a="pssend">Yes, enter PIN</button>${canFriend()?isFriend(ps.email)?'<p class="note" style="text-align:center">On your friends list ✓</p>':`<button class="btn alt" data-a="psfriend" data-v="${esc(ps.email)}">Add to my friends</button>`:''}</div>`;
  if(ps.step==='new')return hd('New to Ton+ Society','psback')+`<p class="sub">No member uses ${esc(ps.email)} yet. Add a name to create their profile.</p><input type="text" id="ps_name" data-ps="name" value="${esc(ps.name||'')}" maxlength="16" placeholder="Name" aria-label="Name">${ps.err?`<p class="err" role="alert">${esc(ps.err)}</p>`:''}<div class="pzb"><button class="btn" data-a="pssend">Next: create a PIN</button></div>`;
  if(/^pin/.test(ps.step)){const own=ps.step==='pin',nm=own?frName(ps.email):ps.name;
    const top=`<div class="pwho"><span class="pcrest">${crestOf(ps.email)}</span><b id="ps-t">${esc(nm)}</b><span class="sub">${own?'Enter your 4-digit PIN':ps.step==='pin1'?'Create a 4-digit PIN':'Enter it once more'}</span></div>`;
    if(own&&(ps.tries||0)>=5)return top+`<p class="sub" style="text-align:center">Too many wrong tries. Play as a guest for now, or reset the PIN.</p><div class="pzb"><button class="btn" data-a="psforgot">Reset PIN</button><button class="btn alt" data-a="psguest">Play as a guest</button><button class="btn alt" data-a="psback">Pick someone else</button></div>`;
    return top+`<div class="pdots" role="img" aria-label="${(ps.pin||'').length} of 4 digits entered">${[0,1,2,3].map(i=>`<i class="${i<(ps.pin||'').length?'f':''}"></i>`).join('')}</div><p class="psst${ps.err?' bad':''}" role="status">${psStatus()}</p>
    <div class="ppad">${['1','2','3','4','5','6','7','8','9','back','0','del'].map(k=>k==='back'?'<button class="k q" data-a="psback">Back</button>':`<button class="k${k==='del'?' q':''}" data-a="pinkey" data-v="${k}" ${k==='del'?'aria-label="Delete digit"':''}>${k==='del'?'Del':k}</button>`).join('')}</div>${own?`<label class="tg pkeep"><span>Remember on this device<br><small class="sub">No PIN for 2 hours</small></span><input type="checkbox" data-a="pskeep" ${P.pinKeep!==false?'checked':''}></label>`:''}${own?'<button class="fpl pfg" data-a="psforgot">Forgot PIN?</button>':''}`}
  if(ps.step==='forgot')return hd('Reset a PIN','psback')+`<p class="sub">On their own phone: open Ton+, tap Sign in, then "Forgot your PIN?" and enter their security word. No word set? The club admin can reset it.</p><div class="pzb"><button class="btn" data-a="psguest">Play as a guest for now</button></div>`;
  return hd('Guest player','psback')+`<p class="sub">Guests can play, but nothing is saved and the match is casual.</p><input type="text" id="ps_name" data-ps="name" value="${esc(ps.name||'')}" maxlength="16" placeholder="Guest name" aria-label="Guest name"><div class="pzb"><button class="btn" data-a="psguestok">Add guest</button></div>`}
function psStatus(){const ps=S.psheet;return ps.err?esc(ps.err):ps.busy?'Checking…':'&nbsp;'}
function psKey(){const ps=S.psheet;return ps.step+((ps.tries||0)>=5?'x':'')}
function psSheet(){return `<div class="scrim" data-a="psclose"></div><div class="sheet pssh" id="sheet" data-step="${psKey()}" role="dialog" aria-modal="true" aria-labelledby="ps-t" tabindex="-1"><div class="grab"></div><div id="psb">${psBody()}</div></div>`}
// Redraw only what changed inside the sheet. The page behind it is never rebuilt, and a PIN digit only fills a dot.
function psDraw(){const sh=document.querySelector('.pssh'),ps=S.psheet;if(!sh||!ps){render();return}
  const key=psKey(),same=sh.dataset.step===key;
  if(same&&/^pin\d?$/.test(key)){const n=(ps.pin||'').length,d=sh.querySelector('.pdots'),st=sh.querySelector('.psst');
    [...d.children].forEach((x,i)=>{x.className=i<n?'f':''});d.setAttribute('aria-label',n+' of 4 digits entered');st.innerHTML=psStatus();st.className='psst'+(ps.err?' bad':'');
    if(ps.err){d.classList.remove('shake');void d.offsetWidth;d.classList.add('shake')}return}
  const typing=document.activeElement&&document.activeElement.id==='ps_email';
  sh.querySelector('#psb').innerHTML=psBody();sh.dataset.step=key;if(!same)sh.scrollTop=0;
  const f=ps.step==='new'||ps.step==='guest'?sh.querySelector('#ps_name'):same&&typing?sh.querySelector('#ps_email'):null;(f||sh).focus({preventScroll:true});oldFix()}

/* ----- You page: manage friends ----- */
function friendsCard(){if(!canFriend())return '';const F=S.fr||(S.fr={email:''}),L=friendList();
  return `<section class="card" id="friends"><div class="ch"><h2>Friends</h2><span class="sub">${L.length||''}</span></div>
  ${L.length?`<div class="flist">${L.map(f=>`<button class="fpick" data-a="fpopen" data-v="${esc(f.e)}"><span class="pcrest">${crestOf(f.e)}</span><span class="ftx"><b>${esc(frName(f.e))}</b><small>${esc(frRank(f.e))}</small></span><em aria-hidden="true">›</em></button>`).join('')}</div>`:'<p class="sub">Add the people you play with. They show up first when you pick players or send a duel.</p>'}
  <div class="ffind"><input type="email" data-fr="email" value="${esc(F.email||'')}" placeholder="Friend\'s email" aria-label="Friend's email" autocomplete="off" inputmode="email" enterkeyhint="done"><button class="btn" data-a="fradd" ${F.busy?'disabled':''}>${F.busy?'Adding…':'Add'}</button></div>
  ${F.err?`<p class="err" role="alert">${esc(F.err)}</p>`:''}${F.inv?'<button class="btn alt" data-a="invite">Send them an invite</button>':''}</section>`}
Object.assign(H,{
  // You're signed in here, so you never need a PIN. Already in another spot? The two spots swap.
  psme(){const ps=S.psheet;if(!ps||!ME_EMAIL)return;const s=S.setup,g=slotGet(s,ps.key),o=psSlots().find(([k,e])=>k!==ps.key&&e===ME_EMAIL);
    P.accounts[ME_EMAIL]??={name:ME,me:true};
    if(o){const h=slotGet(s,o[0]),guest=!g.em[g.i]&&/^Player \d$/.test(g.arr[g.i]);h.em[h.i]=g.em[g.i];h.arr[h.i]=guest?'Player '+(h.ti!=null?h.ti*2+h.i+1:h.i+1):g.arr[g.i]}
    g.em[g.i]=ME_EMAIL;g.arr[g.i]=ME;S.psheet=null;S.err='';render()},
  pskeep(v,b){P.pinKeep=b.checked;saveP()},
  psfriend(v){frPut(v);psDraw()},
  fradd(){const F=S.fr,e=(F.email||'').trim().toLowerCase();if(F.busy)return;F.err='';F.inv=0;
    F.err=!validEmail(e)?"That email doesn't look right.":e===ME_EMAIL?"That's you.":isFriend(e)?'Already on your list.':'';if(F.err){render();return}
    F.busy=1;render();rpc('find_player',{p_email:e}).then(r=>{F.busy=0;if(r){memberIn(e,r);frPut(e);F.email=''}else{F.err='No member uses that email yet.';F.inv=1}render()},x=>{F.busy=0;F.err=isOff(x)?"You're offline. Try again when you're connected.":x.message;render()})}
});
document.addEventListener('input',e=>{const t=e.target;if(t.matches&&t.matches('[data-fr]')&&S.fr)S.fr[t.dataset.fr]=t.value});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('[data-fr]')){e.preventDefault();H.fradd()}});

/* ----- a friend's profile: slides up over the page, shows what's saved right away, then refreshes itself ----- */
function pubShow(k){return (P.pub||{})[k]??(k!=='pub_form')}
// What other members can see about you. Never includes emails or who you played.
function pubBlob(){const p=prof(ME_EMAIL),s=pstat(ME_EMAIL),sh={card:pubShow('pub_card'),ranks:pubShow('pub_ranks'),best:pubShow('pub_best'),form:pubShow('pub_form')},o={sh};if(!sh.card)return o;
  const d=cardData(ME_EMAIL),n=(x,k)=>x==null?null:+x.toFixed(k);
  Object.assign(o,{pl:[(p.r01pl&&p.r01pl.g)||0,(p.rcrpl&&p.rcrpl.g)||0],games:p.games||0,wins:p.wins||0,bd:myBadges(ME_EMAIL),ct:{t180:p.t180||0,xTon:p.xTon||0,hiOut:p.hiOut||0,cHt:p.cHt||0,c9:p.c9||0,champs:P.champs||0}});
  if(sh.best)Object.assign(o,{avg:n(s.avg,2),mpr:n(s.mpr,2),bestAvg:p.bestAvg||0,hiOut:p.hiOut||0,t180:p.t180||0,leg:p.bestLeg||0,m30:[d.avg,d.mpr,d.co]});
  if(sh.form)o.form=(p.mlog||[]).slice(-10).map(x=>x.w?1:0);
  return o}
function fpData(e){const a=P.accounts[e]||{},p=P.profiles[e]||{},u=(P.pubs||{})[e]||{},st=u.stats||{},sh=st.sh||{card:!!u.stats,ranks:true,best:true,form:false},ct=st.ct||{t180:st.t180||0,hiOut:st.hiOut||0,champs:0},m=st.m30,rk=sh.card&&sh.ranks,top=rk?Math.max(p.r01??1000,p.rcr??1000):1000,tn=rankOf(top),f2=v=>v==null?'–':(+v).toFixed(2);
  const R=(r,i)=>!rk?['Hidden','']:r==null?['Placement',`${(st.pl||[])[i]||0} of 5 games`]:[rankOf(r),r.toLocaleString()],A=R(p.r01,0),B=R(p.rcr,1),all=Object.keys(BADGES).filter(k=>BADGES[k].n(ct)>0);
  return {st,sh,all,ct,name:frName(e),no:a.no?String(a.no).padStart(4,'0'):null,cc:u.cc&&u.cc!=='XX'?u.cc:'',since:u.since?new Date(u.since).toLocaleDateString('en-US',{month:'short',year:'numeric'}):null,rk01:A[0],sub01:A[1],rkCr:B[0],subCr:B[1],t:TIER[tn],tn,
    fresh:!sh.card||!sh.best||!st.games,empty:!sh.card?`${esc(frName(e))} keeps their profile private.`:!sh.best?'Stats are hidden.':'No matches yet.',
    avg:m?m[0]:f2(st.avg),mpr:m?m[1]:f2(st.mpr),co:m?m[2]:'–',leg:st.leg||'–',hi:st.hiOut||'–',t180:st.t180||0,foot:m?'':'All-time numbers',
    badges:(st.bd||all.slice(0,3)).filter(k=>BADGES[k]&&BADGES[k].n(ct)>0).map(k=>({lab:BADGES[k].lab,cap:BADGES[k].cap(ct)})),founder:a.no&&a.no<=100}}
function fpBody(){const F=S.fp,e=F.e,d=fpData(e),known=!!(P.pubs||{})[e],h=(prof(ME_EMAIL).mlog||[]).filter(x=>(x.opp||[]).includes(e)),w=h.filter(x=>x.w).length,l=h.length-w,nm=esc(d.name.split(' ')[0]),st=d.st;
  return `<div class="shead"><h2 id="fp-t">${esc(d.name)}</h2><button class="k q done" data-a="fpx">Close</button></div>
  ${F.gone?'<p class="cnote">This member has left the club.</p>':!known?`<p class="sub fpw">${F.err?esc(F.err):'Loading profile…'}</p>`:playerCard(e,d)+(F.err?`<p class="note" style="text-align:center">${esc(F.err)}</p>`:'')}
  <div class="pcact fpact"><button class="btn" data-a="fpplay">Play ${nm}</button><button class="btn alt" data-a="fpduel">Duel</button></div>
  <section class="fps"><p class="lbl">You vs ${nm}</p>${h.length?`<div class="h2h"><div><b>${w}</b><span>You</span></div><i>${w===l?'All square':w>l?'You lead':nm+' leads'}<small>${h.length} ${h.length===1?'match':'matches'}</small></i><div><b>${l}</b><span>${nm}</span></div></div>`:'<p class="sub">No matches against each other yet.</p>'}</section>
  ${known&&d.sh.card&&st.games?`<section class="fps"><p class="lbl">Record</p><p class="frec"><b>${st.wins||0}–${st.games-(st.wins||0)}</b> · ${Math.round(100*(st.wins||0)/st.games)}% wins</p>${st.form&&st.form.length?`<div class="fform" aria-label="Last ${st.form.length} matches">${st.form.map(x=>`<i class="${x?'w':''}">${x?'W':'L'}</i>`).join('')}</div>`:''}</section>`:''}
  ${known&&d.sh.card?`<section class="fps"><p class="lbl">Badges</p><div class="bdl">${Object.keys(BADGES).map(k=>{const has=d.all.includes(k);return `<div class="bdrow${has?'':' off'}"><i>${BADGES[k].lab}</i><span><b>${BADGES[k].name}</b><small>${has?esc(BADGES[k].cap(d.ct)):'Not earned yet'}</small></span></div>`}).join('')}</div></section>`:''}
  <button class="fpl pfg" data-a="frdel">${F.rm?`Tap again to remove ${nm}`:'Remove friend'}</button>`}
function fpSheet(){return `<div class="scrim fpsc" data-a="fpx"></div><div class="sheet pssh fpsh" id="sheet" role="dialog" aria-modal="true" aria-labelledby="fp-t" tabindex="-1"><div class="grab"></div><div id="fpb">${fpBody()}</div></div>`}
function fpDraw(){const b=document.getElementById('fpb');if(b&&S.fp){b.innerHTML=fpBody();oldFix()}}
Object.assign(H,{
  fpopen(e){const F=S.fp={e};$('#app').insertAdjacentHTML('beforeend',fpSheet());document.body.style.overflow='hidden';$('#sheet').focus({preventScroll:true});oldFix();count('feature:friend-profile');
    rpc('find_player',{p_email:e}).then(r=>{if(r)memberIn(e,r);else F.gone=1;saveP();if(S.fp===F)fpDraw()},x=>{F.err=isOff(x)?((P.pubs||{})[e]?"You're offline. Showing the last saved profile.":"You're offline. Connect to load this profile."):'Could not load the latest. Try again in a bit.';if(S.fp===F)fpDraw()})},
  fpx(){S.fp=null;document.querySelectorAll('.fpsc,.fpsh').forEach(x=>x.remove());document.body.style.overflow=''},
  frdel(){const F=S.fp;if(!F)return;if(!F.rm){F.rm=1;fpDraw();return}frSave(friendList().filter(f=>f.e!==F.e));H.fpx();render()},
  fpplay(){const e=S.fp.e,s=S.setup;s.mode='single';if(s.game==='koth')s.game='501';s.players=[ME,'Player 2'];s.pemail=[ME_EMAIL,''];s.pbot=[null,null];S.pstep=1;H.view('setup');H.psopen('s:1');H.psrecent(e)},
  fpduel(){const e=S.fp.e;H.view('battles');H.chalnew();if(S.dsh){S.dsh.email=e;render()}}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S&&S.fp&&S.view==='profile')H.fpx()});
// Share the fuller profile once after this update, so friends see it before your next match
setTimeout(()=>{if(cloudOK()&&P.pubV!==2){P.pubV=2;saveP();syncSoon(1500)}},4000);
