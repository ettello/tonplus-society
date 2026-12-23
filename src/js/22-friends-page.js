/* ---------- Friends page: everyone, search, QR code, link, codes ---------- */
// A coloured circle with initials, so people are easy to tell apart
const FACEC=[['#227250','#0d3626'],['#1f4e6b','#0c2230'],['#6b2d2a','#2a100f'],['#7a5a1c','#33260a'],['#4b3a6b','#1e1630'],['#1f6b6b','#0c2c2e']];
function face(id,n,cls){const c=FACEC[Math.abs(hashStr(String(id||n||'?')))%FACEC.length],w=String(n||'?').trim().split(/\s+/),t=((w[0]||'?')[0]+(w.length>1?w[w.length-1][0]:(w[0]||'')[1]||'')).toUpperCase();
  return `<span class="pfc${cls?' '+cls:''}" style="background:${c[1]};background:linear-gradient(150deg,${c[0]},${c[1]})" aria-hidden="true">${esc(t)}</span>`}
function frPlays(e){return (prof(ME_EMAIL).mlog||[]).filter(x=>(x.opp||[]).includes(e)).length}
function frSorted(){const c={};friendList().forEach(f=>{c[f.e]=frPlays(f.e)});return friendList().slice().sort((a,b)=>c[b.e]-c[a.e]||frName(a.e).localeCompare(frName(b.e)))}
function frMatch(e,q){q=(q||'').trim().toLowerCase();return !q||frName(e).toLowerCase().includes(q)||e.includes(q)}
function frCode(t){const c=String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'');return /^[2-9A-HJKMNP-Z]{8}$/.test(c)?c:null}
const codeFmt=c=>c.slice(0,4)+'-'+c.slice(4);
const codeUrl=c=>location.origin+'/?f='+c;
function frListHtml(){const L=friendList().filter(f=>frMatch(f.e,S.frq)).sort((a,b)=>frName(a.e).localeCompare(frName(b.e)));if(!L.length)return `<p class="sub">${friendList().length?'No friend by that name.':'Nobody yet. Show someone your QR code, or send them your link.'}</p>`;
  let last='';return L.map(f=>{const h=frName(f.e)[0].toUpperCase(),hd=L.length>12&&h!==last?`<p class="lbl az">${esc(h)}</p>`:'';last=h;return hd+frRow(f)}).join('')}
function vFriends(){if(!canFriend()||!cloudOK())return `<div class="hub"><button class="back" data-a="view" data-v="profile">← You</button><section class="card"><h2>Friends</h2><p class="sub">Sign in to a club account to add friends.</p></section></div>`;
  const F=S.fr||(S.fr={email:''}),n=friendList().length;
  return `<div class="hub frpage"><button class="back" data-a="view" data-v="profile">← You</button><div class="shead"><h1 class="h">Friends</h1><span class="sub">${n||''}</span></div>
  ${frIn().length?`<section class="card frhome"><p class="lbl" style="margin:0">Friend request${frIn().length>1?'s':''}</p>${frInRows()}</section>`:''}
  <section class="card" id="fradd"><h2>Add a friend</h2>
    <div class="fway"><button data-a="fqqr">${FQI.qr}<b>My QR code</b><small>Side by side</small></button><button data-a="fqlink">${FQI.link}<b>Send a link</b><small>By text</small></button>${scanOK()?`<button data-a="fqscan">${FQI.scan}<b>Scan a code</b><small>With your camera</small></button>`:''}</div>
    <div class="ffind"><input type="text" data-fr="email" value="${esc(F.email||'')}" placeholder="Email or friend code" aria-label="Email or friend code" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="email" enterkeyhint="send"><button class="btn" data-a="fradd" ${F.busy?'disabled':''}>${F.busy?'Sending…':'Add'}</button></div>
    ${F.err?`<p class="err" role="alert">${esc(F.err)}</p>`:''}${F.ok?`<p class="note" role="status">${esc(F.ok)}</p>`:''}${F.inv?'<button class="btn alt" data-a="invite">Send them an invite</button>':''}</section>
  <section class="card" id="frall"><h2>Your friends</h2>${n>5?`<input type="search" class="fsearch" data-frq="1" value="${esc(S.frq||'')}" placeholder="Search ${n} friends" aria-label="Search friends" autocomplete="off">`:''}<div class="flist" id="frlist">${frListHtml()}</div></section>
  ${frOut().length?`<section class="card"><h2>Waiting for them</h2><div class="flist">${frOut().map(f=>`<div class="frow"><div class="fpick">${face(f.e,f.n)}<span class="ftx"><b>${esc(f.n)}</b><small>Request sent</small></span></div><button class="fadd" data-a="frcancel" data-v="${f.id}" aria-label="Cancel request to ${esc(f.n)}">Cancel</button></div>`).join('')}</div></section>`:''}
  </div>${S.fq?fqSheet():''}`}
const FQI={qr:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z"/></svg>',link:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg>',scan:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/></svg>'};
function qrSvg(t){const q=qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let d='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c+4} ${r+4}h1v1h-1z`;
  return `<svg class="qr" viewBox="0 0 ${n+8} ${n+8}" role="img" aria-label="QR code" shape-rendering="crispEdges"><rect width="${n+8}" height="${n+8}" fill="#fff"/><path d="${d}" fill="#06100b"/></svg>`}
function fqBody(){const q=S.fq,hd=t=>`<div class="shead"><h2 id="fq-t">${t}</h2><button class="k q done" data-a="fqx">Close</button></div>`;
  if(q.err&&q.k!=='scan')return hd('Add a friend')+`<p class="err" role="alert">${esc(q.err)}</p><button class="btn" data-a="${q.k==='link'?'fqlink':'fqqr'}">Try again</button>`;
  if(q.k==='done')return `<div class="fqdone">${face(q.e,q.n,'big')}<h2 id="fq-t">You and ${esc(q.n)} are friends</h2><p class="sub">You can see each other's stats and pick each other for games.</p><button class="btn" data-a="fqsee">See their card</button><button class="btn alt" data-a="fqx">Done</button><button class="fpl pfg" data-a="fqundo">Undo</button></div>`;
  if(q.k==='scan')return hd('Scan a code')+(q.err?`<p class="err" role="alert">${esc(q.err)}</p><p class="sub">You can type the 8-character code under their QR instead.</p>`:`<div class="fqcam"><video id="fqv" playsinline muted></video><i></i></div><p class="sub" style="text-align:center">Point at their QR code</p>`);
  if(!q.code)return hd(q.k==='qr'?'My QR code':'Send a link')+'<p class="sub fpw">One second…</p>';
  if(q.k==='qr')return hd('My QR code')+`<div class="fqqr">${qrSvg(codeUrl(q.code))}<b class="fqc">${codeFmt(q.code)}</b></div><p class="sub" style="text-align:center">They point their phone's camera at this, or type the code under You → Friends. You're friends right away.</p><p class="note" style="text-align:center">The code changes every few minutes.</p>`;
  return hd('Send a link')+`<p class="sub">Whoever opens it becomes your friend right away and sees what your Public profile switches allow. It works for 7 days.</p><p class="fqurl">${esc(codeUrl(q.code).replace(/^https?:\/\//,''))}</p><button class="btn" data-a="fqshare">Send it</button><button class="btn alt" data-a="fqcopy">${q.copied?'Copied ✓':'Copy link'}</button><button class="fpl pfg" data-a="fqnew">${q.sure?'Tap again: the old link stops working':'Make a new link'}</button>`}
function fqSheet(){return `<div class="scrim" data-a="fqx"></div><div class="sheet pssh fqsh" id="sheet" role="dialog" aria-modal="true" aria-labelledby="fq-t" tabindex="-1"><div class="grab"></div><div id="fqb">${fqBody()}</div></div>`}
function fqDraw(){const b=document.getElementById('fqb');if(b&&S.fq){b.innerHTML=fqBody();oldFix()}else render()}
var FQT=null,FQCAM=null;
function fqStop(){clearInterval(FQT);FQT=null;if(FQCAM){try{FQCAM.getTracks().forEach(t=>t.stop())}catch(e){}FQCAM=null}}
async function fqGet(k,nw){const q=S.fq;try{const r=await rpc('friend_code',{p_device:devId(),p_kind:k,p_new:!!nw});if(S.fq!==q)return;q.code=r.code;q.err='';q.at=Date.now()}catch(x){if(S.fq!==q)return;q.err=isOff(x)?"You're offline. Friend codes need a connection.":x.message}fqDraw()}
// Turn a code into a friend. Resolves when done; throws with a message to show.
async function frUse(code){let r;try{r=await rpc('friend_use',{p_device:devId(),p_code:code})}catch(x){throw Error(isOff(x)?"You're offline. Try again when you're connected.":x.message)}
  if(r.status==='self')throw Error("That's your own code.");if(r.status==='bad')throw Error('That code has expired. Ask them for a new one.');
  if(r.new){count('feature:friend-code');social('friend_link',{id:r.id})}S.frBusy=0;await frLoad(true);
  if(r.status==='pending'){flashT(`Waiting for ${r.name} to accept`);return r}
  if(r.status==='already'){flashT(`You and ${r.name} are already friends`);return r}
  if(isLive()){flashT(`You and ${r.name} are friends`);return r}
  fqStop();S.fq={k:'done',e:r.email,n:r.name,id:r.id};if(S.view!=='friends'){S.view='friends';S.sheet=false;S.psheet=null}render();return r}
function scanOK(){return 'BarcodeDetector' in window&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)}
Object.assign(H,{
  fqqr(){fqStop();S.fq={k:'qr'};render();fqGet('qr');const known=new Set(friendList().map(f=>f.id));
    // while the code is up: a new code every 5 minutes, and notice the moment someone scans it
    FQT=setInterval(()=>{const q=S.fq;if(!q||q.k!=='qr'||S.view!=='friends'){fqStop();return}if(document.visibilityState==='hidden')return;if(Date.now()-(q.at||0)>300e3){q.at=Date.now();fqGet('qr')}
      S.frBusy=0;frLoad(true).then(()=>{const f=friendList().find(x=>!known.has(x.id));if(f&&S.fq===q){fqStop();S.fq={k:'done',e:f.e,n:frName(f.e),id:f.id};fqDraw()}})},5000)},
  fqlink(){fqStop();S.fq={k:'link'};render();fqGet('link')},
  fqnew(){const q=S.fq;if(!q.sure){q.sure=1;fqDraw();return}q.sure=0;q.code='';q.copied=0;fqDraw();fqGet('link',true)},
  fqcopy(){const q=S.fq,u=codeUrl(q.code),ok=()=>{q.copied=1;fqDraw()};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,()=>copyText(u));else{const t=document.createElement('textarea');t.value=u;document.body.appendChild(t);t.select();try{document.execCommand('copy');ok()}catch(e){}t.remove()}},
  fqshare(){const u=codeUrl(S.fq.code);count('feature:friend-link');if(navigator.share)navigator.share({title:'Ton+ Society',text:'Add me on Ton+ Society, our darts app:',url:u}).catch(()=>{});else location.href='sms:?&body='+encodeURIComponent('Add me on Ton+ Society, our darts app: '+u)},
  async fqscan(){fqStop();const q=S.fq={k:'scan'};render();
    try{FQCAM=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})}catch(e){q.err=e&&e.name==='NotAllowedError'?"Ton+ isn't allowed to use the camera. You can turn it on in your browser's site settings.":"Couldn't open the camera.";if(S.fq===q)fqDraw();return}
    const v=document.getElementById('fqv');if(S.fq!==q||!v){fqStop();return}v.srcObject=FQCAM;v.play&&v.play();const det=new BarcodeDetector({formats:['qr_code']});
    FQT=setInterval(async()=>{if(S.fq!==q||S.view!=='friends'){fqStop();return}if(q.busy||v.readyState<2)return;q.busy=1;try{const c=(await det.detect(v)).map(x=>frCode(((x.rawValue||'').match(/[?&]f=([A-Za-z0-9-]+)/)||[0,x.rawValue])[1])).find(Boolean);if(c&&S.fq===q){fqStop();try{await frUse(c);if(S.fq===q){S.fq=null;render()}}catch(x){q.err=x.message;fqDraw()}return}}catch(e){}q.busy=0},300)},
  fqx(){fqStop();S.fq=null;render()},
  fqsee(){const e=S.fq.e;S.fq=null;render();H.fpopen(e)},
  fqundo(){const id=S.fq.id;S.fq=null;render();rpc('friend_remove',{p_device:devId(),p_id:id}).then(()=>{S.frBusy=0;return frLoad(true)}).then(()=>flashT('Removed'),x=>flashT(isOff(x)?"You're offline":'Try again'))}
});
document.addEventListener('input',e=>{const t=e.target;if(t.matches&&t.matches('[data-frq]')){S.frq=t.value;const l=document.getElementById('frlist');if(l){l.innerHTML=frListHtml();oldFix()}}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&S&&S.fq&&S.fq.k==='scan'){H.fqx()}});
/* ----- opened from a friend link or QR (…/?f=CODE): kept until you're signed in, then used once ----- */
(()=>{const c=frCode((location.search.match(/[?&]f=([A-Za-z0-9-]+)/)||[])[1]);if(c){P.pendF={c,at:Date.now()};saveP();try{history.replaceState(null,'',location.pathname)}catch(e){}}})();
var FRP=0;
function frPend(){const p=P.pendF;if(!p||FRP)return;if(Date.now()-p.at>7*864e5){delete P.pendF;saveP();return}
  if(cloudOK()&&S.view!=='welcome'&&S.tour==null){FRP=1;delete P.pendF;saveP();frUse(p.c).catch(x=>{if(/offline/i.test(x.message)){P.pendF=p;saveP()}else flashT(x.message)}).then(()=>{FRP=0});return}
  if(!p.n&&!p.pk&&S.view==='welcome'){p.pk=1;rpc('friend_peek',{p_code:p.c}).then(r=>{if(r&&r.name){p.n=r.name;saveP();if(S.view==='welcome')render()}},()=>{p.pk=0})}}
function frPendNote(){const p=P.pendF;return p&&p.n?`<div class="cnote pendn"><b>${esc(p.n)} wants to be friends on Ton+</b><br>Join or sign in and you're connected. Already have Ton+ on your home screen? Open it and enter <b>${codeFmt(p.c)}</b> under You → Friends.</div>`:''}
setInterval(()=>{if(S&&P&&P.pendF)frPend()},1500);
