// ---------- Player card: membership-card look, finish changes with rank; shareable as a story image ----------
const TIER={
  Guest:   {c:'guest',   g:['#4a5157','#262b2f','#1b1f22'],ink:'#eef1f3',sub:'#b9c2c8',acc:'#d9dee2',line:'rgba(217,222,226,.35)',coin:'#c3cad0',ring:'#8a949c',cink:'#1b1f22',bar:'#d9dee2'},
  Member:  {c:'member',  g:['#1c6447','#0f3d2e','#0a2a1f'],ink:'#f2ebd9',sub:'#b7c9bd',acc:'#e6c983',line:'rgba(201,161,74,.45)',coin:'#c9a14a',ring:'#8f6d24',cink:'#1d1606',bar:'#e6c983'},
  Regular: {c:'regular', g:['#7a4e2c','#4a2d18','#2a190d'],ink:'#f6e9dc',sub:'#d8bfa8',acc:'#e9b07a',line:'rgba(233,176,122,.45)',coin:'#d39a62',ring:'#8c5a2c',cink:'#24140a',bar:'#e9b07a'},
  Captain: {c:'captain', g:['#9a7726','#5c4512','#33260a'],ink:'#fff6df',sub:'#e6d6a8',acc:'#f6dc92',line:'rgba(246,220,146,.55)',coin:'#f0d48a',ring:'#a8862f',cink:'#2b2006',bar:'#f0d48a'},
  Chairman:{c:'chairman',g:['#262626','#111111','#000000'],ink:'#f7efdb',sub:'#bfb49a',acc:'#e6c983',line:'rgba(230,201,131,.7)',coin:'#e6c983',ring:'#9c7a2e',cink:'#141005',bar:'#e6c983'},
  Legend:  {c:'legend',  g:['#7c1c2b','#430d17','#23060b'],ink:'#fff3dd',sub:'#e3bfb4',acc:'#f3d88f',line:'rgba(240,212,138,.7)',coin:'#f0d48a',ring:'#a8862f',cink:'#2b2006',bar:'#f3d88f'}};
function cardData(e,hum){const p=prof(e),a=P.accounts[e]||{},ml=(hum?humLog(e):p.mlog||[]).filter(x=>x.t>=Date.now()-30*864e5);
  const sum=(k,f)=>ml.filter(f).reduce((q,x)=>q+(x[k]||0),0),xd=sum('darts',x=>x.k==='x01'),cd=sum('cd',x=>x.k==='cricket'),da=sum('dAt',x=>x.k==='x01');
  const r01=p.r01??1000,rcr=p.rcr??1000,me=e===ME_EMAIL&&P.me,ci=rkIxOf(e),tn=CLUB[ci];
  const since=(me&&P.me.joined)||a.joined;
  return {name:a.name||(me&&P.me.name)||'Member',no:a.no?String(a.no).padStart(4,'0'):null,since:since?new Date(since).toLocaleDateString('en-US',{month:'short',year:'numeric'}):null,cc:((me&&P.me.country)||a.country||'').toUpperCase(),
    r01,rcr,rk01:p.r01==null?'–':r01.toLocaleString(),rkCr:p.rcr==null?'–':rcr.toLocaleString(),sub01:p.r01==null?`${(p.r01pl&&p.r01pl.g)||0} of 5 games`:'',subCr:p.rcr==null?`${(p.rcrpl&&p.rcrpl.g)||0} of 5 games`:'',ci,tm:me?trIx():0,fresh:!(p.games>0),tn,t:TIER[tn],
    avg:xd?(sum('pts',x=>x.k==='x01')/xd*3).toFixed(2):'–',mpr:cd?(sum('marks',x=>x.k==='cricket')/cd*3).toFixed(2):'–',co:da?Math.round(100*sum('dHit',x=>x.k==='x01')/da)+'%':'–',
    leg:p.bestLeg||'–',hi:p.hiOut||'–',t180:p.t180||0,badges:me?myMeds().map(x=>medCoin(x,acSt(acBy(x[0])).v)):[],founder:a.no&&a.no<=100}}
// one score, big. The 01 and Cricket ratings live in Stats
function rankLine(d,fd){if(fd)return `<div class="pcrk"><span>Club rank</span><b>${d.tn||'–'}</b><i>01 ${d.rk01} · Cricket ${d.rkCr}</i></div>`;
  if(!settled())return `<p class="pcrk pcwait">${P.me&&!P.me.guest?`${GATE-(prof(ME_EMAIL).games||0)} more match${GATE-(prof(ME_EMAIL).games||0)===1?'':'es'} to unlock medals and your club rank`:''}</p>`;
  const s=skillOf(ME_EMAIL),k=clubIx();return `<button class="pcrk" data-a="rankhelp" data-v="r" aria-label="Club rank: ${CLUB[k]}. How it works"><span>Club rank</span><b>${CLUB[k]}</b><i>${s.a?`Playing like a ${Math.round(s.a)} average · `:''}${rkNote(s,k)}</i></button>`}
function playerCard(e,fd){const d=fd||cardData(e);
  return `<section class="pcard pc-${d.t.c}${d.tm?' tm'+d.tm:''}" aria-label="${esc(d.name)}'s player card">
  <div class="pct"><span class="pcb">Ton+ Society</span>${d.no?`<span class="pcno">No. ${d.no}</span>`:''}</div>
  <p class="pcn">${esc(d.name)}</p><p class="pcm">${d.cc?`<span class="pcc">${esc(d.cc)}</span>`:''}${d.since?`Member since ${d.since}`:''}</p>
  ${rankLine(d,fd)}
  ${d.fresh?`<p class="pcempty">${d.empty||'Your averages, best leg and checkouts fill in after your first match.'}</p>`:`<div class="pcs">${[[d.avg,'01 average'],[d.mpr,'Cricket MPR'],[d.co,'Checkout %'],[d.leg,'Best leg (darts)'],[d.hi,'Best checkout'],[d.t180,'180s']].map(([v,l])=>`<div><b${v==='–'?' class="na"':''}>${v}</b><span>${l}</span></div>`).join('')}</div>
  <p class="pcf">${d.foot||'Last 30 days · best checkout and 180s are lifetime'}</p>`}
  ${!fd&&!settled()&&!d.founder?'':`<div class="pcbot"><div class="pcbs">${!fd&&!settled()?'':d.badges.length?d.badges.map(b=>`<button class="pcbd" data-a="bdinfo" data-v="${b.k}" data-c="${esc(b.det)}" aria-label="${esc(b.name)}, ${b.cap} medal: what is it?"><i class="${b.mt}${b.lab.length>4?' sm':''}">${esc(b.lab)}</i><span class="rib">${esc(b.cap)}</span></button>`).join(''):`<p class="pcnone">${fd?'No medals yet.':'Your medals show up here as you earn them.'}</p>`}</div>${d.founder?'<button class="pcseal" data-a="bdinfo" data-v="founder" aria-label="Founding Member: what is it?"><span>Founding</span><span>Member</span></button>':''}</div>`}
  </section>`}
// ---- story image (1080×1920) drawn on canvas so it can be shared as a picture
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function drawStory(e){const d=cardData(e),t=d.t,W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  g.fillStyle='#0b100c';g.fillRect(0,0,W,H);g.translate(0,110);
  const F=(w,s,f)=>`${w} ${s}px ${f==='s'?"'Cormorant Garamond',Georgia,serif":f==='c'?"'Barlow Condensed',system-ui,sans-serif":"'Barlow',system-ui,sans-serif"}`;
  const T=(s,x,y,font,c,al)=>{g.font=font;g.fillStyle=c;g.textAlign=al||'left';g.fillText(s,x,y)};
  // brand line with crest
  g.font=F(700,64,'s');const bw=g.measureText('Ton+ Society').width,bx=W/2-(bw+104)/2;
  g.save();g.translate(bx,168);g.scale(.4,.4);const sh=new Path2D('M100 8 L184 30 L184 110 C184 160 148 192 100 214 C52 192 16 160 16 110 L16 30 Z');g.fillStyle='#0f3d2e';g.strokeStyle='#c9a14a';g.lineWidth=6;g.fill(sh);g.stroke(sh);g.fillStyle='#c9a14a';g.font=F(700,104,'s');g.textAlign='center';g.fillText('T',92,150);g.font=F(700,60,'s');g.fillText('+',138,118);g.restore();
  T('Ton+',bx+104,238,F(700,64,'s'),'#f2ebd9');g.font=F(700,64,'s');T('Society',bx+104+g.measureText('Ton+ ').width,238,F(700,64,'s'),'#e6c983');
  // the card
  const x=180,y=340,w=720,h=1008;g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=100;g.shadowOffsetY=40;rr(g,x,y,w,h,44);
  const gr=g.createLinearGradient(x,y,x+w*.75,y+h);gr.addColorStop(0,t.g[0]);gr.addColorStop(.55,t.g[1]);gr.addColorStop(1,t.g[2]);g.fillStyle=gr;g.fill();g.restore();
  rr(g,x,y,w,h,44);g.strokeStyle=t.line;g.lineWidth=3;g.stroke();
  trDraw(g,d.tm,x,y,w,h,t.line);
  const L=x+44,R=x+w-44;
  T('Ton+ Society',L,y+84,F(700,40,'s'),t.acc);if(d.no){g.font=F(600,30,'c');T(`No. ${d.no}`,R,y+80,F(600,30,'c'),t.sub,'right')}
  T(d.name,L,y+186,F(700,72,'s'),t.ink);
  T([d.cc,d.since?`Member since ${d.since}`:''].filter(Boolean).join('  ·  '),L,y+234,F(400,26),t.sub);
  [[d.tn,'','CLUB RANK'],[d.rk01,d.sub01,'01 RATING'],[d.rkCr,d.subCr,'CRICKET']].forEach(([rk,r,l],i)=>{const bx2=L+i*216;rr(g,bx2,y+270,200,126,24);g.strokeStyle=t.line;g.lineWidth=2;g.stroke();T(l,bx2+18,y+308,F(500,20),t.sub);T(rk,bx2+18,y+354,F(700,42,i?'c':'s'),t.acc);if(r)T(String(r),bx2+18,y+382,F(400,22),t.sub)});
  [[d.avg,'01 average'],[d.mpr,'Cricket MPR'],[d.co,'Checkout %'],[d.leg,'Best leg (darts)'],[d.hi,'Best checkout'],[d.t180,'180s']].forEach(([v,l],i)=>{const cx=L+(i%3)*216,cy=y+470+Math.floor(i/3)*112;T(String(v),cx,cy,F(700,56,'c'),t.ink);T(l,cx,cy+32,F(400,22),t.sub)});
  T('Last 30 days · best checkout and 180s are lifetime',L,y+716,F(400,20),t.sub);
  d.badges.forEach((b,i)=>{const cx=L+60+i*164,cy=y+h-150;const top=b.mt==='mt4';g.beginPath();g.arc(cx,cy,54,0,7);g.fillStyle=top?t.acc:'rgba(0,0,0,.2)';g.fill();g.lineWidth=3;g.strokeStyle=t.acc;g.stroke();T(b.lab,cx,cy+14,F(700,b.lab.length>4?28:b.lab.length>3?34:40,'c'),top?'#14100a':t.acc,'center');T(b.cap,cx,cy+96,F(400,21),t.sub,'center')});
  if(d.founder){const cx=R-62,cy=y+h-150;g.setLineDash([6,6]);g.beginPath();g.arc(cx,cy,60,0,7);g.strokeStyle=t.acc;g.lineWidth=3;g.stroke();g.setLineDash([]);T('FOUNDING',cx,cy-4,F(600,17),t.acc,'center');T('MEMBER',cx,cy+22,F(600,17),t.acc,'center')}
  // rank progress
  const py=1460;T(d.tn,180,py,F(700,56,'s'),t.acc);
  const sk=skillOf(e),pg=rkProg(sk,d.ci).p;{T(sk.a?`Playing like a ${Math.round(sk.a)} average`:rkNote(sk,d.ci),900,py,F(400,32),'#c9bfa6','right');rr(g,180,py+40,720,20,10);g.fillStyle='#2a2416';g.fill();rr(g,180,py+40,720*Math.max(.03,pg),20,10);g.fillStyle=t.bar;g.fill()}
  return cv}
async function shareMyCard(){count('feature:share-player-card');const cv=drawStory(ME_EMAIL);const name='tonplus-player-card.png';
  try{const blob=await new Promise(r=>cv.toBlob(r,'image/png'));const f=new File([blob],name,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'My Ton+ Society card'});return}}catch(e){if(e&&e.name==='AbortError')return}
  S.pcUrl=cv.toDataURL('image/png');render()}
function pcExtras(){return `<div class="pcact"><button class="btn" data-a="sharepc">Share my card</button><button class="btn alt" data-a="bdopen">Customize</button></div>`}
function pcOverlays(){return (S.rkh?rankSheet():'')+(S.bdsheet?medSheet():'')+(S.pcUrl?`<div class="scrim" data-a="pcx"></div><div class="sheet" role="dialog" aria-modal="true"><div class="shead"><h2>Your player card</h2><button class="k q done" data-a="pcx">Done</button></div><img src="${S.pcUrl}" alt="Your player card" class="pcimg"><p class="note">Press and hold the picture to save or share it.</p></div>`:'')}
Object.assign(H,{
  sharepc(){shareMyCard()},
  bdopen(){S.bdsheet=1;render()},bdclose(){S.bdsheet=0;render()},
  bdpick(k){const cur=myMeds().map(x=>x[0]);const i=cur.indexOf(k);if(i>=0)cur.splice(i,1);else{if(cur.length>=3)cur.shift();cur.push(k)}P.show=cur;P.badges=null;SB.dirty=true;saveP();render()},
  vtest(){sayNow('You require eighty-one')},
  rankhelp(v){S.rkh=v;render()},rkhx(){S.rkh=null;render()},
  advstats(){S.adv=!S.adv;render()},
  pcx(){S.pcUrl=null;render()},
  rankshare(){H.rankok();shareMyCard()}
});

function setVoice(n){P.voice=n;saveP();sayNow('You require thirty-two')}

// tap a number on your card: how club rank or a rating works
function rankSheet(){const k=S.rkh;if(k==='r')return clubSheet();const p=prof(ME_EMAIL),r=k==='c'?p.rcr:p.r01,pl=k==='c'?p.rcrpl:p.r01pl,nm=k==='c'?'Cricket':'01',R=[1000,1250,1500,1750,2000],av=k==='c'?['1.1','1.7','2.4','3.1','3.7']:['27','43','60','77','93'];
  return `<div class="scrim" data-a="rkhx"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="rk-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="rk-t">How your ${nm} rating works</h2><button class="k q done" data-a="rkhx">Close</button></div>
  <p class="cnote">${r==null?`You're in placement: ${(pl&&pl.g)||0} of 5 rated ${nm} games played. After game 5 you get your rating.`:`You're at ${r.toLocaleString()}.`}</p>
  <ol class="ladder">${R.map((x,i)=>`<li><b>${x.toLocaleString()}</b><span>About a ${av[i]} ${k==='c'?'MPR':'average'}</span></li>`).reverse().join('')}</ol>
  <ul class="howto"><li>Win a rated match to go up, lose to go down.</li><li>Beating someone stronger earns more; losing to someone weaker costs more.</li><li>Bot games count a quarter as much. Casual games don't count.</li></ul></div>`}

// Share a line of text: the phone's share menu if it has one, otherwise copy it and say so
function copyText(t){const old=()=>{const x=document.createElement('textarea');x.value=t;x.setAttribute('readonly','');x.style.position='fixed';x.style.opacity='0';document.body.appendChild(x);x.select();try{x.setSelectionRange(0,t.length)}catch(e){}let ok=false;try{ok=document.execCommand('copy')}catch(e){}x.remove();return ok};
  const say=ok=>{CEL=ok?{big:'✓',sub:'Copied. Paste it anywhere.'}:{big:'!',sub:"Couldn't copy on this device"};render()};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>say(true),()=>say(old()));else say(old())}
function shareText(o,t){if(navigator.share)try{const r=navigator.share(o);if(r&&r.catch)r.catch(()=>{});return}catch(e){}copyText(t)}
