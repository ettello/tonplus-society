/* ---------- Friends list + the "Who's playing?" sheet ----------
   Friends are a personal shortcut list saved with your account (P.friends, synced in your own data).
   A friend still enters their own PIN on your device, because the match changes their stats.
   P.frOf remembers whose list is on this device, so it never shows up under another account. */
var PTR={}; // wrong PIN tries per player, until the app is reopened
function friendList(){return P.friends&&P.frOf===ME_EMAIL?P.friends:[]}
function isFriend(e){return friendList().some(f=>f.e===e)}
function canFriend(){return !!(P.me&&!P.me.guest)}
function frName(e){const a=P.accounts[e],f=friendList().find(x=>x.e===e);return a&&a.name||f&&f.n||e}
function frIn(){return P.frIn&&P.frOf===ME_EMAIL?P.frIn:[]}
function frOut(){return P.frOut&&P.frOf===ME_EMAIL?P.frOut:[]}
function frAsked(e){return frOut().some(f=>f.e===e)}
// The server holds the list (both people have to agree); this keeps a copy for offline and instant opening
async function frLoad(force){botLoad(force);if(!cloudOK()||!canFriend()||S.frBusy||(!force&&Date.now()-(S.frAt||0)<60e3))return;S.frBusy=1;const me=ME_EMAIL;
  try{const r=await rpc('friend_list',{p_device:devId()});if(me!==ME_EMAIL||!r||!r.friends)return;const old=P.frOf===me?(P.friends||[]):[],was=JSON.stringify([P.frOf,P.friends,P.frIn,P.frOut]);
    P.frOf=me;P.friends=r.friends.map(f=>{memberIn(f.email,f);return {e:f.email,n:f.name,no:f.member_no,id:f.id}});P.frIn=(r.incoming||[]).map(f=>({id:f.id,n:f.name,no:f.member_no}));P.frOut=(r.outgoing||[]).map(f=>({id:f.id,n:f.name,e:f.email}));
    if(!P.frV2){P.frV2=1;old.forEach(f=>{if(P.accounts[f.e]&&!isFriend(f.e)&&!frAsked(f.e)&&!(P.recent||[]).includes(f.e))(P.recent??=[]).push(f.e)})}
    S.frAt=Date.now();saveP();if(was!==JSON.stringify([P.frOf,P.friends,P.frIn,P.frOut]))frShow()}
  catch(x){S.frAt=Date.now()-50e3}finally{S.frBusy=0}}
// Redraw only where friends are on screen, and never under an open sheet or while typing
function frShow(){if(S.view==='setup'&&S.pstep===1&&!S.psheet){const l=document.getElementById('ptiles');if(l){l.innerHTML=pickTiles();oldFix()}return}
  if(S.psheet&&S.view==='setup'){if(S.psheet.step==='email'&&!(document.activeElement&&document.activeElement.id==='ps_email'))psDraw();return}
  if(S.fp){fpDraw();return}if((S.view==='profile'||S.view==='home'||S.view==='friends')&&!document.getElementById('sheet')&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||''))render()}
async function frAsk(e){const r=await rpc('friend_request',{p_device:devId(),p_email:e});if(r.new){count('feature:friend-ask');social(r.status==='ok'?'friend_ok':'friend_new',{id:r.id})}if(r.status!=='none')await frLoad(true);return r}
function frAcct(e){const f=friendList().find(x=>x.e===e);if(!P.accounts[e]&&f)P.accounts[e]={name:f.n,no:f.no,remote:1}}
function frRank(e){const p=P.profiles[e]||{},u=((P.pubs||{})[e]||{}).stats;return u&&u.sh&&!(u.sh.card&&u.sh.ranks)?'Ranks hidden':p.r01!=null?`${rkOf(p.r01)} · ${p.r01}`:p.rcr!=null?`Cricket ${rkOf(p.rcr)} · ${p.rcr}`:'Not rated yet'}
function memberIn(e,r){P.accounts[e]={...(P.accounts[e]||{}),name:r.name,no:r.member_no,remote:1};const pr=prof(e);if(r.r01!=null)pr.r01=r.r01;if(r.rcr!=null)pr.rcr=r.rcr;if(r.crest)P.accounts[e].crest=r.crest;if('stats' in r)(P.pubs??={})[e]={cc:r.country,since:r.since,stats:r.stats||null}}
function pinFresh(e){const a=P.accounts[e];return !!a&&Date.now()-((P.pinOk||{})[e]||0)<72e5&&(!a.remote||!!confirmTok(e))}
function crestOf(e){return crestSvg((P.accounts[e]||{}).crest||'shield')}

/* ----- sheet: who is in this spot? ----- */
function psSlots(){const s=S.setup;return s.mode==='teams'?s.teams.flatMap((t,ti)=>(t.emails||[]).map((x,j)=>[`t:${ti}:${j}`,(x||'').toLowerCase()])):(s.pemail||[]).map((x,i)=>[`s:${i}`,(x||'').toLowerCase()])}
function psWho(){const ps=S.psheet,sl=psSlots(),inG=new Set(sl.filter(([k,e])=>e&&k!==ps.key).map(x=>x[1])),here=(sl.find(([k])=>k===ps.key)||[])[1];
  const row=e=>{const used=inG.has(e),ask=frAsked(e),rec=!isFriend(e)&&canFriend()&&cloudOK();
    return `<div class="frow"><button class="fpick" data-a="psrecent" data-v="${esc(e)}" ${used?'disabled':''}>${face(e,frName(e))}<span class="ftx"><b>${esc(frName(e))}</b><small>${esc(frRank(e))}</small></span><em>${used?'In this game':pinFresh(e)?'Ready ✓':'PIN'}</em></button>${rec?`<button class="fadd" data-a="psfriend" data-v="${esc(e)}" aria-label="Ask ${esc(frName(e))} to be friends" ${ask||ps.fb?'disabled':''}>${ask?'Asked ✓':'+ Friend'}</button>`:''}</div>`};
  const fr=ps.only?[]:frSorted().map(f=>f.e).slice(0,12),rec=ps.only?[]:(P.recent||[]).filter(e=>P.accounts[e]&&e!==ME_EMAIL&&!isFriend(e)).slice(0,8);
  const me=!ps.only&&ME_EMAIL&&P.me?`<button class="fpick fme" data-a="psme">${face(ME_EMAIL,ME)}<span class="ftx"><b>${esc(ME)}</b><small>${here===ME_EMAIL?'You · already in this spot':inG.has(ME_EMAIL)?'You · swap into this spot':"You · signed in, no PIN needed"}</small></span><em>${here===ME_EMAIL?'✓':'Pick me'}</em></button>`:'';
  return `${me}${fr.length?`<p class="lbl">Friends</p><div class="flist">${fr.map(row).join('')}</div>`:''}${rec.length?`<p class="lbl">Recent players</p><div class="flist">${rec.map(row).join('')}</div>`:''}
  ${ps.only?'<p class="sub">Type their email. If they\'re new, you can sign them up right here.</p>':'<p class="lbl">Someone else</p>'}<div class="ffind"><input type="email" id="ps_email" data-ps="email" value="${esc(ps.email||'')}" placeholder="Their email" aria-label="Their email" autocomplete="off" inputmode="email" enterkeyhint="search"><button class="btn" data-a="psfind" ${ps.busy?'disabled':''}>${ps.busy?'Finding…':'Find'}</button></div>${ps.err?`<p class="err" role="alert">${esc(ps.err)}</p>`:''}
  <button class="btn alt" data-a="psguest">Play as a guest (no stats)</button>`}
function psBody(){const ps=S.psheet,hd=(t,b)=>`<div class="shead"><h2 id="ps-t">${t}</h2><button class="k q done" data-a="${b||'psclose'}">${b?'Back':'Close'}</button></div>`;
  if(ps.step==='email')return hd(ps.only?'Add by email':"Who's playing?")+psWho();
  if(ps.step==='found')return hd('Is this you?','psback')+miniBadge(ps.email)+`<div class="pzb"><button class="btn" data-a="pssend">Yes, enter PIN</button>${canFriend()&&cloudOK()?isFriend(ps.email)?'<p class="note" style="text-align:center">Friends ✓</p>':frAsked(ps.email)?'<p class="note" style="text-align:center">Friend request sent ✓</p>':`<button class="btn alt" data-a="psfriend" data-v="${esc(ps.email)}">Send a friend request</button>`:''}${ps.err?`<p class="err" role="alert">${esc(ps.err)}</p>`:''}</div>`;
  if(ps.step==='new')return hd('New to Ton+ Society','psback')+`<p class="sub">No member uses ${esc(ps.email)} yet. Add a name to create their profile.</p><input type="text" id="ps_name" data-ps="name" value="${esc(ps.name||'')}" maxlength="16" placeholder="Name" aria-label="Name">${ps.err?`<p class="err" role="alert">${esc(ps.err)}</p>`:''}<div class="pzb"><button class="btn" data-a="pssend">Next: create a PIN</button></div>`;
  if(/^pin/.test(ps.step)){const own=ps.step==='pin',nm=own?frName(ps.email):ps.name;
    const top=`<div class="pwho">${face(ps.email,nm)}<b id="ps-t">${esc(nm)}</b><span class="sub">${own?'Enter your 4-digit PIN':ps.step==='pin1'?'Create a 4-digit PIN':'Enter it once more'}</span></div>`;
    if(own&&(ps.tries||0)>=5)return top+`<p class="sub" style="text-align:center">Too many wrong tries. Play as a guest for now, or reset the PIN.</p><div class="pzb"><button class="btn" data-a="psforgot">Reset PIN</button><button class="btn alt" data-a="psguest">Play as a guest</button><button class="btn alt" data-a="psback">Pick someone else</button></div>`;
    return top+`<div class="pdots" role="img" aria-label="${(ps.pin||'').length} of 4 digits entered">${[0,1,2,3].map(i=>`<i class="${i<(ps.pin||'').length?'f':''}"></i>`).join('')}</div><p class="psst${ps.err?' bad':''}" role="status">${psStatus()}</p>
    <div class="ppad">${['1','2','3','4','5','6','7','8','9','back','0','del'].map(k=>k==='back'?'<button class="k q" data-a="psback">Back</button>':`<button class="k${k==='del'?' q':''}" data-a="pinkey" data-v="${k}" ${k==='del'?'aria-label="Delete digit"':''}>${k==='del'?'Del':k}</button>`).join('')}</div>${own?`<label class="tg pkeep"><span>Remember on this device<br><small class="sub">No PIN for 2 hours</small></span><input type="checkbox" data-a="pskeep" ${P.pinKeep===true?'checked':''}></label>`:''}${own?'<button class="fpl pfg" data-a="psforgot">Forgot PIN?</button>':''}`}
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
function frInRows(){return frIn().length?`<div class="flist frin">${frIn().map(f=>`<div class="freq"><span class="ftx"><b>${esc(f.n)}</b><small>wants to be friends</small></span><button class="btn" data-a="frans" data-v="y:${f.id}">Accept</button><button class="btn alt" data-a="frans" data-v="n:${f.id}">No</button></div>`).join('')}</div>`:''}
function frHome(){return cloudOK()&&frIn().length?`<section class="card frhome"><p class="lbl" style="margin:0">Friend request${frIn().length>1?'s':''}</p>${frInRows()}</section>`:''}
// End of a match: add the people you just played
function frEndBtns(m){if(!cloudOK()||!canFriend()||m.sample)return '';const es=[...new Set((m.emails||[]).flat().filter(e=>e&&e!==ME_EMAIL&&!isFriend(e)&&!/@tonplus\.local$/.test(e)))];
  return es.map(e=>{const st=(S.frE||{})[e]||(frAsked(e)?'Request sent ✓':'');return `<button class="btn alt" data-a="frend" data-v="${esc(e)}" ${st&&st!=='Try again later'&&st!=='Offline, try later'?'disabled':''}>${st?`${esc(frName(e))}: ${st}`:`Add ${esc(frName(e))} as a friend`}</button>`}).join('')}
function frRow(f){return `<button class="fpick" data-a="fpopen" data-v="${esc(f.e)}">${face(f.e,frName(f.e))}<span class="ftx"><b>${esc(frName(f.e))}</b><small>${esc(frRank(f.e))}</small></span><em aria-hidden="true">›</em></button>`}
function friendsCard(){if(!canFriend()||!cloudOK())return '';const L=frSorted();
  return `<section class="card" id="friends"><div class="ch"><h2>Friends</h2>${L.length?`<button class="btn sm alt" data-a="view" data-v="friends">All ${L.length}</button>`:''}</div>
  ${frInRows()}${L.length?`<div class="flist">${L.slice(0,4).map(frRow).join('')}</div>`:frIn().length?'':'<p class="sub">Add the people you play with. You\'ll see each other\'s stats and can pick each other for games.</p>'}
  <button class="btn${L.length?' alt':''}" data-a="view" data-v="friends">${L.length?'Add or find friends':'Add a friend'}</button></section>`}
Object.assign(H,{
  // You're signed in here, so you never need a PIN. Already in another spot? The two spots swap.
  psme(){const ps=S.psheet;if(!ps||!ME_EMAIL)return;const s=S.setup,g=slotGet(s,ps.key),o=psSlots().find(([k,e])=>k!==ps.key&&e===ME_EMAIL);
    P.accounts[ME_EMAIL]??={name:ME,me:true};
    if(o){const h=slotGet(s,o[0]),guest=!g.em[g.i]&&/^Player \d$/.test(g.arr[g.i]);h.em[h.i]=g.em[g.i];h.arr[h.i]=guest?'Player '+(h.ti!=null?h.ti*2+h.i+1:h.i+1):g.arr[g.i]}
    g.em[g.i]=ME_EMAIL;g.arr[g.i]=ME;S.psheet=null;S.err='';render()},
  pskeep(v,b){P.pinKeep=b.checked;saveP()},
  psfriend(v){const ps=S.psheet;ps.err='';ps.fb=1;psDraw();frAsk(v).then(()=>{},x=>{ps.err=isOff(x)?"You're offline. Try again when you're connected.":x.message}).then(()=>{ps.fb=0;if(S.psheet===ps)psDraw()})},
  fradd(){const F=S.fr||(S.fr={}),raw=(F.email||'').trim(),e=raw.toLowerCase();if(F.busy)return;F.err=F.ok='';F.inv=0;
    if(!/@/.test(raw)&&frCode(raw)){F.busy=1;render();frUse(frCode(raw)).then(()=>{F.busy=0;F.email='';render()},x=>{F.busy=0;F.err=x.message;render()});return}
    F.err=!validEmail(e)?"That's not an email or a friend code.":e===ME_EMAIL?"That's you.":isFriend(e)?"You're already friends.":frAsked(e)?'Already sent. Waiting for them to accept.':'';if(F.err){render();return}
    F.busy=1;render();frAsk(e).then(r=>{F.busy=0;if(r.status==='none'){F.err='No member uses that email yet.';F.inv=1}else{F.email='';F.ok=r.status==='ok'?`You and ${r.name} are friends now.`:`Request sent to ${r.name}.`}render()},x=>{F.busy=0;F.err=isOff(x)?"You're offline. Try again when you're connected.":x.message;render()})},
  frcancel(id){const f=frOut().find(x=>x.id===id);if(!f)return;P.frOut=frOut().filter(x=>x!==f);render();rpc('friend_remove',{p_device:devId(),p_id:id}).then(()=>frLoad(true),x=>{P.frOut=[f,...frOut()];render();flashT(isOff(x)?"You're offline":'Try again')})},
  frans(v){const ok=v[0]==='y',id=v.slice(2),f=frIn().find(x=>x.id===id);if(!f)return;P.frIn=frIn().filter(x=>x!==f);render();
    rpc('friend_respond',{p_device:devId(),p_id:id,p_ok:ok}).then(()=>{if(ok){count('feature:friend-accept');social('friend_ok',{id})}return frLoad(true)}).then(()=>{if(ok)flashT(`You and ${f.n} are friends`)},x=>{P.frIn=[f,...frIn()];render();flashT(isOff(x)?"You're offline":'Try again')})},
  frend(v){const m=S.match;(S.frE??={})[v]='Sending…';render();frAsk(v).then(r=>{S.frE[v]=r.status==='ok'?'Friends ✓':r.status==='none'?'Not a member yet':'Request sent ✓'},x=>{S.frE[v]=isOff(x)?'Offline, try later':'Try again later'}).then(()=>{if(S.match===m)render()})}
});
document.addEventListener('input',e=>{const t=e.target;if(t.matches&&t.matches('[data-fr]')&&S.fr)S.fr[t.dataset.fr]=t.value});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('[data-fr]')){e.preventDefault();H.fradd()}});

/* ----- a friend's profile: slides up over the page, shows what's saved right away, then refreshes itself ----- */
function pubShow(k){return (P.pub||{})[k]??(k!=='pub_form')}
// What other members can see about you. Never includes emails or who you played.
function pubBlob(){const p=prof(ME_EMAIL),sh={card:pubShow('pub_card'),ranks:pubShow('pub_ranks'),best:pubShow('pub_best'),form:pubShow('pub_form')},o={sh};if(!sh.card)return o;
  const d=cardData(ME_EMAIL,1),L=humLog(ME_EMAIL),v=vsSum(L),n=(x,k)=>x==null?null:+x.toFixed(k);
  Object.assign(o,{pl:[(p.r01pl&&p.r01pl.g)||0,(p.rcrpl&&p.rcrpl.g)||0],games:v.n,wins:v.w,bd:myBadges(ME_EMAIL),ct:{t180:p.t180||0,xTon:p.xTon||0,hiOut:p.hiOut||0,cHt:p.cHt||0,c9:p.c9||0,champs:P.champs||0}});
  if(sh.best)Object.assign(o,{avg:n(v.avg,2),mpr:n(v.mpr,2),co:n(v.co,0),hiOut:p.hiOut||0,t180:p.t180||0,leg:p.bestLeg||0,m30:[d.avg,d.mpr,d.co]});
  o.an=acTot();
  if(sh.form)o.form=L.slice(-10).map(x=>x.w?1:0);
  return o}
function fpData(e){const a=P.accounts[e]||{},p=P.profiles[e]||{},u=(P.pubs||{})[e]||{},st=u.stats||{},sh=st.sh||{card:!!u.stats,ranks:true,best:true,form:false},ct=st.ct||{t180:st.t180||0,hiOut:st.hiOut||0,champs:0},m=st.m30,rk=sh.card&&sh.ranks,top=rk?Math.max(p.r01??1000,p.rcr??1000):1000,tn=rankOf(top),f2=v=>v==null?'–':(+v).toFixed(2);
  const R=(r,i)=>!rk?['Hidden','']:r==null?['Placement',`${(st.pl||[])[i]||0} of 5 games`]:[rankOf(r),r.toLocaleString()],A=R(p.r01,0),B=R(p.rcr,1),all=Object.keys(BADGES).filter(k=>BADGES[k].n(ct)>0);
  return {st,sh,all,ct,name:frName(e),no:a.no?String(a.no).padStart(4,'0'):null,cc:u.cc&&u.cc!=='XX'?u.cc:'',since:u.since?new Date(u.since).toLocaleDateString('en-US',{month:'short',year:'numeric'}):null,rk01:A[0],sub01:A[1],rkCr:B[0],subCr:B[1],t:TIER[tn],tn,
    fresh:!sh.card||!sh.best||!st.games,empty:!sh.card?`${esc(frName(e))} keeps their profile private.`:!sh.best?'Stats are hidden.':'No matches yet.',
    avg:m?m[0]:f2(st.avg),mpr:m?m[1]:f2(st.mpr),co:m?m[2]:'–',leg:st.leg||'–',hi:st.hiOut||'–',t180:st.t180||0,foot:m?'':'All-time numbers',
    badges:(st.bd||all.slice(0,3)).filter(k=>BADGES[k]&&BADGES[k].n(ct)>0).map(k=>({k,lab:BADGES[k].lab,cap:BADGES[k].cap(ct)})),founder:a.no&&a.no<=100}}
function fpBody(){const F=S.fp,e=F.e,d=fpData(e),known=!!(P.pubs||{})[e],h=(prof(ME_EMAIL).mlog||[]).filter(x=>(x.opp||[]).includes(e)),w=h.filter(x=>x.w).length,l=h.length-w,nm=esc(d.name.split(' ')[0]),st=d.st;
  return `<div class="shead"><h2 id="fp-t">${esc(d.name)}</h2><button class="k q done" data-a="fpx">Close</button></div>
  ${F.gone?'<p class="cnote">You\'re no longer friends.</p>':!known?`<p class="sub fpw">${F.err?esc(F.err):'Loading profile…'}</p>`:playerCard(e,d)+(F.err?`<p class="note" style="text-align:center">${esc(F.err)}</p>`:'')}
  <div class="pcact fpact"><button class="btn" data-a="fpplay">Play ${nm}</button><button class="btn alt" data-a="fpduel">Duel</button></div>
  ${fbCard(e)}
  <section class="fps"><p class="lbl">You vs ${nm}</p>${h.length?`<div class="h2h"><div><b>${w}</b><span>You</span></div><i>${w===l?'All square':w>l?'You lead':nm+' leads'}<small>${h.length} ${h.length===1?'match':'matches'}</small></i><div><b>${l}</b><span>${nm}</span></div></div>`:'<p class="sub">No matches against each other yet.</p>'}</section>
  ${known&&st.sh&&d.sh.card&&st.games?`<section class="fps"><p class="lbl">Record against people</p><p class="frec"><b>${st.wins||0}–${st.games-(st.wins||0)}</b> · ${Math.round(100*(st.wins||0)/st.games)}% wins</p>${st.form&&st.form.length?`<div class="fform" aria-label="Last ${st.form.length} matches">${st.form.map(x=>`<i class="${x?'w':''}">${x?'W':'L'}</i>`).join('')}</div>`:''}</section>`:''}
  ${known&&d.sh.card?`<section class="fps"><p class="lbl">Badges${st.an?` <span class="sub">· ${st.an[0]} of ${st.an[1]} medals</span>`:''}</p><div class="bdl">${Object.keys(BADGES).map(k=>{const has=d.all.includes(k);return `<button class="bdrow${has?'':' off'}" data-a="bdinfo" data-v="${k}" data-c="${has?esc(BADGES[k].cap(d.ct)):''}"><i>${BADGES[k].lab}</i><span><b>${BADGES[k].name}</b><small>${has?esc(BADGES[k].cap(d.ct)):'Not earned yet'}</small></span></button>`}).join('')}</div></section>`:''}
  <button class="fpl pfg" data-a="frdel">${F.rm?`Tap again to remove ${nm}`:'Remove friend'}</button>`}
function fpSheet(){return `<div class="scrim fpsc" data-a="fpx"></div><div class="sheet pssh fpsh" id="sheet" role="dialog" aria-modal="true" aria-labelledby="fp-t" tabindex="-1"><div class="grab"></div><div id="fpb">${fpBody()}</div></div>`}
function fpDraw(){const b=document.getElementById('fpb');if(b&&S.fp){b.innerHTML=fpBody();oldFix()}}
Object.assign(H,{
  fpopen(e){const F=S.fp={e};$('#app').insertAdjacentHTML('beforeend',fpSheet());document.body.style.overflow='hidden';$('#sheet').focus({preventScroll:true});oldFix();count('feature:friend-profile');
    S.frBusy=0;frLoad(true).then(()=>{if(S.fp!==F)return;if(!isFriend(e))F.gone=1;else if(Date.now()-(S.frAt||0)>5e3)F.err=(P.pubs||{})[e]?'Showing the last saved profile. Connect to update it.':'Connect to load this profile.';fpDraw()})},
  fpx(){S.fp=null;document.querySelectorAll('.fpsc,.fpsh').forEach(x=>x.remove());document.body.style.overflow=''},
  frdel(){const F=S.fp;if(!F)return;if(!F.rm){F.rm=1;fpDraw();return}const f=friendList().find(x=>x.e===F.e);if(!f)return;rpc('friend_remove',{p_device:devId(),p_id:f.id}).then(()=>{P.friends=friendList().filter(x=>x!==f);if(P.pubs)delete P.pubs[F.e];saveP();if(S.fp===F)H.fpx();render()},x=>{F.rm=0;F.err=isOff(x)?"You're offline. Try again when you're connected.":x.message;fpDraw()})},
  fpplay(){const e=S.fp.e,s=S.setup;S.setup={...s,mode:'single',game:s.game==='koth'?'501':s.game,players:[ME],pemail:[ME_EMAIL],pbot:[null]};S.pstep=1;H.view('setup');H.pface(e)},
  fpduel(){const e=S.fp.e;H.view('battles');H.chalnew();if(S.dsh){S.dsh.email=e;render()}}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S&&S.fp)H.fpx()});
// Share the fuller profile once after this update, so friends see it before your next match
setTimeout(()=>{frLoad(true);if(cloudOK()&&P.pubV!==4){P.pubV=4;saveP();syncSoon(1500)}},4000);

/* ----- people vs bots: friends only ever see games against people; bot games are for your eyes only ----- */
function humLog(e){return (prof(e).mlog||[]).filter(x=>(x.opp||[]).length&&!x.opp.includes('bot'))}
function botLog(e){return (prof(e).mlog||[]).filter(x=>(x.opp||[]).includes('bot'))}
function vsSum(L){const q=(k,f)=>L.reduce((a,x)=>a+(x.k===f?x[k]||0:0),0),xd=q('darts','x01'),cd=q('cd','cricket'),w=L.filter(x=>x.w).length;return {n:L.length,w,avg:xd?q('pts','x01')/xd*3:null,mpr:cd?q('marks','cricket')/cd*3:null,co:q('dAt','x01')?100*q('dHit','x01')/q('dAt','x01'):null}}
function vsCard(){const row=(t,s,v)=>`<div class="vsum"><p class="lbl">${t}</p>${v.n?`<div class="tiles2"><div><b>${v.w}–${v.n-v.w}</b><span>Won–lost</span></div><div><b>${Math.round(100*v.w/v.n)}%</b><span>Wins</span></div><div><b>${v.avg==null?'–':v.avg.toFixed(2)}</b><span>01 average</span></div><div><b>${v.mpr==null?'–':v.mpr.toFixed(2)}</b><span>Cricket MPR</span></div></div>`:`<p class="sub">${s}</p>`}</div>`;
  return `<section class="card vscard"><h2>Your record</h2>${row('Against people','No games against people yet.',vsSum(humLog(ME_EMAIL)))}${row('Against bots · only you see this','No bot games yet.',vsSum(botLog(ME_EMAIL)))}</section>`}

/* ----- tap a badge: what it is and how to get it ----- */
const BDTXT={t180:'Three treble 20s in one turn: 180, the highest score you can throw.',ton:'A Ton+ checkout: finishing a leg of 01 from 100 or more in one turn.',ht:'Three bulls in one turn of Cricket. Outer and inner bulls both count. Some players call it a Hat Trick.',m9:'Nine marks in one turn of Cricket: three trebles on open numbers. It doesn\'t get better than that.',champ:'Finishing first on the weekly board, Bob\'s 27 or Checkout. The board resets every Monday.',founder:'One of the first 100 members of Ton+ Society. You can\'t earn it later.'};
Object.assign(H,{
  bdinfo(k,b){H.bdinfox();const B=BADGES[k],c=b&&b.dataset.c;count('feature:badge-info');
    document.body.insertAdjacentHTML('beforeend',`<div class="bpsc" data-a="bdinfox"></div><div class="bpop" role="dialog" aria-modal="true" aria-labelledby="bp-t" tabindex="-1">${B?`<div class="bdrow bpcoin"><i>${B.lab}</i></div>`:''}<h2 id="bp-t">${B?B.name:'Founding Member'}</h2><p>${BDTXT[k]||''}</p>${B?`<p class="bpct">${c?esc(c):'Not earned yet'}</p>`:''}<button class="btn" data-a="bdinfox">Got it</button></div>`);
    const p=document.querySelector('.bpop');BPB=b;p.focus({preventScroll:true})},
  bdinfox(){document.querySelectorAll('.bpsc,.bpop').forEach(x=>x.remove());if(BPB&&BPB.isConnected&&BPB.focus)BPB.focus({preventScroll:true});BPB=null}
});
var BPB=null;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.bpop')){e.stopImmediatePropagation();H.bdinfox()}},true);
