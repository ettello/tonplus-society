/* ---------- cloud accounts + sync (Supabase, via database functions only) ---------- */
const SYNCK=['dlog','cc','pzr','g9','tb','gate','atd','path','pathHide','rh','seenRules','newTips','routes','stk','taskDone','coach','ladStart','dblTrack','coHint','crAuto','tapOut','pub','dst','ccCh','tk','tks','dtk','myBot','botN','tplan','ach','show','trim','mhFrom'];
function uuid4(){try{if(crypto.randomUUID)return crypto.randomUUID()}catch(e){}const b=new Uint8Array(16);crypto.getRandomValues(b);b[6]=b[6]&15|64;b[8]=b[8]&63|128;const h=[...b].map(x=>(x+256).toString(16).slice(1)).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20)}
function devId(){if(!P.device){P.device=uuid4();saveP()}return P.device}
async function sbCfg(){
  if(!SB.cfg){try{SB.cfg=JSON.parse(localStorage.getItem('tps.cfg')||'null')}catch(e){}}
  // asked once per visit, and again a little later if that didn't get through. Everyone who needs it meanwhile waits for the same answer
  if(!SB.cfgOk&&!SB.cfgP&&Date.now()-(SB.cfgAt||0)>15e3){SB.cfgAt=Date.now();SB.cfgP=(async()=>{try{const r=await fetch('/api/config',{cache:'no-store'});if(r.ok){const c=await r.json();if(c&&c.url&&c.key){SB.cfg=c;SB.cfgOk=1;localStorage.setItem('tps.cfg',JSON.stringify(c))}}}catch(e){}SB.cfgP=null})()}
  if(!SB.cfg&&SB.cfgP)await SB.cfgP;
  return SB.cfg}
async function rpc(fn,args){const c=await sbCfg();if(!c)throw Error('offline');
  let r;try{r=await fetch(c.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:c.key,'Content-Type':'application/json'},body:JSON.stringify(args)})}catch(e){throw Error('offline')}
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
  if(r.status===404&&j&&j.code==='PGRST202')throw Error("This isn't switched on yet. Check back soon."); // app is live a step ahead of the database
  if(!r.ok)throw Error((j&&(j.message||j.hint))||('Server error '+r.status));
  if(j&&j.error)throw Error(j.error);return j}
const isOff=e=>e&&e.message==='offline';
const cloudOK=()=>!!(P.me&&P.synced&&!/@(example\.com|tonplus\.local)$/.test(ME_EMAIL));
function myBlob(){const pr=prof(ME_EMAIL),dev={};SYNCK.forEach(k=>{if(P[k]!==undefined)dev[k]=P[k]});
  return {v:1,evCur:P.evCur||0,prof:pr,me:{goal:P.me.goal,level:P.me.level,joined:P.me.joined,mkt:P.me.mkt,selfAvg:P.me.selfAvg,selfMpr:P.me.selfMpr,selfAt:P.me.selfAt},dev,
    pub:pubBlob(),...(pubShow('pub_bot')&&canFriend()?{bot:fbPrint(pr.mlog)}:{})}}
function applyBlob(e,d){P.evIds=[];if(!d||!d.prof)return;P.profiles[e]=d.prof;P.evCur=d.evCur||0;const ls=P.stk;if(d.dev)SYNCK.forEach(k=>{if(k in d.dev)P[k]=d.dev[k]});if(ls&&ls.e===e&&ls.d>((P.stk||{}).d||0))P.stk=ls;if(d.me&&P.me)Object.assign(P.me,d.me)}
// Anonymous usage counts + crash reports (no names, emails or stats)
function count(k){(P.uq??={})[k]=(P.uq[k]||0)+1;clearTimeout(SB.ut);SB.ut=setTimeout(flushUsage,20000)}
async function flushUsage(){const day=new Date().toISOString().slice(0,10),q=P.uq||{};if(P.uDay===day&&!Object.keys(q).length)return;
  P.uq={};try{await rpc('track',{p_device:devId(),p_counts:q});P.uDay=day;saveP0()}catch(e){for(const k in q)P.uq[k]=(P.uq[k]||0)+q[k]}
  try{const eq=JSON.parse(localStorage.getItem('tps.errq')||'[]');if(eq.length){localStorage.setItem('tps.errq','[]');const ua=(navigator.userAgent.match(/(iPhone|iPad|Android[^;)]*|Macintosh|Windows NT [\d.]+)/)||[''])[0]+' '+((navigator.userAgent.match(/(OS \d+_\d+|Chrome\/\d+|Version\/[\d.]+)/)||[''])[0]);
    for(const m of eq.slice(0,5))await rpc('report_error',{p_msg:m,p_view:String(S&&S.view||''),p_ua:ua,p_ver:APPV})}}catch(e){}}
// ---------- push notifications ----------
const pushOK=()=>{try{return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&!!(SB.cfg&&SB.cfg.vapid)}catch(e){return false}};
const urlB64=s=>{const p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from([...b].map(c=>c.charCodeAt(0)))};
async function pushSave(){const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlB64(SB.cfg.vapid)});
  let tz='America/New_York';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||tz}catch(e){}
  return rpc('save_push',{p_device:devId(),p_sub:sub.toJSON(),p_tz:tz,p_remind:P.remindHour==null?null:P.remindHour,p_recap:P.recapPush!==false})}
async function pushOn(){P.pushAsked=1;saveP();if(!pushOK())return;try{const perm=await Notification.requestPermission();if(perm!=='granted'){P.push=0;saveP();render();return}await pushSave();P.push=1;count('feature:push-on');saveP()}catch(e){SB.err='Notifications: '+e.message}render()}
async function pushOff(){P.push=0;saveP();try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(sub)await sub.unsubscribe();await rpc('delete_push',{p_device:devId()})}catch(e){}render()}
function pushCard(){if(!cloudOK()||!pushOK()||P.pushAsked||Notification.permission!=='default')return '';return `<section class="card pushc"><h2>Get a heads-up?</h2><p class="sub">We'll let you know when a match from the bar lands on your account, plus a practice reminder if you want one.</p><div class="pzb"><button class="btn" data-a="pushon">Turn on</button><button class="btn alt" data-a="pushno">Not now</button></div></section>`}
function pushSettings(){if(!pushOK())return `<p class="note">${cloudOK()?"This browser can't do notifications. On iPhone, add Ton+ to your home screen first (iOS 16.4 or newer).":'Sign in to a club account to get notifications.'}</p>`;
  const on=P.push&&Notification.permission==='granted';const hrs=[['off','Off'],...[8,10,12,15,17,18,19,20,21].map(x=>[String(x),(x%12||12)+(x<12?'am':'pm')])];
  return `<p class="lbl">Notifications</p>${seg('pushset',on?'on':'off',[['off','Off'],['on','On']],'segf')}${on?`<p class="lbl">Practice reminder</p><select class="fbt" data-a2="remind" onchange="setRemind(this.value)">${hrs.map(([v,l])=>`<option value="${v}" ${String(P.remindHour??'off')===v?'selected':''}>${l}</option>`).join('')}</select><p class="lbl">Monday recap</p>${seg('recapset',P.recapPush===false?'off':'on',[['on','On'],['off','Off']],'segf')}`:''}`}
function setRemind(v){P.remindHour=v==='off'?null:+v;saveP();if(P.push)pushSave().catch(()=>{})}
function syncSoon(ms){if(!cloudOK())return;SB.dirty=true;clearTimeout(SB.t);SB.t=setTimeout(syncNow,ms||30000)}
function outbox(fn,args){(P.outbox??=[]).push({fn,args,at:Date.now()});saveP();setTimeout(syncNow,500)}
// Send what's waiting when nobody is signed in, and before someone signs in: once they do, the server ties this device to them
async function drainOutbox(){for(let i=0;i<40&&SB.busy;i++)await new Promise(z=>setTimeout(z,150));if(SB.busy||!(P.outbox||[]).length)return;SB.busy=true;try{await flushOutbox()}catch(e){}finally{SB.busy=false}}
async function flushOutbox(){const q=P.outbox||[];while(q.length){const it=q[0];try{if(it.fn==='@notify'){fetch('/api/notify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(it.args)}).catch(()=>{})}else await rpc(it.fn,it.args)}catch(e){if(isOff(e))return false;console.warn('outbox drop',it.fn,e.message)}q.shift();saveP()}return true}
// First sync for members created before accounts existed (testers' phones): upload what's on the phone.
async function migrate(){const e=ME_EMAIL,a=P.accounts[e]||{};let name=P.me.name;
  for(let k=0;k<6;k++){try{const r=await rpc('sign_up',{p_device:devId(),p_email:e,p_name:name,p_pin:a.pin||'0000',p_country:P.me.country||'US',p_level:P.me.level||null,p_marketing:!!P.me.mkt,p_data:myBlob()});
      if(name!==P.me.name){P.me.name=name;a.name=name;ME=name;SB.note=`Your name was taken on the club list, so you're "${name}" now. Change it any time in Profile.`}
      P.accounts[e]={...a,no:r.member_no||a.no,ph:a.ph||pinHash(e,a.pin||'0000')};delete P.accounts[e].pin;P.synced=1;saveP();return true}
    catch(err){if(isOff(err))return false;
      if(/name is taken/i.test(err.message)){name=P.me.name.replace(/ \d+$/,'')+' '+(k+2);continue}
      if(/already a member/i.test(err.message)){try{const r=await rpc('sign_in',{p_device:devId(),p_email:e,p_pin:a.pin||''});
          const sg=r.data&&r.data.prof?r.data.prof.games||0:0;if(P.accounts[e]){P.accounts[e].ph=P.accounts[e].ph||pinHash(e,a.pin||'');delete P.accounts[e].pin}if((prof(e).games||0)>sg)P.synced=1,SB.dirty=true;else applyBlob(e,r.data);P.synced=1;saveP();return true}
        catch(e2){SB.err='This email already has a club account with a different PIN. Sign out and sign in with that PIN.';return false}}
      SB.err=err.message;return false}}return false}
// Stats and bots made on someone else's phone are drawn into pages here, so only plain words and numbers get in
function tame(v,rx,d){d=d||0;if(typeof v==='string')return v.replace(rx||/[^\w .,%:+–−-]/g,'').slice(0,rx?4000:40);if(!v||typeof v!=='object')return v;if(d>8)return null;if(Array.isArray(v))return v.slice(0,500).map(x=>tame(x,rx,d+1));
  const o={};Object.keys(v).slice(0,500).forEach(k=>{if(k!=='__proto__')o[tame(k,rx)]=tame(v[k],rx,d+1)});return o}
function tamePub(s){if(!s||typeof s!=='object'||Array.isArray(s))return null;s=tame(s);['md','an','tc','form','m30','pl'].forEach(k=>{if(s[k]!=null&&!Array.isArray(s[k]))delete s[k]});['sh','ct'].forEach(k=>{if(s[k]!=null&&(typeof s[k]!=='object'||Array.isArray(s[k])))delete s[k]});if(s.md)s.md=s.md.filter(Array.isArray);return s}
// add = totals, max/min = records (min is best leg), und = take a record back, but only if it still stands
function applyEvent(pr,d){if(!d)return;const A=d.add||{},X=d.max||{},N=d.min||{},V=d.und||{},T=d.set||{},U2=d.push||{},Q=d.qs||{},PL=d.pull||{};
  for(const k in A)pr[k]=(pr[k]||0)+A[k];for(const k in X)pr[k]=pr[k]==null?X[k]:Math.max(pr[k],X[k]);for(const k in N)pr[k]=pr[k]?Math.min(pr[k],N[k]):N[k];for(const k in V)if(pr[k]===V[k][0]){if(V[k][1]==null)delete pr[k];else pr[k]=V[k][1]}for(const k in T){if(T[k]==null)delete pr[k];else pr[k]=T[k]}
  for(const k in PL){if(!Array.isArray(pr[k]))continue;PL[k].forEach(it=>{const js=JSON.stringify(it),ix=pr[k].findIndex(z=>JSON.stringify(z)===js);if(ix>=0)pr[k].splice(ix,1)})}
  for(const k in U2){pr[k]=(pr[k]||[]).concat(U2[k]);if(pr[k].length>400)pr[k]=pr[k].slice(-400)}
  if(Object.keys(Q).length){pr.qs=pr.qs||{};for(const k in Q)pr.qs[k]=(pr.qs[k]||0)+Q[k]}}
// the same change can arrive twice if the connection dropped halfway: each one counts once
function evSeen(d){const id=d&&(d.mid||d.undo&&'u'+d.undo);if(!id)return false;const L=P.evIds??=[];if(L.includes(id))return true;L.push(id);if(L.length>80)L.shift();return false}
async function syncNow(){if(!SB.busy&&!P.synced&&(P.outbox||[]).length)await drainOutbox();if(SB.busy||!P.me||/@(example\.com|tonplus\.local)$/.test(ME_EMAIL))return;SB.busy=true;SB.err='';
  try{
    if(!P.synced){const migOk=await migrate();if(!migOk)return}
    const dv=devId(),me=await rpc('me',{p_device:dv});
    if(!me){localSignOut('elsewhere');return}
    const ev=await rpc('pull_events',{p_device:dv,p_after:P.evCur||0});
    if(ev&&ev.length){const pr=prof(ME_EMAIL);ev.forEach(x=>{const d=tame(x.payload,/[<>]/g);if(!evSeen(d))applyEvent(pr,d);if(d&&d.undo){P.matches=(P.matches||[]).filter(y=>y.mid!==d.undo);P.mhX=(P.mhX||[]).concat(d.undo).slice(-40)}P.evCur=Math.max(P.evCur||0,x.id)});SB.dirty=true;saveP0()}
    if(ev&&ev.length||P.mhOf!==ME_EMAIL)mhLoad(1);
    if(SB.dirty){SB.dirty=false;delete P.sd;try{await rpc('save_me',saveArgs())}catch(e){SB.dirty=true;P.sd=1;throw e}} // cleared first, so a match that ends while this is on its way still goes up next time
    await flushOutbox();SB.last=Date.now();P.lastSync=SB.last;saveP0();
    if(ev&&ev.length&&S.view!=='game')render();
  }catch(e){SB.err=isOff(e)?'':e.message}finally{SB.busy=false;if(S&&S.view==='profile')render()}}
function saveArgs(){const pr=prof(ME_EMAIL);return {p_device:devId(),p_data:myBlob(),p_r01:pr.r01??null,p_rcr:pr.rcr??null,p_crest:S.crest||null,p_public:null}}
function saveP0(){try{localStorage.setItem(LS,JSON.stringify(P))}catch(e){}}
// What changed in each member's stats during a match on this device, so their own phone can add it
function statDelta(b,a){const d={add:{},max:{},min:{},set:{},push:{},qs:{},prev:{}};let any=0;
  for(const k in a){const x=a[k],y=b[k];
    if(k==='qs'&&x&&typeof x==='object'){for(const q in x){const dd=x[q]-((y||{})[q]||0);if(dd){d.qs[q]=dd;any=1}}continue}
    if(Array.isArray(x)){const n=Array.isArray(y)?y.length:0;if(x.length>n){d.push[k]=x.slice(n);any=1}else if(n&&x.length===n&&JSON.stringify(x[n-1])!==JSON.stringify(y[n-1])){d.push[k]=x.slice(-1);any=1}continue}
    if(typeof x==='number'){if(x===y)continue;any=1;if(k==='bestLeg'||k==='leg5'){d.min[k]=x;d.prev[k]=y??null}else if(/^(best|hi)/.test(k)||k==='bob27'){d.max[k]=x;d.prev[k]=y??null}else if(/^r(01|cr)n$/.test(k))d.add[k]=x-(y||0);else if(/^r(01|cr)$/.test(k)||y==null&&!/^(games|wins|solo|t\d+|x|c|d|legs)/.test(k)){d.set[k]=x;d.prev[k]=y??null}else d.add[k]=x-(y||0);continue}
    if(x!==y&&(typeof x!=='object'||x===null)){d.set[k]=x;d.prev[k]=y??null;any=1}}
  return any?d:null}
// The exact opposite of a match's stat change, used when a mis-scored match is deleted
function negate(d){const n={add:{},set:{},pull:{},qs:{},und:{}};for(const k in d.add||{})n.add[k]=-d.add[k];for(const k in d.set||{})n.set[k]=(d.prev||{})[k]??null;for(const R of [d.max||{},d.min||{}])for(const k in R)n.und[k]=[R[k],(d.prev||{})[k]??null];
  for(const k in d.push||{})n.pull[k]=d.push[k];for(const k in d.qs||{})n.qs[k]=-d.qs[k];return n}
function confirmTok(e){const c=(P.confirms||{})[e];return c&&c.exp>Date.now()?c.t:null}
function queueMatchSync(m,snap){if(!P.me&&!Object.keys(snap).length)return;const dv=devId();
  const mid=m.id||(m.id=uuid4()),keep={};
  Object.keys(snap).forEach(e=>{const d=statDelta(snap[e],prof(e));if(!d)return;d.mid=mid;keep[e]=d;const tok=confirmTok(e);if(e===ME_EMAIL||!tok)return;outbox('push_event',{p_device:dv,p_email:e,p_confirm:tok,p_payload:d});const pi=m.members.findIndex(mm=>m.emails&&m.emails[m.members.indexOf(mm)].includes(e)),others=m.koth?m.koth.pp.filter(x=>x.email!==e).map(x=>x.n).join(' & '):m.players.filter((_,i)=>i!==pi).join(' & ');outbox('@notify',{device:dv,email:e,confirm:tok,body:`${m.winner===pi?'You won':'Match result'}: ${GAMES[m.game].name} vs ${others}${m.need>1&&!m.koth?` (${m.won.join('–')})`:''}. Added to your stats.`})});
  P.mdel??={};const now=Date.now();for(const k in P.mdel)if(now-P.mdel[k].at>864e5)delete P.mdel[k];if(Object.keys(keep).length)P.mdel[mid]={at:now,d:keep};
  if(Object.keys(snap).length&&(cloudOK()||Object.keys(P.confirms||{}).length)){const f=kothFlat(m),players=f.members.flatMap((mm,i)=>mm.map((n,j)=>({name:n,email:lvlOf(f,i,j)?null:(f.emails&&f.emails[i][j])||null,bot:lvlOf(f,i,j)||null})));
    outbox('save_match',{p_device:dv,p_id:mid,p_players:players,p_data:{game:m.game,kind:m.kind,winner:f.winner,acts:f.acts,cfg:{...m.cfg,fbn:undefined,pemail:undefined,teams:m.cfg.teams&&m.cfg.teams.map(t=>({...t,emails:undefined}))},h:{...histOf(m),acts:undefined,n:f.members.map(x=>x.length)}},p_finished:new Date().toISOString()})}
  syncSoon(1500)}
function localSignOut(why){const e=ME_EMAIL;
  if(P.shared||why==='elsewhere'||why==='deleted'){delete P.profiles[e];if(P.accounts[e])delete P.accounts[e];SYNCK.forEach(k=>{delete P[k]})}else if(e)P.devOf=e;
  delete P.friends;delete P.frIn;delete P.frOut;delete P.frOf;delete P.pubs;delete P.bots;delete P.hasWord;delete P.tester;delete P.champs;delete P.sd;
  S.frAt=0;S.boAt=0;S.dAt=0;['duels','b_bobs','b_cc','club','fr','fp','fq','compNote','dErr'].forEach(k=>{S[k]=null});
  P.me=null;P.synced=0;P.evCur=0;ME='';ME_EMAIL='';saveP0();try{localStorage.removeItem('tps.s')}catch(x){}
  S.ob={...obNew(),step:why==='deleted'?'hi':'si',email:why==='elsewhere'?e:'',note:why==='elsewhere'?'You signed in on another device, so this one was signed out. Sign in again to use it here.':why==='auto'?'Signed out after an hour without activity.':why==='deleted'?'Your account has been deleted. Thanks for playing.':''};
  S.view='welcome';S.match=null;render();try{scrollTo(0,0)}catch(x){}}
/* ---------- match history that follows you ----------
   Every match is kept by the club. The ones scored on someone else's phone, or on your last phone, are added to the list here. */
function mhIn(r,i){const h=r.h||{},P0=(r.p||[]).map(x=>({n:String(x.n||'Player'),b:+x.b||0,me:!!x.me})),k=P0.findIndex(x=>x.me);if(k<0)return null;
  const N=Array.isArray(h.n)?h.n.map(Number):P0.map(()=>1),nums=a=>Array.isArray(a)?a.map(x=>+x||0):null,str=(a,f)=>Array.isArray(a)?a.map(x=>String(x==null?'':x)):f;let side=0,c=0;for(let j=0;j<N.length;j++){if(k<c+N[j]){side=j;break}c+=N[j]}
  const names=str(h.players,P0.map(x=>x.n)),at=Date.parse(r.at)||0,w=r.w==null?null:+r.w;
  return {id:at+i/1000,me:ME_EMAIL,side,w:w!=null&&w===side,bot:P0.some(x=>x.b),mid:String(r.id),at,re:1,emails:names.map((_,j)=>j===side?ME_EMAIL:null),d:new Date(at).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}),
    title:String(h.title||(GAMES[r.g]||{}).name||'Match'),kind:r.k,fmt:String(h.fmt||''),players:names,win:h.win!=null?String(h.win):w==null?'No winner':names[w]||'',won:nums(h.won)||names.map((_,j)=>j===w?1:0),setsWon:nums(h.setsWon),stats:str(h.stats,names.map(()=>'–')),
    acts:r.k==='x01'&&Array.isArray(r.acts)?r.acts.map(a=>({t:String(a.t),v:+a.v||0,k:+a.k||0,who:String(a.who||''),res:['Bust','No double'].includes(a.res)?a.res:null,after:+a.after||0})):null,
    tlog:Array.isArray(h.tlog)?h.tlog.map(x=>({who:String(x.who||''),leg:+x.leg||1,l:String(x.l||'')})):null}}
async function mhLoad(now){if(!cloudOK()||SB.mh||SB.mhNo||!now&&Date.now()-(SB.mhAt||0)<6e4)return;SB.mh=1;const e=ME_EMAIL;
  try{const r=await rpc('my_matches',{p_device:devId(),p_have:(P.matches||[]).map(x=>x.mid).concat(P.mhX||[]).filter(Boolean),p_after:P.mhFrom?new Date(P.mhFrom).toISOString():null});if(e!==ME_EMAIL||!Array.isArray(r))return;SB.mhAt=Date.now();P.mhOf=e;
    // matches saved here before they carried an id are matched up by time, so nothing shows twice
    const L=P.matches||[],T=y=>y.at||y.id||0,add=r.filter(x=>{if(L.some(y=>y.mid===x.id))return false;const y=L.find(z=>!z.mid&&Math.abs(T(z)-Date.parse(x.at))<12e4);if(y)y.mid=x.id;return !y}).map(mhIn).filter(Boolean);
    if(add.length)P.matches=L.concat(add).sort((a,b)=>T(b)-T(a)).slice(0,60);saveP0();if(add.length&&S.view==='stats')render()}
  catch(x){if(!isOff(x))SB.mhNo=1}finally{SB.mh=0}}
// Drills, medals and settings on this phone belong to whoever was signed in. Someone else starts clean.
function claimDevice(e){const was=(P.me&&P.me.email)||P.devOf;if(was&&was!==e){SYNCK.forEach(k=>{delete P[k]});delete P.last}delete P.devOf}
// Never sign out before the last match is saved. With no connection, the save waits in the outbox.
async function signOutNow(why){if(cloudOK()){const me=ME_EMAIL;for(let i=0;i<40&&SB.busy;i++)await new Promise(z=>setTimeout(z,150));SB.dirty=true;await syncNow();if(!P.me||ME_EMAIL!==me)return;
    const q=[];if(SB.dirty)q.push({fn:'save_me',args:saveArgs(),at:Date.now()});if(q.length)q.push({fn:'sign_out',args:{p_device:devId()},at:Date.now()});else try{await rpc('sign_out',{p_device:devId()})}catch(e){if(isOff(e))q.push({fn:'sign_out',args:{p_device:devId()},at:Date.now()})}
    if(q.length)P.outbox=(P.outbox||[]).concat(q);SB.dirty=false}localSignOut(why)}
// Shared devices (the bar iPad): sign out after an hour without a tap
let LASTACT=Date.now();['pointerdown','touchstart','keydown'].forEach(t=>addEventListener(t,()=>{LASTACT=Date.now()},{passive:true}));
setInterval(()=>{if(P&&P.shared&&P.me&&Date.now()-LASTACT>3600e3)signOutNow('auto')},60e3);
setInterval(()=>{if(P&&P.me&&navigator.onLine!==false)syncNow()},180e3);
addEventListener('online',()=>{syncNow();flushUsage()});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')syncNow()});
function seenInit(){if(P.me&&!P.me.guest&&P.seenVer===undefined)P.seenVer='0'}