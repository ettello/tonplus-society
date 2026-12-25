/* ---------- Friend bots: playing them, their records, and the card you send after ----------
   P.bots is this member's copy of bot_sync: friends' play profiles and records, my own bot's record, cards waiting. */
const BLW=['Beat your bot today. Up for a real one?','Took down your bot. When are we playing?','Just smoked your bot. When do I get the real one?','Your bot wants a rematch. Do you?','Tell your bot to practice. You too.'];
const BLL=['Your bot got me. Good darts.','Lost to your bot. I want the real one.','Your bot plays better than you do. Prove me wrong.','Robbed by a robot.','Your bot showed no mercy.'];
const BRW=['That was only my bot. Come get the real one.','Enjoy it while it lasts.','Fair play. You\'re next, though.'],BRL=['Even my bot owns you.','That was me on easy mode.','Good game. Bring snacks next time.'];
const fbFirst=n=>String(n||'').trim().split(/\s+/)[0]||'Friend',fbName=n=>fbFirst(n)+"'s bot",kOf=g=>g==='cricket'?'c':'x';
function botsOn(){return !!(cloudOK()&&canFriend()&&P.bots&&P.bots.of===ME_EMAIL)}
async function botLoad(force){if(!cloudOK()||!canFriend()||S.boBusy||(!force&&Date.now()-(S.boAt||0)<60e3))return;S.boBusy=1;S.boAt=Date.now();const me=ME_EMAIL;
  try{const r=await rpc('bot_sync',{p_device:devId()});if(me!==ME_EMAIL||!r||!r.bots)return;const was=JSON.stringify(P.bots||0),by={};r.bots.forEach(b=>{by[b.id]={p:tame(b.bot),w:b.w,l:b.l}});P.bots={of:me,by,mine:r.mine,cards:r.cards||[]};if(JSON.stringify(P.bots)!==was){saveP();frShow()}}
  catch(x){if(!isOff(x))S.boAt=Date.now()+6e5}finally{S.boBusy=0}}
// ok = ready to play, lock = still learning (n legs so far), none = switched off or no games yet
function fbInfo(e,k){const f=friendList().find(x=>x.e===e),b=f&&botsOn()&&P.bots.by[f.id],p=b&&b.p&&b.p[k];if(!p)return {st:'none',n:0};const ok=p.n>=FBN&&p.av!=null;return {st:ok?'ok':'lock',n:Math.min(p.n,FBN),lv:ok?(k==='c'?lvOfMpr(p.av):lvOfAvg(p.av)):null,p:b.p,w:b.w,l:b.l,id:f.id,av:p.av}}
function fbSlot(e,k){const i=fbInfo(e,k);return i.st==='ok'?{e,id:i.id,n:fbFirst(frName(e)),p:clone(i.p)}:null}
// one honest line about how they play, only what the numbers support
function fbTell(p,k){const o=[];if(k==='x'){const x=p.x,d=x.ls-x.lf;o.push(d>1?'Scores heavy, finishing lets them down':d<-1?'Deadly on the finish':'Solid from start to finish');if(x.sw>=3)o.push('runs hot and cold')}
  else{const c=p.c,d=c.lt-c.ll;o.push(c.ti===3?'Loves piling on points':c.ti===1?'Closes numbers first':'Points only when behind');if(c.fst)o.push('starts on '+CR[c.fst]+'s');else if(Math.abs(d)>1)o.push(d>0?'strongest on 20s':'strongest on the low numbers')}return o.join(', ')+'.'}
function fbUsed(s){if(!s||!s.fbn)return[];const o=[];const see=(n,b)=>{if(b&&s.fbn[n])o.push(n)};if(s.mode==='teams')s.teams.forEach(t=>t.members.forEach((n,j)=>see(n,(t.bots||[])[j])));else s.players.forEach((n,i)=>see(n,(s.pbot||[])[i]));return o}
// Before a game starts: use the friend's newest profile, and make sure their bot is ready for this game
function fbReady(s){const U=fbUsed(s);if(!U.length){delete s.fbn;return ''}if(s.game==='koth'&&!s.series)return 'Friend bots can\'t play King of the Hill yet.';if(!s.series&&!isMatchKind(GAMES[s.game].kind))return 'Friend bots play 501, 301 and Cricket.';const ks=s.series?['x','c']:[kOf(GAMES[s.game].kind)],keep={};
  for(const n of U){const old=s.fbn[n];for(const k of ks){const i=fbInfo(old.e,k);if(i.st!=='ok')return `${n} isn't ready for ${k==='c'?'Cricket':'501'} yet${i.st==='lock'?`: ${i.n} of ${FBN} legs`:''}.`}
    keep[n]=fbSlot(old.e,ks[0]);const lv=fbInfo(old.e,ks[0]).lv;if(s.mode==='teams')s.teams.forEach(t=>t.members.forEach((x,j)=>{if(x===n)t.bots[j]=lv}));else s.players.forEach((x,i)=>{if(x===n)s.pbot[i]=lv})}
  s.fbn=keep;return ''}
function fbFresh(o){if(!o)return undefined;const c=clone(o);Object.values(c).forEach(b=>{delete b.day});return c}
// ---- friend's profile: their bot
function fbCard(e){if(!botsOn())return '';const nm=fbName(frName(e)),X=fbInfo(e,'x'),C=fbInfo(e,'c');if(X.st==='none'&&C.st==='none')return `<section class="fps fbc"><p class="lbl">${esc(nm)}</p><p class="sub">Not available. They need to play on the latest version with their bot switched on.</p></section>`;
  if(X.st!=='ok'&&C.st!=='ok')return `<section class="fps fbc"><p class="lbl">${esc(nm)}</p><p class="sub">Still learning how they throw: ${X.n||0} of ${FBN} legs of 501, ${C.n||0} of ${FBN} of Cricket.</p></section>`;
  const rec=X.w+X.l||0,row=(i,k,g)=>i.st==='ok'?`<div class="fbr"><span class="ftx"><b>${g}</b><small>${esc(fbTell(i.p,k))}</small></span><button class="btn sm" data-a="fbplay" data-v="${k}">Play</button></div>`:`<div class="fbr lock"><span class="ftx"><b>${g}</b><small>Still learning: ${i.n} of ${FBN} legs</small><i class="fbm"><i style="width:${100*i.n/FBN}%"></i></i></span></div>`;
  return `<section class="fps fbc"><p class="lbl">${esc(nm)}</p>${row(X,'x','501')}${row(C,'c','Cricket')}${rec?`<p class="sub">Record against friends: <b>${X.w}–${X.l}</b></p>`:''}</section>`}
// ---- players page: ready bots as tiles
function fbTiles(inG,dis){if(!botsOn())return '';const s=S.setup;if(s.game==='koth'&&!s.series||!s.series&&!isMatchKind(GAMES[s.game].kind))return '';const ks=s.series?['x','c']:[kOf(GAMES[s.game].kind)],used=new Set(fbUsed(s));
  return frSorted().filter(f=>ks.every(k=>fbInfo(f.e,k).st==='ok')&&!used.has(fbName(frName(f.e)))).slice(0,8).map(f=>`<button class="ptile fbt" data-a="pfbot" data-v="${esc(f.e)}" ${dis}><span class="fbw">${face(f.e,frName(f.e))}<i>${ICB}</i></span><b>${esc(fbName(frName(f.e)))}</b></button>`).join('')}
// ---- after the match
function fbFinish(m,p){if(QUIET||m.sample||m.drill||p==null||m.players.length!==2||team(m,0)||team(m,1)||/forfeit|quit/i.test(m.note||''))return;const bi=[0,1].find(i=>lvlOf(m,i,0)&&fbOf(m,i,0)),hi=1-bi;if(bi==null||lvlOf(m,hi,0)||((m.emails[hi]||[])[0]||'')!==ME_EMAIL)return;
  const b=fbOf(m,bi,0),W=m.fmt==='sets'?m.setsWon:m.won,a=i=>{const s=m.st[i];return m.kind==='cricket'?(s.cd?+(s.marks/s.cd*3).toFixed(2):null):(s.darts?+(s.pts/s.darts*3).toFixed(2):null)};
  m.fbr={id:uuid4(),e:b.e,n:b.n,w:p===bi,s:`${W[hi]}-${W[bi]}`,g:m.kind==='cricket'?'cricket':m.game==='301'?'301':'501',a:a(hi),b:a(bi)};count('feature:friend-bot-'+(p===bi?'lost':'won'));
  outbox('bot_result',{p_device:devId(),p_id:m.fbr.id,p_owner:b.id,p_game:m.fbr.g,p_bot_won:m.fbr.w,p_score:m.fbr.s,p_me:m.fbr.a,p_bot:m.fbr.b});S.boAt=0}
function fbEnd(m){const r=m.fbr;if(!r)return '';return `<button class="btn big fbsend" data-a="bcopen" ${r.sent?'disabled':''}>${r.sent?`Card sent to ${esc(r.n)} ✓`:r.w?`Tell ${esc(r.n)} their bot got you`:`Send ${esc(r.n)} a card`}</button>`}
const bSc=s=>String(s||'').replace('-','–'),bAv=(g,x)=>x==null?'–':g==='cricket'?(+x).toFixed(2)+' MPR':(+x).toFixed(1)+' avg';
function bcFace(o){return `<div class="bcard${o.w?' lost':''}"><p class="bcq">“${esc(o.q)}”</p><div class="bcs"><div><span>${esc(o.a)}</span><small>${bAv(o.g,o.av)}</small></div><b>${bSc(o.s)}</b><div><span>${esc(o.b)}</span><small>${bAv(o.g,o.bv)}</small></div></div><p class="bcf">${o.g==='cricket'?'Cricket':o.g} · Ton+ Society</p></div>`}
function bcSheet(){const m=S.match,r=m&&m.fbr,d=S.bc;if(!r||!d)return '';const L=r.w?BLL:BLW;
  return `<div class="scrim" data-a="bcx"></div><div class="sheet bcsh" id="sheet" role="dialog" aria-modal="true" aria-labelledby="bc-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="bc-t">Card for ${esc(r.n)}</h2><button class="k q done" data-a="bcx">Close</button></div>
  ${bcFace({q:L[d.i],w:r.w,a:ME,b:fbName(r.n),s:r.s,g:r.g,av:r.a,bv:r.b})}
  <p class="lbl">Pick a line</p><div class="bcl" role="radiogroup">${L.map((t,i)=>`<button role="radio" aria-checked="${i===d.i}" class="${i===d.i?'on':''}" data-a="bcline" data-v="${i}">${esc(t)}</button>`).join('')}</div>
  ${d.err?`<p class="err" role="alert">${esc(d.err)}</p>`:''}<button class="btn" data-a="bcsend" ${d.busy||r.sent?'disabled':''}>${r.sent?'Sent ✓':d.busy?'Sending…':`Send to ${esc(r.n)}`}</button><button class="btn alt" data-a="bcpic" style="margin-top:8px">Share as a picture</button></div>`}
// ---- Home: cards waiting
function bcHome(){if(!botsOn())return '';return (P.bots.cards||[]).slice(0,1).map(c=>{const n=fbFirst(c.n);
  if(c.in){const L=c.w?BLL:BLW,R=c.w?BRL:BRW;return `<section class="card bch"><div class="pch"><h2>${c.w?`Your bot beat ${esc(n)}`:`${esc(n)} beat your bot`}</h2><button class="k q" data-a="bcdone" data-v="${c.id}" aria-label="Dismiss">✕</button></div>${bcFace({q:L[c.line]||L[0],w:c.w,a:n,b:'Your bot',s:c.s,g:c.g,av:c.a,bv:c.b})}<p class="lbl">${c.w?'Rub it in':'Answer back'}</p><div class="bcl">${R.map((t,i)=>`<button data-a="bcreply" data-v="${c.id}:${i}">${esc(t)}</button>`).join('')}</div></section>`}
  const R=c.w?BRL:BRW,L=c.w?BLL:BLW;return `<section class="card bch"><div class="pch"><h2>${esc(n)} answered</h2><button class="k q" data-a="bcdone" data-v="${c.id}" aria-label="Dismiss">✕</button></div><p class="bcy">You: ${esc(L[c.line]||L[0])}</p><p class="bcq big">“${esc(R[c.reply]||R[0])}”</p></section>`}).join('')}
// ---- You page: my own bot
function myBotCard(){if(!botsOn())return '';const p=fbPrint(prof(ME_EMAIL).mlog),on=pubShow('pub_bot'),M=P.bots.mine||{w:0,l:0,last:[]},row=(q,g,k)=>`<div class="fbr${q.n>=FBN?'':' lock'}"><span class="ftx"><b>${g}</b><small>${q.n>=FBN?esc(fbTell(p,k)):`${q.n} of ${FBN} legs`}</small>${q.n>=FBN?'':`<i class="fbm"><i style="width:${100*Math.min(q.n,FBN)/FBN}%"></i></i>`}</span>${q.n>=FBN?`<em>${on?'Ready':'Off'}</em>`:''}</div>`;
  return `<section class="card fbc" id="mybot"><div class="pch"><h2>Your bot</h2>${M.w+M.l?`<b class="fbrec">${M.w}–${M.l}</b>`:''}</div><p class="sub">Friends can play a bot that throws like you. It learns from games you play from now on.</p>${row(p.x,'501','x')}${row(p.c,'Cricket','c')}
  <label class="tg"><span>Let friends play my bot</span><input type="checkbox" id="pub_bot" data-pub="pub_bot" ${on?'checked':''}></label>
  ${(M.last||[]).length?`<p class="lbl">Latest</p>${M.last.map(x=>`<p class="fbg"><span>${x.w?`Beat ${esc(x.n)}`:`Lost to ${esc(x.n)}`} <small>${x.g==='cricket'?'Cricket':x.g}</small></span><b>${bSc(x.s.split('-').reverse().join('-'))}</b></p>`).join('')}`:''}</section>`}
// ---- the picture version, 1080 x 1350
function drawBotCard(o){const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),bg=g.createLinearGradient(0,0,W,H);
  (o.w?['#4a1518','#1a0608']:['#14543a','#04110b']).forEach((c,i)=>bg.addColorStop(i,c));g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='#d8b45a';g.lineWidth=6;g.strokeRect(36,36,W-72,H-72);
  const se="'Cormorant Garamond',Georgia,serif",co="'Barlow Condensed',system-ui,sans-serif",sa="'Barlow',system-ui,sans-serif",T=(t,x,y,f,c,al)=>{g.font=f;g.fillStyle=c||'#f3ead7';g.textAlign=al||'center';g.fillText(t,x,y)};
  T('Ton+ Society',W/2,150,`700 64px ${se}`,'#d8b45a');T(o.g==='cricket'?'Cricket':o.g,W/2,208,`600 36px ${sa}`,'#cfdccf');
  let sz=112,L=[];for(;sz>56;sz-=6){g.font=`700 ${sz}px ${se}`;L=[];let ln='';('“'+o.q+'”').split(' ').forEach(w=>{const t=ln?ln+' '+w:w;if(g.measureText(t).width>W-190&&ln){L.push(ln);ln=w}else ln=t});L.push(ln);if(L.length<=4)break}
  const lh=sz*1.06,y0=520-(L.length-1)*lh/2;L.forEach((t,i)=>T(t,W/2,y0+i*lh,`700 ${sz}px ${se}`,'#fff6df'));
  g.fillStyle='rgba(0,0,0,.32)';g.fillRect(90,800,W-180,270);T(bSc(o.s),W/2,985,`700 170px ${co}`,'#e9c66c');
  [[o.a,o.av,265],[o.b,o.bv,W-265]].forEach(([n,a,x])=>{let z=62;const s=String(n).length>16?String(n).slice(0,15)+'…':String(n);do{g.font=`700 ${z}px ${co}`;z-=3}while(g.measureText(s).width>300&&z>30);T(s,x,925,g.font,'#fff');T(bAv(o.g,a),x,985,`500 34px ${sa}`,'#cfdccf')});
  g.fillStyle='#d8b45a';g.fillRect(140,1150,W-280,104);T('Join free · '+location.host,W/2,1217,`700 40px ${sa}`,'#1a1206');return cv}
Object.assign(H,{
  fbplay(k){const e=S.fp.e,sl=fbSlot(e,k);if(!sl)return;const nm=fbName(frName(e)),lv=fbInfo(e,k).lv;S.fp=null;S.setup={...S.setup,mode:'single',series:false,cstart:null,hc:false,game:k==='c'?'cricket':'501',players:[ME,nm],pemail:[ME_EMAIL,''],pbot:[null,lv],fbn:{[nm]:sl}};S.pstep=1;count('feature:friend-bot-open');H.view('setup')},
  pfbot(e){const s=S.setup,k=kOf(s.series?'x01':GAMES[s.game].kind),sl=fbSlot(e,k);if(!sl)return;const [key]=nextSpot();if(!key)return;const g=slotGet(s,key),nm=fbName(frName(e));g.arr[g.i]=nm;g.bots[g.i]=fbInfo(e,k).lv;g.em[g.i]='';(s.fbn??={})[nm]=sl;S.err='';render()},
  bcopen(){S.bc={i:0};render()},bcx(){S.bc=null;render()},bcline(v){S.bc.i=+v;render()},
  async bcsend(){const m=S.match,r=m&&m.fbr,d=S.bc;if(!r||!d||d.busy)return;d.busy=1;d.err='';render();try{for(let i=0;i<40&&SB.busy;i++)await new Promise(z=>setTimeout(z,150));if((P.outbox||[]).length){SB.busy=true;try{await flushOutbox()}finally{SB.busy=false}} // the result has to arrive before its card
      await rpc('bot_card',{p_device:devId(),p_id:r.id,p_line:d.i});r.sent=1;count('feature:bot-card');social('bot_card',{id:r.id});if(S.bc===d)S.bc=null;cel('✓','Card sent')}catch(x){d.err=isOff(x)?"You're offline. Try again when you're back.":x.message}d.busy=0;render()},
  async bcpic(){const r=S.match&&S.match.fbr,d=S.bc;if(!r||!d)return;count('feature:bot-card-picture');const cv=drawBotCard({q:(r.w?BLL:BLW)[d.i],w:r.w,a:ME,b:fbName(r.n),s:r.s,g:r.g,av:r.a,bv:r.b});
    try{const blob=await new Promise(z=>cv.toBlob(z,'image/png')),f=new File([blob],'tonplus-bot-card.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e&&e.name==='AbortError')return}
    try{S.cardUrl=cv.toDataURL('image/png');S.bc=null;render()}catch(e){}},
  bcreply(v){const [id,i]=v.split(':'),L=P.bots.cards||[];P.bots.cards=L.filter(c=>c.id!==id);saveP();count('feature:bot-card-reply');cel('✓','Sent');render();rpc('bot_reply',{p_device:devId(),p_id:id,p_line:+i}).then(()=>social('bot_reply',{id})).catch(x=>{P.bots.cards=L;saveP();flashT(isOff(x)?"You're offline":x.message)})},
  bcdone(id){P.bots.cards=(P.bots.cards||[]).filter(c=>c.id!==id);outbox('bot_card_done',{p_device:devId(),p_id:id});render()}
});
