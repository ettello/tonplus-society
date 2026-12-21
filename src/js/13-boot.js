function boot(d){
  seenInit();const sp=P.speed;
  if(d&&d.S&&d.S.v===5){S=d.S;U=d.U||[];if(S.coin&&S.coin.st==='flip')S.coin.st='done';if(S.match)S.match.bt=null}
  else seed();
  if(!P.me){S.view='welcome';S.match=null}
  S.speed=S.speed||sp||'med';
  if(S.coHint==null&&P.coHint!=null)S.coHint=P.coHint;
  if(!S.tsize&&P.tsize)S.tsize=P.tsize;
  render();
  sbCfg();setTimeout(()=>{devId();syncNow();flushUsage()},800);
}
window.claude?.hot?.snapshot(()=>({S,U:U.slice(-30)}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
}
