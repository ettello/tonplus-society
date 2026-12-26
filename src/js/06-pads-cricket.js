function pad(m){
  if(botTurn(m))return botPanel(m);
  const who=whoText(m);
  if(m.kind==='x01'){
    if(S.edit)return editPanel(m);
    if(S.ask&&S.ask.dd)return `<div class="pad"><div class="disp"><span>${S.ask.out?who+' checks out':S.ask.bust?who+' busts':who+' scored '+S.ask.v}</span><b>${S.ask.out?S.ask.v:'?'}</b></div><p style="margin:0">How many darts at a double?</p><div class="grid">${[0,1,2,3].filter(k=>S.ask.out?k>=1&&k<=S.ask.k:k<=S.ask.max).map(k=>`<button class="k go" data-a="dd" data-v="${k}">${k}</button>`).join('')}</div><button class="k q" data-a="coX">Cancel</button></div>`;
    if(S.ask){const a=S.ask,sel=(x,y)=>x===y?' sel':'';return `<div class="pad copad"><div class="disp"><span>${who} checks out</span><b>${a.v}</b></div><p class="lbl" style="margin:0">Darts used</p><div class="grid three">${[1,2,3].map(k=>`<button class="k go${sel(a.k,k)}" data-a="co" data-v="${k}" ${k<a.min?'disabled':''} aria-pressed="${a.k===k}">${k}</button>`).join('')}</div>${dblTrack()?`<p class="lbl" style="margin:0">Darts at a double</p><div class="grid three">${[1,2,3].map(k=>`<button class="k${sel(a.d,k)}" data-a="dd" data-v="${k}" ${a.k&&k>a.k?'disabled':''} aria-pressed="${a.d===k}">${k}</button>`).join('')}</div>`:''}<button class="k q" data-a="coX">Cancel</button></div>`}
    const ev=calc(S.entry),rem=m.rem[m.turn],typing=S.entry!=='',lft=rem-(isNaN(ev)?0:ev);
    const big=!m.opened[m.turn]?(S.entry||'0'):!typing?rem:isNaN(ev)?rem:ev>180?'Max 180':(lft<0||lft===1)?'Bust':lft;
    const line2=!typing?(m.opened[m.turn]?'Type the score':'Enter points from the double on'):`${esc(S.entry)}${/[×+−]/.test(S.entry)&&!isNaN(ev)?' = '+ev:''} scored`;
    const qc=(arr)=>arr.map(([l,a,v])=>`<button class="k q${a==='op'?' op':''}" data-a="${a}" data-v="${v}">${l}</button>`).join('');
    return `<div class="pad"><div class="disp"><span class="sub">${who} · ${rem} left<br>${line2}</span><b aria-live="polite">${big}</b></div>
    <div class="kp3"><div class="qcol">${typing?qc([['×3','op','×3'],['×2','op','×2'],['×','op','×'],['+','op','+'],['−','op','−']]):[26,41,45,60,81].map(v=>`<button class="k q" data-a="quick" data-v="${v}">${v}</button>`).join('')}</div>
    <div class="grid">${[1,2,3,4,5,6,7,8,9].map(v=>`<button class="k" data-a="key" data-v="${v}">${v}</button>`).join('')}<button class="k" data-a="key" data-v="del" aria-label="Delete digit">Del</button><button class="k" data-a="key" data-v="0">0</button><button class="k go" data-a="key" data-v="ent">Enter</button></div><div class="qcol">${typing?qc([['+25','op','+25'],['+50','op','+50'],['+60','op','+60'],['=','op','='],['C','op','C']]):[85,100,140,180].map(v=>`<button class="k q" data-a="quick" data-v="${v}">${v}</button>`).join('')+(m.opened[m.turn]&&rem<=170?'<button class="k q bust" data-a="bustk">Bust</button>':'<button class="k q" data-a="quick" data-v="0">No<br>score</button>')}</div></div>
    ${foot(m,false)}</div>`;
  }
  if(m.kind==='cricket')return `<div class="pad"><div class="sub">${who} · dart ${m.td.length+1} of 3</div>${slots(m)}
    <div class="row"><button class="k q${S.mod===2?' sel':''}" data-a="mod" data-v="2" aria-pressed="${S.mod===2}">Double</button><button class="k q${S.mod===3?' sel':''}" data-a="mod" data-v="3" aria-pressed="${S.mod===3}">Treble</button></div>
    <div class="grid">${CR.map((v,ti)=>`<button class="k" data-a="cr" data-v="${ti}">${v===25?'Bull':v}</button>`).join('')}<button class="k w2 miss" data-a="miss">Miss</button></div>${foot(m,true)}</div>`;
  if(m.kind==='killer')return `<div class="pad"><div class="sub">${who}${m.kil[m.turn]?' is a Killer':` needs D${m.num[m.turn]} to become a Killer`} · dart ${m.td.length+1} of 3</div>${slots(m)}${m.players.length>2?`<div class="grid kgrid n${m.players.length}">${m.players.map((n,i)=>m.lives[i]>0?`<button class="k c${i}" data-a="kil" data-v="${i}">D${m.num[i]}<small>${esc(n)}</small></button>`:`<button class="k c${i} out" disabled>Out<small>${esc(n)}</small></button>`).join('')}<button class="k kmiss" data-a="miss">Miss</button></div>`:`<div class="grid two">${m.players.map((n,i)=>m.lives[i]>0?`<button class="k" data-a="kil" data-v="${i}">D${m.num[i]}<small>${esc(n)}</small></button>`:'').join('')}<button class="k kmiss" data-a="miss">Miss</button></div>`}${foot(m,true)}</div>`;
  const t=bobTarget(m),val=bobVal(m);
  return `<div class="pad"><div class="disp"><span class="sub">${who} · round ${m.round} of 21<br>Three darts at</span><b>${t===25?'DB':'D'+t}</b></div><p class="lbl" style="margin:0">How many hit?</p><div class="grid two">${[1,2,3].map(k=>`<button class="k hitk" data-a="bob" data-v="${k}">${k} hit${k>1?'s':''}<small>+${k*val}</small></button>`).join('')}<button class="k miss hitm" data-a="bob" data-v="0">Missed all 3<small>−${val}</small></button></div>${foot(m,false)}</div>`;
}
function speedSeg(){return `<div class="spd"><span>Bot speed</span>${seg('speed',S.speed||'med',[['slow','Slow'],['med','Medium'],['fast','Fast']],'segf')}</div>`}
// Whoever is throwing sees their own points. Everyone else shows how far ahead or behind they are of the thrower, live with
// every dart, with their real total small beside it
function crPts(m,i){const v=m.cp[i],d=v-m.cp[m.turn];if(i===m.turn||m.over)return `<b class="pts">${v}</b>`;
  return `<b class="pts df${d>0?' up':d?' dn':' ev'}" aria-hidden="true">${d>0?'+'+d:d?'−'+-d:'Even'}<small>${v} pts</small></b><i class="vh">${d?Math.abs(d)+(d>0?' ahead':' behind'):'Even'}, ${v} points</i>`}
function crBoard(m){
  const n=m.players.length,solo=n===1,bt=botTurn(m),full=m.td.length>=3||bt;
  const L=solo?0:Math.ceil(n/2),left=[...Array(L).keys()],right=[...Array(n-L).keys()].map(k=>k+L);
  const wide=n>2,cols=solo?'':`style="grid-template-columns:repeat(${L},minmax(0,1fr)) ${wide?'48px 64px 48px':'56px 88px 56px'} repeat(${n-L},minmax(0,1fr))"`;
  const rows=CR.map((v,ti)=>{
    const dead=solo?(m.drill?.k==='gate'?false:m.mk[0][ti]>=3):m.players.every((_,i)=>m.mk[i][ti]>=3),dis=full||(dead&&!solo)?'disabled':'';
    const b=(mult,cls,l)=>`<button class="${cls}" data-a="crd" data-v="${ti}" data-m="${mult}" ${dis} aria-label="${['','Single','Double','Treble'][mult]} ${v===25?'bull':v}">${l}</button>`;
    const mk=i=>`<span class="mk c${i}${on(m,i)?' on':''}">${SYM[Math.min(3,m.mk[i][ti])]}</span>`;
    const mid=`${b(2,'dt d','D')}${b(1,'num',v===25?'B':v)}${v===25?'<span></span>':b(3,'dt t','T')}`;
    if(wide)return `<div class="crr wide al${dead?' dead':''}">${mid}${m.players.map((_,i)=>mk(i)).join('')}</div>`;
    return `<div class="crr${dead?' dead':''}${wide?' wide':''}" ${cols}>${solo?mid+mk(0):left.map(mk).join('')+mid+right.map(mk).join('')}</div>`}).join('');
  const side=(i,r)=>{const bl=!team(m,i)&&lvlOf(m,i,0),nm=team(m,i)?sname(m,i):esc(bl?m.players[i]:fn(m,m.players[i])),lt=m.lastT[i]==null?'–':/^No /.test(m.lastT[i])?m.lastT[i]:String(m.lastT[i]).split(' ').join(' · ');
    return `<div class="side c${i}${r?' r':''}${on(m,i)?' on':''}"><span class="nm2${m.players[i].length>11?' ln':''}">${nm} ${dots(m,i)}</span>${bl?`<span class="who2">L${LV(bl)} · ~${MPRL(bl)} MPR</span>`:`<span class="who2">${m.st[i].cd?mpr(m.st[i])+' MPR':(m.players[i]===ME?'You':'&nbsp;')}</span>`}${mem(m,i)}${crPts(m,i)}<span class="prev">Last turn: ${esc(lt)}</span></div>`};
  let head;
  if(solo)head=`<div class="solohead"><div class="sstat"><b>${mpr(m.st[0])}</b><span>MPR</span></div><div class="sstat"><b>${m.mk[0].filter(x=>x>=3).length}/7</b><span>Closed</span></div><div class="sstat"><b>${m.st[0].cd}</b><span>Darts</span></div></div><p class="prev solo-prev"><span>Last turn: ${esc(m.lastT[0]??'–')} · dart ${Math.min(3,m.td.length+1)} of 3</span>${m.need>1?dots(m,0):''}</p>`;
  else if(n===2)head=`<div class="crh">${side(0)}<div class="mid">${m.need>1?`Leg ${m.legNo}<br>`:''}${bt?`<b>${esc(m.players[m.turn])}</b><br>is throwing`:`<b>${esc(String(thrower(m)).split(' ')[0])}</b><br>dart ${Math.min(3,m.td.length+1)} of 3`}</div>${side(1,true)}</div>`;
  else head=`<div class="crh4 al"><div class="crst">${m.need>1?`<small>Leg ${m.legNo}</small>`:''}<b>${esc(String(thrower(m)).split(' ')[0])}</b><span>${bt?'is throwing':`dart ${Math.min(3,m.td.length+1)} of 3`}</span></div>${m.players.map((_,i)=>side(i)).join('')}</div>`;
  return `${head}<div class="crrows"${wide?` style="--crn:${n}"`:''}>${rows}</div>
  <div class="crb"><button class="k q" data-a="undo" ${U.length?'':'disabled'}>Undo</button><div class="line" aria-live="polite">${m.td.length?m.td.map(x=>esc(x.l)).join(', '):`<span class="sub">${bt?(styOf(m,m.turn,m.mi[m.turn])||{n:'Bot is throwing'}).n:'Tap each dart'}</span>`}</div><button class="k go" data-a="crent" ${bt?'disabled':''}>Enter</button></div>
  <div class="row"><button class="k q" data-a="crclr" ${m.td.length&&!bt?'':'disabled'}>Clear turn</button><button class="k q miss" data-a="crmiss" ${m.td.length||bt?'disabled':''}>Miss</button></div>
  ${hasBot(m)?speedSeg():''}`;
}
const hasBot=m=>m.bots.some(x=>x.some(Boolean));
function coinPanel(m){
  const c=S.coin||{st:'call'},A=esc(fn(m,m.players[0])),B=esc(fn(m,m.players[1]));
  const word=x=>x==='h'?'heads':'tails';
  const rest=c.st==='done'?`transform:rotateX(${c.res==='t'?180:0}deg)`:'';
  const coin=`<div class="toss" aria-hidden="true"><div class="coin${c.st==='flip'?' spin':''}" style="--end:${c.res==='t'?1980:1800}deg;${rest}"><div class="face h"><b>H</b>Heads</div><div class="face t"><b>T</b>Tails</div></div><div class="shadow"></div></div>`;
  if(c.st==='pick')return `<div class="pad coinpad"><h2>Who throws first?</h2><p class="sub">Shot closest to the bull, or decided another way? Tap who starts.</p><div class="grid two"><button class="k go" data-a="first" data-v="0">${A}</button><button class="k go" data-a="first" data-v="1">${B}</button></div><button class="k q" data-a="recoin">Use the coin toss</button></div>`;
  if(c.st==='call'){
    if(m.bots[0].every(Boolean))return `<div class="pad coinpad"><h2>Coin toss</h2><p>${A} is calling it…</p>${coin}</div>`;
    return `<div class="pad coinpad"><h2>Coin toss</h2><p>${A} calls it.</p>${coin}<div class="grid two"><button class="k go" data-a="call" data-v="h">Heads</button><button class="k go" data-a="call" data-v="t">Tails</button></div><p class="lbl cs-l">Or tap who starts</p><div class="grid two cstart"><button class="k" data-a="first" data-v="0">${A} starts</button><button class="k" data-a="first" data-v="1">${B} starts</button></div>${hasBot(m)&&!m.bots[0].every(Boolean)?'<button class="k q" data-a="botalt">Skip: take turns, I start</button>':''}${chgLink(m)}</div>`;
  }
  if(c.st==='flip')return `<div class="pad coinpad"><h2>Coin toss</h2><p>${A} called ${word(c.call)}…</p>${coin}<p class="sub" role="status">Flipping</p></div>`;
  const w=c.call===c.res?0:1,W=esc(m.players[w]),L=esc(m.players[1-w]);
  if(m.bots[w].every(Boolean))return `<div class="pad coinpad"><h2>${c.res==='h'?'Heads':'Tails'}</h2><p class="res-call" role="status">${A} called ${word(c.call)}. <b>${W} wins the toss</b> and will throw first.</p>${coin}</div>`;
  return `<div class="pad coinpad"><h2>${c.res==='h'?'Heads':'Tails'}</h2><p class="res-call" role="status">${A} called ${word(c.call)}. <b>${W} wins the toss</b> and picks who throws first.</p>${coin}<div class="grid two"><button class="k go" data-a="first" data-v="${w}">${W} throws first<small>Winner starts</small></button><button class="k" data-a="first" data-v="${1-w}">${L} throws first<small>Give them the start</small></button></div></div>`;
}
function serStrip(m){
  const sr=m.series;if(!sr)return'';
  return `<div class="ser">${[0,1,2].map(k=>{const g=sr.games[k],lg=sr.log[k];
    const nm=g?GAMES[g].name:'Choice';
    const st=lg?(lg.w!=null?esc(m.players[lg.w])+' won':'Tied'):k===sr.n?'Now':k===2?'If tied 1–1':'Up next';
    return `<span class="${k===sr.n&&!m.over?'cur':''}${lg&&lg.w!=null?' won':''}"><i class="vh">Game ${k+1}: </i><b>${nm}</b>${st}</span>`}).join('')}</div>`;
}
// First Cricket game: let the player choose how a turn ends (asked once, then it's in Settings → Matches)
function crAskSheet(){return `<div class="scrim"></div><div class="sheet crask" id="sheet" role="dialog" aria-label="How should a turn end?" aria-modal="true" tabindex="-1"><div class="grab"></div><h2>How should a turn end?</h2><p class="sub">You can change this any time in Settings.</p>
<button class="btn" data-a="crset" data-v="off"><b>Tap Enter after each turn</b><small>A moment to catch a mis-tap before it counts</small></button>
<button class="btn alt" data-a="crset" data-v="on" style="margin-top:8px"><b>Move on after the 3rd dart</b><small>Fastest. Undo still fixes mistakes</small></button></div>`}

function chgLink(m){return m.drill||m.untracked||m.series&&m.series.n>0||m.legNo>1?'':'<button class="fpl chgl" data-a="chgp">Change players</button>'}
