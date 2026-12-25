// ---------- Testers, Beta tags, the 3-match survey, and deleting your account ----------
const BETA={duels:1,board:1};               // new features carry a Beta tag for a while
const betaTag=k=>BETA[k]?'<span class="beta">Beta</span>':'';
async function flagsLoad(){if(!cloudOK())return;try{const f=await rpc('my_flags',{p_device:devId()});let ch=false;if(!!P.tester!==!!f.tester){P.tester=!!f.tester;ch=true}if('word' in f&&P.hasWord!==!!f.word){P.hasWord=!!f.word;ch=true}if(ch){saveP();render()}}catch(e){}}
setTimeout(flagsLoad,4000);

// survey: once, after your 3rd finished match
function surveyCard(){const pr=P.me&&!P.me.guest?prof(ME_EMAIL):null;if(!pr||played()<3||P.survey)return '';const v=S.sv??={ease:0,conf:'',add:''};
  return `<section class="card survey"><div class="ch"><h2>Quick question</h2><button class="wchide" data-a="svno">Not now</button></div>
  <p class="sub">You've played 3 matches. Three quick answers help shape Ton+.</p>
  <p class="lbl">How easy is scoring?</p><div class="segf five">${[1,2,3,4,5].map(n=>`<button data-a="svease" data-v="${n}" aria-pressed="${v.ease===n}">${n}</button>`).join('')}</div><p class="note svk"><span>1 = hard</span><span>5 = easy</span></p>
  <label class="obf"><span>Anything confusing?</span><textarea data-sv="conf" rows="2" placeholder="Optional">${esc(v.conf)}</textarea></label>
  <label class="obf"><span>What would you add?</span><textarea data-sv="add" rows="2" placeholder="Optional">${esc(v.add)}</textarea></label>
  <button class="btn" data-a="svsend" ${v.ease?'':'disabled'}>Send</button></section>`}

function deleteSheet(){const d=S.del;return `<div class="scrim" data-a="delx"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="del-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="del-t">Delete my account</h2><button class="k q done" data-a="delx">Cancel</button></div>
  <p class="sub">This permanently removes your account, stats, ratings, duels and board scores. Matches you played with others stay on their records as "Former member". This can't be undone.</p>
  <label class="obf"><span>Your 4-digit PIN</span><input data-del="pin" type="password" inputmode="numeric" maxlength="4" value="${esc(d.pin||'')}" placeholder="••••"></label>
  ${d.err?`<p class="err" role="alert">${esc(d.err)}</p>`:''}
  <button class="btn danger" data-a="delgo" ${d.busy?'disabled':''}>${d.busy?'Deleting…':d.sure?'Tap again to delete forever':'Delete my account'}</button></div>`}

// Security word (PIN recovery): set/change from Settings, nudged from Home until it's set
function wordCard(){if(!cloudOK()||P.hasWord!==false||!ME_EMAIL||P.wordHide)return '';return `<section class="card wordc"><b>Set a security word</b><p class="sub">So you can reset a forgotten PIN yourself, even at the bar.</p><div class="row2"><button class="btn" data-a="wdopen">Set it now</button><button class="btn alt" data-a="wdhide">Later</button></div></section>`}
function wordSheet(){const d=S.wd;return `<div class="scrim" data-a="wdx"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="wd-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="wd-t">Security word</h2><button class="k q done" data-a="wdx">Cancel</button></div>
  <p class="sub">If you forget your PIN, enter this word on the sign-in screen to choose a new one. Capitals and spaces don't matter.</p>
  <label class="obf"><span>Your 4-digit PIN</span><input data-wd="pin" type="password" inputmode="numeric" maxlength="4" value="${esc(d.pin||'')}" placeholder="••••"></label>
  <label class="obf"><span>Security word</span><input data-wd="word" autocomplete="off" maxlength="40" value="${esc(d.word||'')}" placeholder="A word only you'd know"></label>
  ${d.err?`<p class="err" role="alert">${esc(d.err)}</p>`:''}<button class="btn" data-a="wdgo" ${d.busy?'disabled':''}>${d.busy?'Saving…':'Save security word'}</button></div>`}
// Account merge: bring an old account's stats and match history into this one (old account is closed)
function mergeProf(cur,old){if(!old)return cur;for(const k in old){const x=old[k],y=cur[k];
    if(/^r(01|cr)(pl)?$/.test(k)){if(y==null)cur[k]=x;continue}                       // ratings: keep this account's
    if(Array.isArray(x)){cur[k]=(Array.isArray(y)?y:[]).concat(x);if(cur[k].length&&cur[k][0]&&cur[k][0].t!=null)cur[k].sort((a,b)=>(a.t||0)-(b.t||0));if(cur[k].length>400)cur[k]=cur[k].slice(-400);continue}
    if(typeof x==='number'){if(k==='bestLeg'||k==='leg5')cur[k]=y&&x?Math.min(y,x):(y||x);else if(/^(best|hi)/.test(k)||k==='bob27')cur[k]=y==null?x:Math.max(y,x);else cur[k]=(y||0)+x;continue}
    if(k==='qs'&&x&&typeof x==='object'){cur.qs=cur.qs||{};for(const q in x)cur.qs[q]=(cur.qs[q]||0)+x[q];continue}
    if(y==null)cur[k]=x}
  return cur}
function mergeSheet(){const d=S.mg;return `<div class="scrim" data-a="mgx"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="mg-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="mg-t">Move an old account here</h2><button class="k q done" data-a="mgx">Cancel</button></div>
  <p class="sub">Made another account before? Its games, stats and drill results move into this one. Your current ratings stay as they are. The old account is then closed.</p>
  <label class="obf"><span>Old account's email</span><input data-mg="email" type="email" inputmode="email" autocomplete="off" value="${esc(d.email||'')}" placeholder="old@email.com"></label>
  <label class="obf"><span>Old account's PIN</span><input data-mg="pin" type="password" inputmode="numeric" maxlength="4" value="${esc(d.pin||'')}" placeholder="••••"></label>
  ${d.err?`<p class="err" role="alert">${esc(d.err)}</p>`:''}<button class="btn" data-a="mggo" ${d.busy?'disabled':''}>${d.busy?'Moving…':d.sure?'Tap again to move and close it':'Move it here'}</button></div>`}
// Reset my stats: wipes this member's stats, ratings, drill results, streak and personal bot, keeps the account.
// The stats copy on the server is written only by the member's own signed-in device, so the next sync clears it there too.
function resetSheet(){const d=S.rst;return `<div class="scrim" data-a="rstx"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="rst-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="rst-t">Reset my stats</h2><button class="k q done" data-a="rstx">Cancel</button></div>
  <p class="sub">Clears your averages, match history, drill results, medals, streak and your matched bot. Your 01 and Cricket ratings stay, so a reset can't be used to dodge a bad run. Your account, name, member number, PIN and settings stay too. This can't be undone.</p>
  <label class="obf"><span>Your 4-digit PIN</span><input data-rst="pin" type="password" inputmode="numeric" maxlength="4" value="${esc(d.pin||'')}" placeholder="••••"></label>
  ${d.err?`<p class="err" role="alert">${esc(d.err)}</p>`:''}
  <button class="btn danger" data-a="rstgo" ${d.busy?'disabled':''}>${d.busy?'Resetting…':d.sure?'Tap again to reset':'Reset my stats'}</button></div>`}
function wipeMyStats(){const e=ME_EMAIL,nm=ME,old=P.profiles[e]||{},keepR={};['r01','rcr','r01pl','rcrpl'].forEach(k=>{if(old[k]!=null)keepR[k]=old[k]});delete P.profiles[e];Object.assign(prof(e),keepR);
  const ccB=P.cc&&P.cc.battle;
  ['dlog','cc','tk','tkr','pzr','g9','tb','gate','atd','stk','taskDone','dtk','ach','ladStart','dst'].forEach(k=>{delete P[k]});if(ccB)P.cc={battle:ccB};
  P.myBot=null;P.botN=null;P.badges=null;P.show=null;P.trim=null;P.champs=null;
  P.matches=(P.matches||[]).filter(x=>!mineMatch(x));P.mhFrom=Date.now();
  if(Array.isArray(P.log))P.log=P.log.filter(x=>{const j=JSON.stringify(x);return j.indexOf(e)<0&&!(nm&&j.indexOf('"'+nm+'"')>=0)});
  SB.dirty=true;saveP()}
Object.assign(H,{
  svease(v){S.sv.ease=+v;render()},svno(){P.survey='skipped';saveP();render()},
  svsend(){const v=S.sv;P.survey='sent';saveP();count('feature:survey');S.sv=null;CEL={big:'Thanks!',sub:'Survey sent'};render();rpc('send_feedback',{p_body:`Survey · scoring ease ${v.ease}/5\nConfusing: ${v.conf||'–'}\nWould add: ${v.add||'–'}`,p_meta:{kind:'survey',ease:v.ease,email:ME_EMAIL||null,level:LVL(),v:VERSION_TAG}}).catch(()=>{})},
  delopen(){if(!cloudOK()){S.del={err:'Only club accounts can be deleted here. On this device, use Testing → Reset and start over.'}}else S.del={};render()},
  delx(){S.del=null;render()},
  wdopen(){S.wd={};if(S.view!=='settings'){S.view='settings';S.sp='account'}render()},wdx(){S.wd=null;render()},wdhide(){P.wordHide=Date.now();saveP();render()},
  async wdgo(){const d=S.wd;d.err='';if(!/^\d{4}$/.test(d.pin||''))d.err='Enter your 4-digit PIN.';else if((d.word||'').trim().length<3)d.err='Use at least 3 letters.';if(d.err){render();return}d.busy=1;render();
    try{const r=await rpc('set_word',{p_device:devId(),p_pin:d.pin,p_word:d.word});d.busy=0;if(!r||!r.ok){d.err=(r&&r.error)||'Could not save. Try again.';render();return}P.hasWord=true;saveP();S.wd=null;count('feature:word-set');CEL={big:'Saved',sub:'Security word set'};render()}
    catch(x){d.busy=0;d.err=isOff(x)?"You're offline. Try again when connected.":x.message;render()}},
  mgopen(){S.mg={};render()},mgx(){S.mg=null;render()},
  async mggo(){const d=S.mg;d.err='';const oe=(d.email||'').trim().toLowerCase();if(!validEmail(oe))d.err="Enter the old account's email.";else if(oe===ME_EMAIL)d.err='That is the account you are signed in with.';else if(!/^\d{4}$/.test(d.pin||''))d.err="Enter the old account's 4-digit PIN.";if(d.err){render();return}
    if(!d.sure){d.sure=1;render();return}d.busy=1;render();
    try{const r=await rpc('merge_account',{p_device:devId(),p_old_email:oe,p_old_pin:d.pin});d.busy=0;d.sure=0;if(!r||!r.ok){d.err=(r&&r.error)||'Could not move it. Try again.';render();return}
      const od=r.data||{};soloOut(od.prof,((od.dev&&od.dev.dlog||{}).bobs||[]).length);mergeProf(prof(ME_EMAIL),od.prof);prof(ME_EMAIL).sv=1;if(od.dev&&od.dev.dlog)P.dlog=mergeDlog(P.dlog,od.dev.dlog);if(od.dev&&od.dev.atd)P.atd=P.atd?Math.min(P.atd,od.dev.atd):od.dev.atd;if(od.dev&&od.dev.tk&&P.tk)P.tk.top=Math.max(P.tk.top||0,od.dev.tk.top||0);else if(od.dev&&od.dev.tk)P.tk=od.dev.tk;
      mineMove(oe,ME_EMAIL);delete P.profiles[oe];delete P.accounts[oe];
      SB.dirty=true;saveP();S.mg=null;count('feature:account-merge');CEL={big:'Moved',sub:(r.name||'Old account')+"'s games are now yours"};render();try{await syncNow()}catch(x){}}
    catch(x){d.busy=0;d.sure=0;d.err=isOff(x)?"You're offline. Try again when connected.":x.message;render()}},
  rstopen(){S.rst={};render()},rstx(){S.rst=null;render()},
  async rstgo(){const d=S.rst;d.err='';if(!/^\d{4}$/.test(d.pin||'')){d.err='Enter your 4-digit PIN.';render();return}if(!d.sure){d.sure=1;render();return}d.busy=1;render();
    try{if(cloudOK())await rpc('sign_in',{p_device:devId(),p_email:ME_EMAIL,p_pin:d.pin});
      wipeMyStats();S.rst=null;count('feature:stats-reset');CEL={big:'Fresh start',sub:'Your stats are reset'};S.view='home';render();if(cloudOK())try{await syncNow()}catch(x){}}
    catch(x){d.busy=0;d.sure=0;d.err=isOff(x)?"You're offline. Try again when connected.":(/^wrong pin/i.test(x.message||'')?'That PIN is not right.':x.message);render()}},
  async delgo(){const d=S.del;d.err='';if(!/^\d{4}$/.test(d.pin||'')){d.err='Enter your 4-digit PIN.';render();return}if(!d.sure){d.sure=1;render();return}d.busy=1;render();
    try{await rpc('delete_me',{p_device:devId(),p_pin:d.pin});const e=ME_EMAIL;delete P.profiles[e];delete P.accounts[e];P.myBot=null;P.badges=null;P.show=null;P.trim=null;P.champs=null;P.survey=null;S.del=null;count('feature:account-deleted');localSignOut('deleted')}
    catch(x){d.busy=0;d.sure=0;d.err=isOff(x)?"You're offline. Try again when connected.":x.message;render()}}
});
document.addEventListener('input',e=>{const t=e.target;if(!t.matches)return;if(t.matches('[data-sv]')&&S.sv)S.sv[t.dataset.sv]=t.value;if(t.matches('[data-del]')&&S.del)S.del[t.dataset.del]=t.value;if(t.matches('[data-rst]')&&S.rst)S.rst[t.dataset.rst]=t.value;if(t.matches('[data-wd]')&&S.wd)S.wd[t.dataset.wd]=t.value;if(t.matches('[data-mg]')&&S.mg)S.mg[t.dataset.mg]=t.value});

// feedback screenshots: shrink to 1000px JPEG so they upload quickly, up to 3
function shrinkImg(file){return new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1000/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);res(cv.toDataURL('image/jpeg',.7))};im.onerror=()=>res(null);im.src=r.result};r.onerror=()=>res(null);r.readAsDataURL(file)})}
document.addEventListener('change',async e=>{const t=e.target;if(!t.matches||!t.matches('[data-fbimg]')||!S.fb)return;const f=S.fb;f.imgs=f.imgs||[];f.imgBusy=1;fbKeep&&fbKeep();render();
  for(const file of Array.prototype.slice.call(t.files||[],0,3-f.imgs.length)){const u=await shrinkImg(file);if(u)f.imgs.push(u)}f.imgBusy=0;render()});

// your averages and targets (set at sign-up), editable in Settings → Scoring
function myNums(){const me=P.me,g=me.goal||{},f=(k,l,v,ph)=>`<label class="obnum"><span>${l}</span><input data-mev="${k}" inputmode="decimal" value="${v??''}" placeholder="${ph}" aria-label="${l}"></label>`;
  return `<p class="lbl">Your numbers</p>${f('selfAvg','Your 01 average',me.selfAvg,'e.g. 47.5')}${f('avg','Target 01 average',g.avg,'e.g. 60')}${f('selfMpr','Your Cricket MPR',me.selfMpr,'e.g. 1.8')}${f('mpr','Target MPR',g.mpr,'e.g. 2.5')}
  <p class="note">Changing your own average or MPR restarts that bot at the new level.</p>${S.mnErr?`<p class="err" role="alert">${esc(S.mnErr)}</p>`:''}${S.mnOk?`<p class="cnote" role="status">Saved.</p>`:''}<button class="btn alt" data-a="mnsave">Save numbers</button>`}
Object.assign(H,{mnsave(){const v=S.mnv||{},me=P.me,g=me.goal=me.goal||{};S.mnErr='';S.mnOk=0;
  const chk=[['selfAvg',10,120,'01 average'],['avg',10,120,'01 target'],['selfMpr',0.2,6,'MPR'],['mpr',0.2,6,'MPR target']];
  for(const [k,lo,hi,l] of chk){if(!(k in v))continue;const n=numIn(v[k],lo,hi);if(n===false){S.mnErr=`Your ${l} should be between ${lo} and ${hi}.`;render();return}
    if(k==='selfAvg'||k==='selfMpr'){if(n!==me[k]){me[k]=n??undefined;const z=k==='selfAvg'?'x':'c';(P.myBot??={})[z]=null;(P.botN??={})[z]=0;me.selfAt=Date.now()}}else g[k]=n??undefined}
  S.mnv={};S.mnOk=1;saveP();syncSoon&&syncSoon(2000);render()}});
document.addEventListener('input',e=>{const t=e.target;if(t.matches&&t.matches('[data-mev]')){(S.mnv??={})[t.dataset.mev]=t.value;S.mnOk=0}});

// ---------- updates: seamless, never forced ----------
// A new version downloads quietly in the background and is used the next time the app is
// refreshed or reopened. Nothing reloads by itself, so games in progress carry on untouched.
// (The game in progress is saved on the device, so even a refresh mid-game picks up where it was.)
// Rule for releases: database changes are additive only (old functions keep working), so a phone
// still running the previous version keeps syncing fine until it refreshes.
if('serviceWorker' in navigator){
  const check=()=>navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check()});
  setInterval(check,1800e3);
}
// Drill history is kept per drill: join both lists, oldest first, newest 200 kept
function mergeDlog(a,b){const o={...(a||{})};Object.keys(b||{}).forEach(k=>{if(!Array.isArray(b[k]))return;const seen=new Set((o[k]||[]).map(x=>x.t));o[k]=(o[k]||[]).concat(b[k].filter(x=>x&&!seen.has(x.t))).sort((x,y)=>(x.t||0)-(y.t||0)).slice(-200)});return o}
