// ---------- keep the game in progress across a refresh / app update ----------
// Only game state is kept (no open sign-in sheets, no typed PINs). Restored for up to 24h.
const LSS='tps.s',SKEEP=['view','setup','match','entry','coin','choose','speed','coHint','tsize','pstep','cc','ccFrom','dr','drs','dbs','ccs','ladD','pdD','pdMod','sess','tmin','tfocus'];
let sT=0;function saveSSoon(){clearTimeout(sT);sT=setTimeout(saveS,400)}
function saveS(){try{if(!S||!P||!P.me)return;const o={};SKEEP.forEach(k=>{if(S[k]!==undefined)o[k]=S[k]});localStorage.setItem(LSS,JSON.stringify({t:Date.now(),who:P.me.email||'',S:o,U:(U||[]).slice(-20)}))}catch(e){}}
addEventListener('pagehide',saveS);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveS()});
function loadS(){try{const d=JSON.parse(localStorage.getItem(LSS)||'null');if(!d||!d.S||Date.now()-d.t>864e5)return null;return d}catch(e){return null}}
// until 1.15 a drill or a leg on your own counted as a match won
function soloOut(p,bobs){if(!p||p.sv)return 0;p.sv=1;const n=(p.mlog||[]).filter(x=>x.opp&&!x.opp.length).length+bobs;if(n){p.solo=(p.solo||0)+n;p.games=Math.max(0,(p.games||0)-n);p.wins=Math.max(0,(p.wins||0)-n)}return n}
function soloFix(){const p=P.me&&!P.me.guest&&P.profiles[ME_EMAIL];if(p&&!p.sv){if(soloOut(p,dlN('bobs').length))SB.dirty=true;saveP()}}
// left before answering how well you play? Ask again, or the app would treat you as someone who plays a lot
const liveM=()=>!!S.match&&!S.match.over&&!S.match.sample;
function lvAsk(){if(P.me&&!P.me.guest&&!P.me.level&&!liveM()){S.ob={...obNew(),step:4};S.view='welcome'}}
function boot(d){
  if(P.pubs&&P.tameV!==1){Object.keys(P.pubs).forEach(e=>{const u=P.pubs[e];if(u){u.cc=tame(u.cc);u.stats=tamePub(u.stats)}});if(P.bots)Object.keys(P.bots.by||{}).forEach(k=>{P.bots.by[k].p=tame(P.bots.by[k].p)});P.tameV=1;saveP()}
  seenInit();const sp=P.speed;
  if(d&&d.S&&d.S.v===5){S=d.S;U=d.U||[];if(S.coin&&S.coin.st==='flip')S.coin.st='done';if(S.match)S.match.bt=null}
  else{seed();const ls=loadS();if(ls)S.bootAge=Date.now()-ls.t;if(ls&&P.me&&ls.who===(P.me.email||'')){const keep=['game','setup','dr','cc'].includes(ls.S.view);SKEEP.forEach(k=>{if(k in ls.S&&(k!=='view'||keep))S[k]=ls.S[k]});U=ls.U||[];if(S.match)S.match.bt=null;if(S.coin&&S.coin.st==='flip')S.coin.st='done'}}
  soloFix();lvAsk();
  // a result you've already seen isn't what the app should open on hours later
  if(!(d&&d.S)&&S.bootAge>18e5&&(S.view==='game'&&S.match&&S.match.over||S.view==='dr'&&S.dr&&(S.dr.over||S.dr.done)||S.view==='cc'&&S.cc&&S.cc.over)){S.view='home';S.match=null;S.dr=null;S.cc=null}
  delete S.bootAge;
  // a notification can open the page it's about
  {const g=(location.search.match(/[?&]go=(play|battles|friends|train|recap|stats)\b/)||[])[1];if(g){if(P.me&&S.view!=='welcome'&&!liveM()){S.view=g==='play'?'setup':g;S.pstep=2}try{history.replaceState(null,'',location.pathname)}catch(e){}}}
  if(!P.me){S.view='welcome';S.match=null}
  S.speed=S.speed||sp||'med';
  if(S.coHint==null&&P.coHint!=null)S.coHint=P.coHint;
  if(!S.tsize&&P.tsize)S.tsize=P.tsize;
  try{render()}catch(e){try{window.onerror&&window.onerror('restore: '+e.message,'',0,0)}catch(x){}S.match=null;S.dr=null;S.cc=null;S.view='home';U=[];render()}
  if(P.sd)SB.dirty=true; // closed before the last change went up
  sbCfg();setTimeout(()=>{devId();syncNow();flushUsage()},800);
}
// Once the page has loaded its own code, the browser is told to run nothing else, so text from other people can never turn into a script
addEventListener('load',()=>{try{const m=document.createElement('meta');m.httpEquiv='Content-Security-Policy';m.content="script-src 'self'; object-src 'none'; base-uri 'self'";document.head.appendChild(m)}catch(e){}});
window.claude?.hot?.snapshot(()=>({S,U:U.slice(-30)}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
}
