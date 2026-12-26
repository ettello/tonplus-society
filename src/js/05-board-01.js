function dcBoard(m){
  const n=m.players.length,two=n===2,one=n===1,acts=legActs(m).filter(a=>a.t==='s'),col=m.players.map(()=>[]);acts.forEach((a,k)=>{a.n=k+1;col[a.p].push(a)});
  const rows=Math.max(1,...col.map((c,i)=>c.length+(m.turn===i&&!m.over?1:0)));
  {const run=m.players.map((_,i)=>m.koth?m.startV+(i===0?100:0):Math.max(2,(m.startV||GAMES[m.game].start)-((m.hc&&m.hc[i])||0)));acts.forEach(a=>{if(typeof a.res==='number')run[a.p]-=a.v;a.left=run[a.p]})}
  const lastA=acts.length?acts[acts.length-1]:null;
  const pdT=pdOn(m)&&(S.pdD||[]).length?pdTot():null;
  const typing=!botTurn(m)&&!S.edit&&!S.ask&&!S.eask&&(S.entry!==''||pdT!=null),ev=pdT!=null?pdT:typing?calc(S.entry):NaN,okv=typing&&!isNaN(ev)&&ev<=180,lft=okv?m.rem[m.turn]-ev:null;
  const al=i=>two?(i?'r':''):one?'':'c';
  const cell=(a,i,k)=>a?`<button class="${al(i)}${a===lastA&&!typing?' last':''}${a.res==='Bust'||a.res==='No double'?' bust':''}${S.eask&&S.eask.i===a.i?' sel':''}" data-a="editask" data-v="${a.i}" data-n="${k+1}">${(()=>{const v=`<b>${a.res==='Bust'?'Bust':a.res==='No double'?'–':a.v}</b>`,l=`<small class="lf">${a.left}</small>`;return al(i)===''&&two?l+v:v+l})()}<i class="vh"> left. ${esc(a.who)}, round ${k+1}${a===lastA?', last turn':''}. Tap to fix</i></button>`:`<span class="${al(i)}"></span>`;
  const pend=i=>`<span class="${al(i)} pend">${okv?ev:''}</span>`;
  const hist=[...Array(rows).keys()].map(k=>{const cur=!botTurn(m)&&k===col[m.turn].length;const c=i=>cur&&m.turn===i&&typing?pend(i):cell(col[i][k],i,k);
    if(two)return `<div class="dcrow">${c(0)}<span class="n${cur?' cur':''}">${cur&&m.turn===0?'◀ ':''}${k+1}${cur&&m.turn===1?' ▶':''}</span>${c(1)}</div>`;
    if(one)return `<div class="dcrow one"><span class="n${cur?' cur':''}">${cur?'◀ ':''}${k+1}</span>${c(0)}</div>`;
    return `<div class="dcrow many" style="grid-template-columns:44px repeat(${n},minmax(0,1fr))"><span class="n${cur?' cur':''}">${k+1}</span>${m.players.map((_,i)=>c(i)).join('')}</div>`}).join('');
  const side=i=>{const bt=i===m.turn&&m.bt&&botTurn(m)?m.bt.t:0,r=m.rem[i]-bt,co=S.coHint!==false&&r<=170&&r>1&&m.opened[i]?(simpleRoutes()?simpleOut(r):checkout(r)):null;const me=i===m.turn&&lft!=null,dead=bt>0&&!(m.bt.end&&m.bt.end.o)&&r<2,ln=m.players[i].length>11?' ln':'';
    return `<div class="dcp${on(m,i)?' on':''}${two&&i?' r':''}${two||one?'':' sm'}"><div class="dcn${ln}">${(()=>{const bl=!team(m,i)&&lvlOf(m,i,0);return bl?`${esc(m.players[i])}<small class="dclv">L${LV(bl)} · ~${Math.round(avgOf(bl))} avg</small>`:sname(m,i)})()}</div>${mem(m,i)}<div class="dcs"><span class="dcx">${(()=>{const L=legStat(m,i);return `<em title="This leg's average">${L.d?(L.p/L.d*3).toFixed(1):'–'}<small>leg</small></em><i title="Match average">${avg(m.st[i])}<small>match</small></i><s title="Darts this leg">${L.d}<small>darts</small></s>`})()}</span>${(()=>{const tap=P.tapOut!==false&&i===m.turn&&!me&&!typing&&!botTurn(m)&&!S.edit&&!S.ask&&!S.eask&&m.opened[i]&&r<=170&&r>1&&!!minOut(r);return `<b class="${me?(lft<0||lft===1?'bustv':'live'):dead?'bustv':bt?'live':''}${tap?' tapout':''}"${tap?` data-a="tapout" role="button" aria-label="Checked out ${r}"`:''}>${me?(lft<0||lft===1?'Bust':lft):dead?'Bust':r}</b>`})()}</div>${co&&canPin()&&!botTurn(m)?`<button class="hint pin" data-a="myroute" data-v="${r}" title="Tap to set your own route">${routeLabel(r,co)}</button>`:`<div class="hint${co||!m.opened[i]?'':' empty'}">${!m.opened[i]?'Needs a double':co?routeLabel(r,co):'&nbsp;'}</div>`}</div>`};
  const sc=m.fmt==='sets'?m.setsWon.join('-'):m.won.join('-');
  const mid=m.koth?`<div class="dcm"><b>${m.koth.pts[m.koth.king]}/${m.koth.need}</b><small>King's<br>points</small></div>`:one&&m.need<=1&&m.fmt!=='sets'?`<div class="dcm lo"><small>Leg ${m.legNo}</small></div>`:`<div class="dcm"><b>${sc}</b><small>${m.fmt==='sets'?`Sets<br>Legs ${m.legSet.join('-')}`:m.need>1?'Legs':'Leg '+m.legNo}</small></div>`;
  const head=two?`<div class="dchead">${side(0)}${mid}${side(1)}</div>`:one?`<div class="dchead one">${side(0)}${mid}</div>`:`<div class="dchead many" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${m.players.map((_,i)=>side(i)).join('')}</div><p class="dcleg">${m.fmt==='sets'?`Sets ${sc} · Legs ${m.legSet.join('-')}`:m.need>1?`Legs ${sc}`:`Leg ${m.legNo}`}</p>`;
  const area=S.eask?editAsk(m):botTurn(m)||S.edit||S.ask?pad(m):pdOn(m)?pdPad(m):dcPad(m);
  const tip=m.walk!=null&&m.coachMsg&&!OLD;
  return `${head}${m.koth?kothLine(m):''}${tip?`<button class="dchist wtip" data-a="coachx"><span><b>Tip ${m.walk+1} of 3</b> ${esc(m.coachMsg)}<small>${m.walk<2?'Tap for the next one':'Tap to close'}</small></span></button>`:`<div class="dchist" aria-label="Turn history. Tap a score to fix it.">${hist}</div>`}${area}`;
}
function editAsk(m){if(!m.acts[S.eask.i]){S.eask=null;return dcPad(m)}const a=m.acts[S.eask.i];return `<div class="pad dcpad eask"><p class="eq">Edit round ${S.eask.n} for ${esc(a.who)} <b>(${a.res==='Bust'?'Bust':a.v})</b>?</p><div class="row"><button class="k q" data-a="easkx">Cancel</button><button class="k go" data-a="easkok">Edit</button></div></div>`}
function legStat(m,i){let p=0,d=0;legActs(m).forEach(a=>{if(a.t==='s'&&a.p===i){d+=3;if(typeof a.res==='number')p+=a.v}});return {p,d}}
function setVol(v){P.vol=Math.max(.1,Math.min(1,v/100));saveP()}
function trendCard(){const ml=(prof(ME_EMAIL).mlog||[]).filter(x=>x.k==='x01'&&x.darts),now=Date.now(),a=(f,t)=>{const s=ml.filter(x=>x.t>=f&&x.t<t),d=s.reduce((q,x)=>q+x.darts,0);return d?s.reduce((q,x)=>q+x.pts,0)/d*3:null};
  const cur=a(now-30*864e5,now),prev=a(now-60*864e5,now-30*864e5);let line;
  if(cur==null)line='Play a 01 match and your trend shows up here.';else if(prev==null)line=`Your 01 average is ${cur.toFixed(1)} over the last 30 days.`;else{const d=cur-prev;line=Math.abs(d)<0.5?`Your 01 average is steady at ${cur.toFixed(1)} this month.`:`Your 01 average is ${d>0?'up':'down'} ${Math.abs(d).toFixed(1)} this month (${cur.toFixed(1)}).`}
  const pts=ml.slice(-20).map(x=>x.pts/x.darts*3),W=300,H=60;let svg='';if(pts.length>1){const mx=Math.max(...pts),mn=Math.min(...pts),sp=mx-mn||1;svg=`<svg viewBox="0 0 ${W} ${H}" class="spark" aria-hidden="true"><polyline fill="none" stroke="var(--brass2)" stroke-width="2.5" points="${pts.map((v,i)=>`${(i/(pts.length-1)*W).toFixed(1)},${(H-4-(v-mn)/sp*(H-8)).toFixed(1)}`).join(' ')}"/></svg>`}
  return `<section class="card trend"><p class="tline">${line}</p>${svg}</section>`}
const canPin=()=>['intermediate','expert'].includes(LVL());
const routeLabel=(r,co)=>(P.myRoutes&&P.myRoutes[r])||co.map(d=>d.l).join(' ');
const DORDER=['gate','treble','nine','dbl','atd','bobs','cc','take','ladder','pz','sit'];
// what a drill's number means: 24%, 42 darts, 167
const DRU={treble:'%',cc:'%',take:'%',dbl:'%',atd:' darts',nine:' darts',gate:' turns'};
function drVal(k,v){return k==='sit'?(v?'Won':'Lost'):v+(DRU[k]||'')}
// a drill page whose last number is in is a results page: tabs back, normal layout
function drDone(d){return !!d&&(d.over||d.done||d.k==='treble'&&d.v*3>=d.n||d.k==='atd'&&d.ti>=21||d.k==='ladder'&&d.i>=10)}
// sessions only compare with ones played the same way: 3 in a row with 3 in a row, T20 with T20
function drMode(k,x){const s=String(x.lab||'').split(' · ');return k==='nine'||k==='treble'?s[0]:k==='ladder'?s.slice(0,2).join():k==='dbl'?s[s.length-1]:k==='cc'?String(x.ty||''):''}
function drillCmp(k){const all=(P.dlog&&P.dlog[k])||[];if(!all.length||!DMETA[k])return '';const md=drMode(k,all[all.length-1]),L=all.filter(x=>drMode(k,x)===md);if(L.length<2)return `<p class="sub dcl">First time${all.length>1?' with these settings':''}. That's the score to beat.</p>`;
  const up=DMETA[k][2],vals=L.map(x=>x.v),last=vals[vals.length-1],before=vals.slice(0,-1),top=up?Math.max(...before):Math.min(...before),nb=up?last>top:last<top,l5=vals.slice(-6,-1),avg=l5.reduce((a,b)=>a+b,0)/l5.length,A=Math.round(avg);
  return `<div class="dcmp"><div${nb?' class="nb"':''}><b>${drVal(k,last)}</b><span>${nb?'New best':'This time'}</span></div><div><b>${drVal(k,top)}</b><span>${nb?'Old best':'Your best'}</span></div><div><b>${drVal(k,A)}</b><span>Usual</span></div></div>`}
// Match result share card: a 1080×1350 image drawn on a canvas
function drawCard(m){m=kothFlat(m);const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0f3b28');bg.addColorStop(1,'#04110b');g.fillStyle=bg;g.fillRect(0,0,W,H);
  g.strokeStyle='#d8b45a';g.lineWidth=6;g.strokeRect(36,36,W-72,H-72);
  const T=(t,x,y,f,c,al)=>{g.font=f;g.fillStyle=c||'#f3ead7';g.textAlign=al||'center';g.fillText(t,x,y)};
  T('Ton+ Society',W/2,140,"700 64px 'Cormorant Garamond',Georgia,serif",'#d8b45a');
  try{g.font="700 64px 'Cormorant Garamond',Georgia,serif";const tw=g.measureText('Ton+ Society').width,cx=W/2-tw/2-62;g.save();g.translate(cx-34,82);g.scale(.34,.34);
    g.fillStyle='#0f3d2e';g.strokeStyle='#d8b45a';g.lineWidth=7;g.lineJoin='round';const sh=new Path2D('M100 8 L184 30 L184 110 C184 160 148 192 100 214 C52 192 16 160 16 110 L16 30 Z');g.fill(sh);g.stroke(sh);
    g.fillStyle='#d8b45a';g.textAlign='center';g.font="700 104px 'Cormorant Garamond',Georgia,serif";g.fillText('T',92,150);g.font="700 60px 'Cormorant Garamond',Georgia,serif";g.fillText('+',138,118);g.restore()}catch(e){}
  const sr=m.series;T(`${GAMES[m.game].name}${sr?' · Chicago':''}${m.fmt==='sets'?` · Sets ${m.setsWon.join('–')}`:m.kh?` · Points ${m.won.join('–')}`:m.need>1?` · Legs ${m.won.join('–')}`:''}`,W/2,210,"600 40px 'Barlow',system-ui,sans-serif",'#cfdccf');
  const n=Math.min(m.players.length,4),cw=(W-120)/n,isX=m.kind==='x01';
  m.players.slice(0,4).forEach((nm,i)=>{const x=60+cw*i+cw/2,win=m.winner===i,st=m.st[i];
    if(win){g.fillStyle='rgba(216,180,90,.16)';g.fillRect(60+cw*i+10,260,cw-20,520)}
    T(win?'WINNER':' ',x,320,"700 30px 'Barlow',system-ui,sans-serif",'#d8b45a');
    T(nm.length>14?nm.slice(0,13)+'…':nm,x,400,`700 ${n>2?48:62}px 'Barlow Condensed',system-ui,sans-serif`,'#ffffff');
    const big=isX?avg(st):(st.cd?(st.marks/st.cd*3).toFixed(2):'–');T(big,x,560,`700 ${n>2?110:150}px 'Barlow Condensed',system-ui,sans-serif`,win?'#e9c66c':'#f3ead7');
    T(isX?'3-dart average':'marks per round',x,610,"500 30px 'Barlow',system-ui,sans-serif",'#9fb3a6');
    const rc=m.rchg&&m.rchg[i],dd=rc&&rc.before!=null?rc.after-rc.before:null;if(dd!=null)T(`${dd>=0?'+':''}${dd} rating`,x,680,"600 34px 'Barlow',system-ui,sans-serif",dd>=0?'#7fd19b':'#e58a8a');
    if(isX){const x2=[];if(st.t180)x2.push(st.t180+'×180');if(st.hiOut)x2.push('out '+st.hiOut);T(x2.join('  ·  '),x,740,"500 30px 'Barlow',system-ui,sans-serif",'#cfdccf')}});
  if(isX&&!m.kh){const R=legRows(m);if(R.length){const best=R.filter(r=>r.w!=null).map(r=>({p:r.w,d:r.per[r.w].d})).sort((a,b)=>a.d-b.d)[0];
    if(best)T(`Best leg: ${m.players[best.p]} in ${best.d} darts`,W/2,880,"600 38px 'Barlow',system-ui,sans-serif",'#f3ead7')}}
  T(new Date().toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}),W/2,980,"500 32px 'Barlow',system-ui,sans-serif",'#9fb3a6');
  g.fillStyle='#d8b45a';g.fillRect(140,1120,W-280,110);T('Join free · '+location.host,W/2,1190,"700 42px 'Barlow',system-ui,sans-serif",'#1a1206');
  return cv}
async function shareCard(m){const cv=drawCard(m),name='tonplus-result.png';count('feature:share-card');
  const blob=await new Promise(r=>{try{cv.toBlob(r,'image/png')}catch(e){r(null)}});
  try{if(blob&&navigator.canShare){const f=new File([blob],name,{type:'image/png'});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Ton+ Society',text:`Join me on Ton+ Society: ${location.origin}`});return}}}catch(e){if(e&&e.name==='AbortError')return}
  const url=blob?URL.createObjectURL(blob):cv.toDataURL('image/png');S.cardUrl=url;render()}
function legsOf(m){const L=[];let cur={acts:[]};m.acts.forEach(a=>{if(a.t==='st'||a.t==='kk')return;cur.acts.push(a);if(a.t==='o'){L.push(cur);cur={acts:[]}}});return L}
function legRows(m){if(m.kind!=='x01')return [];return legsOf(m).map((lg,i)=>{const per=m.players.map((_,p)=>{let pts=0,d=0,t100=0,t140=0,t180=0;lg.acts.forEach(a=>{if(a.p!==p)return;if(a.t==='s'){d+=3;if(typeof a.res==='number'){pts+=a.v;if(a.v===180)t180++;else if(a.v>=140)t140++;else if(a.v>=100)t100++}}else if(a.t==='o'){d+=a.k||3;pts+=a.v;if(a.v>=100)t100++}});return {pts,d,avg:d?pts/d*3:0,t100,t140,t180}});const o=lg.acts.find(a=>a.t==='o');return {n:i+1,w:o?o.p:null,out:o?o.v:null,per}})}
function legTable(m){const R=legRows(m);if(!R.length)return '';
  return `<section class="card legtab"><h2>Leg by leg</h2><div class="scroll"><table class="tt"><thead><tr><th>Leg</th>${m.players.map(n=>`<th>${esc(n)}</th>`).join('')}<th>Won by</th></tr></thead><tbody>${R.map(r=>`<tr><td>${r.n}</td>${r.per.map((x,p)=>`<td class="${r.w===p?'lw':''}">${x.avg.toFixed(1)}<small>${x.d} darts</small></td>`).join('')}<td>${r.w!=null?esc(m.players[r.w])+`<small>${r.out} out</small>`:''}</td></tr>`).join('')}</tbody></table></div></section>`}
const CHANGELOG=[
 {v:'1.19',d:'Dec 26',t:'Watch the bot throw',big:[
   ['A board for the bot','You see what it\'s going for, where every dart lands and its score counting down. It works with the phone on its side too.'],
   ['Setting up is quicker','Settings are on/off switches now. With three or four players, tap the numbers to pick who throws when.'],
   ['An easier way in','New people get three choices: join, just score a game, or sign in. The first tips follow their first turn.']],
  small:['Close the app while a bot is throwing and its turn goes on where it was','Good bots no longer leave themselves a number they can\'t finish','One Speed button while a bot throws','Bots have a robot for a face','New to darts: How to play shows what the rings of the board are worth','The players page fits on one screen on most phones','Chicago is for two sides']},
 {v:'1.18',d:'Dec 25',t:'Tidied up, corner to corner',big:[
   ['Matches, turn by turn','Open a match in Stats and both players sit side by side, like on the board, with the 100s, 140s and best finish on top.'],
   ['Club rank on the leaderboard','See who\'s really playing best among your friends. Averages and ratings are one tap away.'],
   ['Drill results you can read at a glance','This time, your best and what you usually do. Finish a session and you get every drill on one card.']],
  small:['King of the Hill: the result, your history and the shared picture show all three of you, with your own points and averages','King of the Hill: fixing a score twice no longer loses the King','Playing in threes: a loss only counts against whoever won','Stats: people next to bots, twelve numbers, and one line for each drill','Friends: their club rank and who leads between you','Bust, leg won and other messages no longer cover the game\'s name','Results: the winner is outlined in brass','A duel somebody just sent shows up as soon as you open Battles','Long sums on the scoring pad shrink to fit']},
 {v:'1.17',d:'Dec 25',t:'A bot to battle',big:[
   ['Nobody around? Battle the bot','Checkout Battles now have a bot that throws its own darts at the same finish, at your level. Just for fun, not rated.'],
   ['Tap who you\'re battling','The bot, a guest or a friend\'s face. No more typing names.']],
  small:['Cricket drills: what to do sits under the title instead of covering it','A tidier Account page','The winner of each battle round gets a +1 next to their score','End Doubles practice without throwing and you\'re straight back on Train']},
 {v:'1.16',d:'Dec 25',t:'Feels like an app on your phone',big:[
   ['Back goes back','The Back button or swipe on your phone takes you back one page. It used to close Ton+. In a match it saves the game first.'],
   ['A scoreboard from the oche','Turn your phone on its side during a match and the scores fill the screen. Turn it upright to score.'],
   ['Friends in one row','Picking players: swipe through the faces and tap. Legs and Rated stay on the screen.']],
  small:['Scoring keys buzz lightly on phones that can. Switch it off in Settings, Caller & sound','Android: one tap installs Ton+, and holding the icon jumps to Play, Train, Battles or Friends','Pulling the page down no longer reloads a match','The same back arrow and title on every page','The same on/off switch everywhere']},
 {v:'1.15',d:'Dec 25',t:'Calmer, and checked end to end',big:[
   ['A calmer Home','One big button to play, and today\'s task. Your club rank sits right under your name. Anything else waits its turn on one line.'],
   ['Teams and rated, right there','Pick a game and choose Singles or Teams at the top. The Rated switch is under the legs, and tells you when a game can\'t be rated and why.'],
   ['Cricket shows the gap','On your throw, the other player\'s side shows how far they are ahead or behind you, like +16 or −16. It moves with every dart. Their points are still there, just smaller.'],
   ['Match history that follows you','A match scored on someone else\'s phone now shows up in your history too, turn by turn. So does everything from your old phone when you sign in on a new one.']],
  small:['The tabs come back when a game ends, and Rematch stays in reach','A duel or weekly board try tells you how it went right there','The bot at your level moves with you in rematches and saved line-ups too','Large text no longer pushes scoring buttons off the screen','A training session leads straight into its next drill','Practice on your own no longer counts as a match won','Killer for two fits small phones','No signal at the end of a duel? Your score is sent when you\'re back','Notifications open the page they\'re about','Stronger protection for what friends\' profiles can show']},
 {v:'1.14',d:'Dec 25',t:'A simpler Ton+',big:[
   ['Four tabs','Play, Home, Train and You. Battles moved into Play. Stats, medals, friends and settings are all under You.'],
   ['A shorter Home','Play, train, or take on your bot. Below that, your club rank and today\'s task.'],
   ['One score','Your club rank comes first everywhere. The 01, Cricket and Battle ratings are in Stats when you want them.']],
  small:['Setting up a game: pick the game, tap who\'s playing, Start. Everything else is under Match settings','Joining is one form and one question, and the tour is four steps','New players get medals, club rank, duels and the weekly board after 3 matches','Medals have their own page, one group open at a time','Bigger small print']},
 {v:'1.13.1',d:'Dec 24',t:'Safer saves and small fixes',big:[
   ['Your records stay yours','A match scored on someone else\'s phone can no longer replace your best leg or best Bob\'s 27 with a lower one, and deleting a match never wipes an older record.'],
   ['Matches always save','Signing out waits for your last match to go up. With no connection, it saves as soon as there is one.'],
   ['Clear messages','A wrong PIN or security word now says so.']],small:['Someone new signing in on your phone starts clean','Weekly wins refresh every week','PINs are harder to guess']},
 {v:'1.13',d:'Dec 24',t:'New achievement tiers',big:[
   ['Member to Legend','Every achievement now has the same five tiers: Member, Regular, Captain, Chairman and Legend. Captain means better than most players, whichever one you look at. Everyone was recounted the same way, so some medals moved.'],
   ['Club rank shows how you play now','Your recent 01 and Cricket games, your longer record and your skill medals become one average, and that sets your rank. It fades slowly if you stop playing.'],
   ['New ranks unlock card styles','Regular, Captain, Chairman and Legend each unlock one. Pick yours under You, then Customize.'],
   ['Pick 3 medals for your card','They replace badges. Your friends see them on your profile.']],small:['Two new achievements: Comeback and Shanghai','Hidden medals are ranked by how hard they are','Quick Leg and Perfect Leg now count 501 only']},
 {v:'1.12',d:'Dec 24',t:'More trebles to train',big:[
   ['Treble scoring, 20 to 15','Pick any treble from 20 to 15, or All to work down through every number with 1, 3 or 5 rounds at each. You see how many you hit at each one.']],small:['Drill stats show your best rate at each treble','Drill results fill the screen on phones']},
 {v:'1.11',d:'Dec 23',t:'9-dart takeout keeps score for you',big:[
   ['No more counting','Type each turn like a normal game of 01. You see what\'s left, the route and your 3 turns, and it counts the darts. Checkout Challenge does the same when it gives you 9 darts at a number.'],
   ['Steadier all round','We played through every corner of the app thousands of times and fixed what broke, like odd screens after leaving a match or a session early.'],
   ['Copy and share always answer','If your browser blocks sharing, you now get the text copied, or a message saying it could not.']],small:['A guide to the whole app with a one-minute video: Settings, Display & help','The app still opens offline after you\'ve read the Privacy or Terms page','The coin toss fits every phone screen','You can set your experience level without an account','Moving an old account now brings its drill history','Checkout Challenge on Easy shows the right label']},
 {v:'1.10',d:'Dec 23',t:'Achievements, and your own training session',big:[
   ['Achievements','A new tab on Stats: 34 to chase, each with medals from Bronze to Black. See what you\'re closest to, and find the hidden ones. Games you\'ve already played count.'],
   ['Edit Today\'s session','On Train, tap Change. Add, swap, move or remove drills and set the minutes for each. It stays yours until you go back to Picked for you.']],small:['The timer now runs during Situational Cricket']},
 {v:'1.9',d:'Dec 23',t:'Play your friends\' bots',big:[
   ['A bot that throws like your friend','Open a friend\'s profile to play their bot. It scores, finishes and plays Cricket the way they do. Each game unlocks after 20 legs.'],
   ['Send them a card','Beat it or lose to it, then let them know. They get to answer back.']],small:['Your own bot, its record and the off switch are on the You page']},
 {v:'1.8',d:'Dec 23',t:'Smarter bots',big:[
   ['Your bot knows your game','It learns from every game you play, against people too. Your last 12 count for about half, so it keeps up with your form.'],
   ['Bots with character','Some score heavy, some finish well, and they all feel it a little when you\'re close to winning.']],small:['Bot averages now show what they really throw','Your bot follows you to any device']},
 {v:'1.7',d:'Dec 23',t:'New drill: 9-dart takeout',big:[
   ['9 darts, one number','Finish it on a double. Stay at the board, count your darts and tap how many it took. Auto finds your level and moves with you, or pick your own range.'],
   ['Training picked for you','Today\'s session, Home and the weekly recap now look at how you play and what needs work, and tell you why.'],
   ['Your day streak works now','Finish Today\'s task to add a day. Seven in a row earns a freeze for a day you miss.'],
   ['Your session, your settings','On Train, tap Change on Today\'s session to set up each drill in it.']],small:[]},
 {v:'1.6',d:'Dec 23',t:'New Play flow + friends that work',big:[
   ['Pick a game, then your players','Tap a game and the players page opens: you\'re already in, so just tap faces to add friends, a bot or a guest.'],
   ['Add friends in seconds','Show your QR code, or text your link. The new Friends page has search, requests and everyone in one place.'],
   ['Better battle challenge rounds','Take turns, 3 darts each. First to hit the double wins, then take the point or go double or nothing.']],small:['The menu during a game now has End game, Change players and Restart','Change players from the end screen or next to Play again','Just keep score: Home vs Away, with nothing saved','Match history only shows games you played in','The leaderboard shows your real friends, with a switch for the whole club and one to hide yourself','New solo challenge: 9 darts to take out a number','The keyboard no longer covers the button you need']},
 {v:'1.5',d:'Dec 23',t:'Friends + challenge rounds',big:[
   ['Friend requests','Send a request by email or after a match. Once they accept, tap a friend to see their card, stats, badges and your head-to-head.'],
   ['Challenge rounds','Checkout Challenge and battles now mix in one double to hit. Stay at the board, count your darts, enter the total once.'],
   ['Try something new','Home suggests a minigame you haven\'t played yet.']],small:['Tap any badge to see what it means','Your record is split into people and bots. Only you can see your bot games','The Public profile switches control what friends see','Remember PIN on this device is off until you tick it','From Monday the weekly Checkout board and new duels include 2 challenge rounds']},
 {v:'1.4',d:'Dec 23',t:'Friends + faster player picking',big:[
   ['Pick yourself in one tap','You\'re signed in, so you go straight into any spot with no PIN.'],
   ['Friends list','Add friends from the You page or while picking players. They show up first when you set up a game or send a duel.'],
   ['Smoother PIN screen','Bigger keys, no more page jumping, and a switch to remember a player on this device for 2 hours.']],small:[]},
 {v:'1.3',d:'Dec 22',t:'A fresh new look',big:[
   ['New Home page','A big Play again card up top, then Today\'s training and Play a bot. Your numbers and today\'s task sit together in one card.'],
   ['New Play and Train pages','Everything on one screen. Games and drills are big cards grouped by type, and each drill shows your best score.'],
   ['Fits every screen','Game screens now fit small phones, fold phones and short laptops with no scrolling. Phones held sideways get a turn-upright screen.']],
  small:['Every scoring button now matches the new look: emerald for hits and numbers, gold for Enter, red for a miss','Battles starts with one Start a battle card; You and Settings get tidy grouped lists with icons','Chicago now sits with 501, 301 and Cricket under Match play','Rated / Casual is one clear switch','Status messages float over the board instead of pushing it down','The guided tour fits every screen size and points at the new Home cards','Your player card on Stats keeps its full look','What\'s new is shorter, in build order, and lives in Settings instead of Home']},
 {v:'1.2',d:'Dec 22',t:'King of the Hill + quicker scoring',big:[
   ['New game: King of the Hill','3 players: one King against two Challengers who share a score. The King starts 100 higher. Find it under Play → Party games.'],
   ['Tap your score to check out','On a finish, tap the number you have left (it has a dotted gold underline) instead of typing it.'],
   ['Last turn highlighted','The latest score in the 501 history glows gold, and every score shows what was left after it.'],
   ['Games survive a refresh','A refresh mid-game picks up right where you were, and updates never interrupt a game.']],
  small:['Coin toss: tap "Anthony starts" right on the coin screen','Your first Cricket game asks how a turn should end: tap Enter, or move on after the 3rd dart','Darts at double is off by default (switch in Settings → Scoring)','3–4 player Cricket: each player\'s card sits over their own marks column, and the thrower\'s column is highlighted','3–4 player Killer: each target button sits under that player\'s card','Solo 501 uses the same scoreboard and keypad as 2-player games','Stats explain an empty checkout % when tracking is off','Settings → Scoring: switch for tap-to-check-out','On a shared device, a saved game never carries over to the next player']},
 {v:'1.1',d:'Dec 22',t:'Bar iPad + your account',big:[
   ['Bar iPad layouts','501, Cricket and Killer each have their own fixed layout on older iPads: big keys and no scrolling.'],
   ['Forgot your PIN?','Set a security word in Settings → Account, then choose a new PIN yourself from the sign-in screen.'],
   ['Move an old account here','Made a second account by mistake? Settings → Account brings its games and stats into this one.']],
  small:['Tidier 501 screen: Back and Miss line up and names fit on phones','Reset my stats starts fresh but keeps your rating and rank','The caller is off by default and plainer when on (Finishes only, or Every score)','Doubles practice: throw 3 darts at the double, tap how many hit, then it moves on','No double-tap or pinch zoom, so quick taps never zoom','Cricket puzzle results pop up in the middle of the screen','The guided tour scrolls each feature into clear view']},
 {v:'1.0.1',d:'Dec 21',t:'Older iPad support',big:[
   ['Works on older iPads','iPads on iOS 10 open the app and sign in without errors.'],
   ['Everything fits','501, Cricket, the coin toss and the Checkout Challenge fit on one screen, and the turn history keeps the last 3 turns in view.']],
  small:['If the app ever fails to start, the error report still reaches us']},
 {v:'1.0',d:'Dec 21',t:'Launch',big:[
   ['Ton+ Society is live','Score 501, 301, Cricket, Killer and Chicago series, with ranks, averages and pro stats that follow you to any device.'],
   ['Train and battle','Training sessions built from your weak spots, drills, Cricket puzzles and Checkout Battles against friends or the bot.']],
  small:['Bots from Trainee to CEO','Help for new players and a guided tour','Share your results as an image card','Get notified when a match lands']}
];
const APPV=CHANGELOG[0].v;
const VERSION_TAG='tps-'+APPV;
const BOGEY=[169,168,166,165,163,162,159];
function vWhatsNew(){if(P.seenVer!==APPV){P.seenVer=APPV;saveP()}
  const rel=(c,k)=>{const body=`<ol class="wnbig">${c.big.map(([t,b])=>`<li><b>${esc(t)}</b><span>${esc(b)}</span></li>`).join('')}</ol>${c.small&&c.small.length?`<details class="wnmore"><summary>Also in this update <i>${c.small.length}</i></summary><ul>${c.small.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`:''}`;
    const head=`<span class="wnv">v${c.v} · ${esc(c.d)}</span><h2>${esc(c.t)}</h2>`;
    return k===0?`<section class="scard wnrel latest">${head}${body}</section>`:`<details class="scard wnrel"><summary>${head}<em>${c.big.length} highlight${c.big.length===1?'':'s'} ›</em></summary>${body}</details>`};
  return `<div class="hub wn2">${pgHead("What's new",'view','settings')}
  ${CHANGELOG.map(rel).join('')}<p class="note" style="text-align:center">Ton+ Society v${APPV}</p></div>`}
function aimNote(m){const r=m.rem[m.turn],who=`${whoText(m)}<em class="tt"> to throw</em>`;if(!isNew()||botTurn(m))return who;
  if(!m.opened[m.turn])return 'Aim: any double to start';
  if(r<=170&&r>1){const co=simpleRoutes()?simpleOut(r):checkout(r);if(co)return 'Aim: '+co.map(d=>d.l).join(' → ');if(BOGEY.includes(r))return `${r} can't be finished in 3 darts. Score to leave a finish.`}
  return who}
const pdOn=m=>m&&m.kind==='x01'&&!botTurn(m)&&(P.pdMode??isNew());
const pdTot=()=>(S.pdD||[]).reduce((a,d)=>a+d.v,0);
const WALK=()=>(P.pdMode??isNew())?["Tap what each dart hit. Double or treble? Tap that first, then the number.","Missed the board? Tap Miss. Wrong one? Back takes it away.","After three darts, tap Enter. Then it's the next player's turn."]:["Add up your 3 darts and type the total, like 45. The side buttons are common scores.","Made a mistake? Back deletes a digit, or undoes the last turn.","Tap Enter. Your score goes down and it's the next player's turn."];
function crLeadMsg(m){if(m.kind!=='cricket'||m.drill||m.over||m.pending||!(isNew()||isBeg())||botTurn(m)||m.players.length<2)return '';
  const p=m.turn,opp=m.players.map((_,i)=>i).filter(i=>i!==p),om=Math.max(...opp.map(i=>m.cp[i])),lead=m.cp[p]-om;
  const myOpen=CR.filter((_,ti)=>m.mk[p][ti]>=3&&opp.some(i=>m.mk[i][ti]<3)).map(v=>v===25?'Bull':v),theirs=CR.filter((_,ti)=>m.mk[p][ti]<3&&opp.some(i=>m.mk[i][ti]>=3)).map(v=>v===25?'Bull':v);
  if(lead<0)return `You're behind by ${-lead}. ${theirs.length?`Close ${theirs[0]} to stop them scoring`:'Close numbers'}${myOpen.length?`, or score on ${myOpen[0]}`:''}.`;
  if(lead>0)return `You lead by ${lead}. ${theirs.length?`Close ${theirs[0]} to protect it.`:'Keep closing numbers.'}`;
  return `Level on points. ${myOpen.length?`Score on ${myOpen[0]} to take the lead.`:'Close a number to get ahead.'}`}
const standalone=()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}};
const LVUP={new:['beginner',10,30],beginner:['intermediate',25,45]};
function lvUpTo(){const L=LVUP[LVL()];if(!L||!P.me||P.me.guest)return '';const pr=prof(ME_EMAIL),a=pr.xDarts?pr.xPts/pr.xDarts*3:0;return (played()>=L[1]||played()>=3&&a>=L[2])&&!(P.lvlNo&&Date.now()-P.lvlNo<7*864e5)?L[0]:''}
const LVNM={beginner:'Beginner',intermediate:'Intermediate'};
function lvlUpRow(){const k=lvUpTo();return k?nrow('hsopen','lv',"You've got the hang of it",`Move up to ${LVNM[k]}?`,'lvlno'):''}
function lvlUpBody(){const k=lvUpTo();return k?`<p>${k==='beginner'?'You keep simple checkout routes and Cricket tips. Scoring goes back to typing totals, and you can switch any time.':'Pro checkout routes and tougher bots. Change it any time in Settings.'}</p><button class="btn" data-a="lvlset" data-v="${k}">Switch to ${LVNM[k]}</button><button class="btn alt" data-a="lvlno">Not now</button>`:''}
function pdPad(m){const D=S.pdD||(S.pdD=[]),mod=S.pdMod||1,tot=pdTot(),full=D.length>=3;
  const lab=d=>d.v===0?'Miss':d.n===25?(d.m===2?'Bull':'25'):(d.m===3?'T':d.m===2?'D':'')+d.n;
  const shown=D.length?`<i>${D.map(lab).join(' · ')}</i>${tot}`:'';
  const note=D.length?'':aimNote(m);
  const nb=n=>`<button class="k${n===25?' bull':''}" data-a="pdn" data-v="${n}" ${full||(n===25&&mod===3)?'disabled':''}>${n===25?(mod===2?'Bull':'25'):n}</button>`;
  const md=(v,l)=>`<button class="k q${mod===v?' sel':''}" data-a="pdmod" data-v="${v}" aria-pressed="${mod===v}">${l}</button>`;
  return `<div class="pad dcpad pdpad"><div class="dctop"><button class="k back" data-a="pdback" ${D.length||U.length?'':'disabled'}>Back</button><div class="dcdisp${D.length?' ty':''}" aria-live="polite"><b>${shown||'&nbsp;'}</b><span>${note}</span></div>${D.length?'<button class="k go" data-a="pdent">Enter</button>':'<button class="k miss" data-a="pdmiss">Miss</button>'}</div>
  <div class="pdmods">${md(1,'Single')}${md(2,'Double')}${md(3,'Treble')}<button class="k q pdtog" data-a="pdtog">Totals</button></div>
  <div class="pdgrid">${[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20].map(nb).join('')}${nb(25)}<button class="k miss" data-a="pdn" data-v="0" ${full?'disabled':''}>Miss</button></div></div>`}
function pdSubmit(){const m=S.match;if(!m||m.over||m.pending||m.legcard||botTurn(m))return;const D=S.pdD||[];if(!D.length)return;
  const r=m.rem[m.turn];let start=0;
  if(!m.opened[m.turn]){start=D.findIndex(d=>d.m===2||(d.n===25&&d.m===2));if(start<0){S.pdD=[];push();x01Score(m,0);render();return}}
  let left=r,dd=0,v=0;
  for(let k=start;k<D.length;k++){const d=D[k];if(left<=40&&left%2===0||left===50)dd++;left-=d.v;v+=d.v;
    if(left===0&&d.m===2){m.pdUsed=1;S.pdD=[];push();x01Out(m,v,k+1,dblTrack()?dd:undefined);render();return}
    if(left<=1)break}
  m.pdUsed=1;S.pdD=[];push();x01Score(m,v,dblTrack()&&dd?dd:undefined);render()}
function dcPad(m){
  const ev=calc(S.entry),rem=m.rem[m.turn],typing=S.entry!=='',op=m.opened[m.turn];
  const note=!typing?aimNote(m):isNaN(ev)?'':ev>180?'Max 180':'';
  const shown=typing?`${esc(S.entry)}${/[×+−]/.test(S.entry)&&!isNaN(ev)&&ev<=180?' = '+ev:''}`:'';
  const [L,R]=quickSet(m);
  const qd=v=>`<button class="k q" data-a="quick" data-v="${v}" ${typing?'disabled':''}>${v}</button>`;const lc=L.map(qd),rc=R.map(qd);
  const d=v=>`<button class="k" data-a="key" data-v="${v}">${v}</button>`;
  const r4=typing?`<button class="k opk" data-a="op" data-v="×" aria-label="Times">×</button>${d(0)}<button class="k opk" data-a="op" data-v="+" aria-label="Plus">+</button>`:`<button class="k ton" data-a="quick" data-v="100">100</button><button class="k max" data-a="quick" data-v="180">180</button><button class="k ton" data-a="quick" data-v="140">140</button>`;
  const right=typing?`<button class="k go" data-a="key" data-v="ent">Enter</button>`:op&&rem<=170?`<button class="k miss" data-a="bustk">Bust</button>`:`<button class="k miss" data-a="quick" data-v="0">Miss</button>`;
  const back=typing?`<button class="k back" data-a="key" data-v="del" aria-label="Delete last digit">Back</button>`:`<button class="k back" data-a="undo" ${U.length?'':'disabled'}>Back</button>`;
  return `<div class="pad dcpad"><div class="dctop">${back}<div class="dcdisp${typing?' ty':''}${shown.length+note.length>9?' ln':''}" aria-live="polite"><b>${shown||'&nbsp;'}</b><span>${note}</span>${typing?'':'<button class="pdsw" data-a="pdtog" aria-label="Per dart: tap each dart instead">Per dart</button>'}</div>${right}</div>
  <div class="dck">${lc[0]}${d(1)}${d(2)}${d(3)}${rc[0]}${lc[1]}${d(4)}${d(5)}${d(6)}${rc[1]}${lc[2]}${d(7)}${d(8)}${d(9)}${rc[2]}${lc[3]}${r4}${rc[3]}</div></div>`;
}
function slots(m){return `<div class="slots" aria-label="Darts this turn">${[0,1,2].map(k=>`<span>${esc(m.td[k]?.l??'')}</span>`).join('')}</div>`}
function foot(m,perDart){
  const ed=m.kind==='x01'&&legActs(m).some(a=>a.t==='s');
  return `<div class="row"><button class="k q" data-a="undo" ${U.length?'':'disabled'}>Undo</button>${ed?'<button class="k q" data-a="edit">Edit turns</button>':''}${perDart?`<button class="k q" data-a="endt" ${m.td.length?'':'disabled'}>End turn</button>`:''}</div>`;
}
function whoText(m){const l=lvlOf(m,m.turn,m.mi[m.turn]),nm=esc(team(m,m.turn)?thrower(m):fn(m,thrower(m)))+(l?` (L${LV(l)})`:'');return team(m,m.turn)&&!m.koth?`${nm} · ${esc(m.players[m.turn])}`:nm}
function botPanel0(m){
  const l=lvlOf(m,m.turn,m.mi[m.turn]);
  const big=m.kind==='x01'?(m.bt?m.bt.t:0):m.kind==='bobs'?bobTarget(m)===25?'DB':'D'+bobTarget(m):'';
  return `<div class="pad botpad"><div class="disp"><span class="sub">${whoText(m)} is throwing<br>${/\(L/.test(whoText(m))?'':'L'+LV(l)+' · '}${m.kind==='cricket'?MPRL(l)+' MPR':Math.round(avgOf(l))+' avg'}${(y=>y?' · '+y.n:'')(styOf(m,m.turn,m.mi[m.turn]))}</span><b>${big}</b></div>${slots(m)}${speedSeg()}<div class="row"><button class="k q" data-a="undo" ${U.length?'':'disabled'}>Undo my last turn</button></div></div>`;
}
function editPanel(m){
  const list=legActs(m).filter(a=>a.t==='s');
  if(S.edit.i!=null){const a=m.acts[S.edit.i];
    return `<div class="pad"><div class="disp"><span class="sub">Editing ${esc(a.who)}'s score<br>Was ${a.v}${a.res==='Bust'?' (bust)':''}</span><b aria-live="polite">${S.entry||'0'}</b></div>
    <div class="grid">${[1,2,3,4,5,6,7,8,9].map(v=>`<button class="k" data-a="key" data-v="${v}">${v}</button>`).join('')}<button class="k" data-a="key" data-v="del" aria-label="Delete digit">Del</button><button class="k" data-a="key" data-v="0">0</button><button class="k go" data-a="key" data-v="ent">Save</button></div>
    <div class="row"><button class="k q" data-a="editback">Back to list</button></div></div>`}
  return `<div class="pad"><h2>Edit a turn</h2><p class="sub">Tap a turn from this leg to change it. Every score after it is recalculated.</p><div class="elist">${list.map((a,k)=>`<button data-a="editpick" data-v="${a.i}" data-n="${k+1}"><span class="sub">${k+1}</span><span>${esc(a.who)}</span><span><b>${esc(a.res==='Bust'?'Bust':a.res==='No double'?'No dbl':a.v)}</b> <span class="sub">→ ${a.after}</span></span></button>`).join('')}</div><button class="k q" data-a="editx">Done</button></div>`;
}