// ---------- keep the game in progress across a refresh / app update ----------
// Only game state is kept (no open sign-in sheets, no typed PINs). Restored for up to 24h.
const LSS='tps.s',SKEEP=['view','setup','match','entry','coin','choose','speed','coHint','tsize','pstep','cc','ccFrom','dr','drs','dbs','ccs','ladD','pdD','pdMod','sess','tmin','tfocus'];
let sT=0;function saveSSoon(){clearTimeout(sT);sT=setTimeout(saveS,400)}
function saveS(){try{if(!S||!P||!P.me)return;const o={};SKEEP.forEach(k=>{if(S[k]!==undefined)o[k]=S[k]});localStorage.setItem(LSS,JSON.stringify({t:Date.now(),who:P.me.email||'',S:o,U:(U||[]).slice(-20)}))}catch(e){}}
addEventListener('pagehide',saveS);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveS()});
function loadS(){try{const d=JSON.parse(localStorage.getItem(LSS)||'null');if(!d||!d.S||Date.now()-d.t>864e5)return null;return d}catch(e){return null}}
function boot(d){
  seenInit();const sp=P.speed;
  if(d&&d.S&&d.S.v===5){S=d.S;U=d.U||[];if(S.coin&&S.coin.st==='flip')S.coin.st='done';if(S.match)S.match.bt=null}
  else{seed();const ls=loadS();if(ls&&P.me&&ls.who===(P.me.email||'')){const keep=['game','setup','dr','cc'].includes(ls.S.view);SKEEP.forEach(k=>{if(k in ls.S&&(k!=='view'||keep))S[k]=ls.S[k]});U=ls.U||[];if(S.match)S.match.bt=null;if(S.coin&&S.coin.st==='flip')S.coin.st='done'}}
  if(!P.me){S.view='welcome';S.match=null}
  S.speed=S.speed||sp||'med';
  if(S.coHint==null&&P.coHint!=null)S.coHint=P.coHint;
  if(!S.tsize&&P.tsize)S.tsize=P.tsize;
  try{render()}catch(e){try{window.onerror&&window.onerror('restore: '+e.message,'',0,0)}catch(x){}S.match=null;S.dr=null;S.cc=null;S.view='home';U=[];render()}
  if(P.sd)SB.dirty=true; // closed before the last change went up
  sbCfg();setTimeout(()=>{devId();syncNow();flushUsage()},800);
}
window.claude?.hot?.snapshot(()=>({S,U:U.slice(-30)}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
}
