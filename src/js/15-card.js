// ---------- Player card: membership-card look, finish changes with rank; shareable as a story image ----------
const TIER={
  Guest:   {c:'guest',   g:['#4a5157','#262b2f','#1b1f22'],ink:'#eef1f3',sub:'#b9c2c8',acc:'#d9dee2',line:'rgba(217,222,226,.35)',coin:'#c3cad0',ring:'#8a949c',cink:'#1b1f22',bar:'#d9dee2'},
  Member:  {c:'member',  g:['#1c6447','#0f3d2e','#0a2a1f'],ink:'#f2ebd9',sub:'#b7c9bd',acc:'#e6c983',line:'rgba(201,161,74,.45)',coin:'#c9a14a',ring:'#8f6d24',cink:'#1d1606',bar:'#e6c983'},
  Regular: {c:'regular', g:['#7a4e2c','#4a2d18','#2a190d'],ink:'#f6e9dc',sub:'#d8bfa8',acc:'#e9b07a',line:'rgba(233,176,122,.45)',coin:'#d39a62',ring:'#8c5a2c',cink:'#24140a',bar:'#e9b07a'},
  Captain: {c:'captain', g:['#9a7726','#5c4512','#33260a'],ink:'#fff6df',sub:'#e6d6a8',acc:'#f6dc92',line:'rgba(246,220,146,.55)',coin:'#f0d48a',ring:'#a8862f',cink:'#2b2006',bar:'#f0d48a'},
  Chairman:{c:'chairman',g:['#262626','#111111','#000000'],ink:'#f7efdb',sub:'#bfb49a',acc:'#e6c983',line:'rgba(230,201,131,.7)',coin:'#e6c983',ring:'#9c7a2e',cink:'#141005',bar:'#e6c983'}};
const BADGES={
  t180:{lab:'180',name:'180s',n:p=>p.t180||0,cap:p=>`× ${p.t180||0}`},
  ton:{lab:'T+',name:'Ton+ checkouts',n:p=>p.xTon||0,cap:p=>`× ${p.xTon||0}${p.hiOut>=100?' · hi '+p.hiOut:''}`},
  ht:{lab:'3B',name:'3B (three bulls)',n:p=>p.cHt||0,cap:p=>`3B ×${p.cHt||0}`},
  m9:{lab:'9M',name:'9-mark rounds',n:p=>p.c9||0,cap:p=>`9 marks ×${p.c9||0}`},
  champ:{lab:'W1',name:'Weekly board wins',n:p=>p.champs??(P.champs||0),cap:p=>`Weekly champ ×${p.champs??(P.champs||0)}`}};
function myBadges(e){const p=prof(e),earned=Object.keys(BADGES).filter(k=>BADGES[k].n(p)>0),pick=(e===ME_EMAIL&&P.badges||[]).filter(k=>earned.includes(k));return (pick.length?pick:earned).slice(0,3)}
function cardData(e,hum){const p=prof(e),a=P.accounts[e]||{},ml=(hum?humLog(e):p.mlog||[]).filter(x=>x.t>=Date.now()-30*864e5);
  const sum=(k,f)=>ml.filter(f).reduce((q,x)=>q+(x[k]||0),0),xd=sum('darts',x=>x.k==='x01'),cd=sum('cd',x=>x.k==='cricket'),da=sum('dAt',x=>x.k==='x01');
  const r01=p.r01??1000,rcr=p.rcr??1000,top=Math.max(r01,rcr),tn=rankOf(top),nx=nextRank(top),me=e===ME_EMAIL&&P.me;
  const since=(me&&P.me.joined)||a.joined;
  return {name:a.name||(me&&P.me.name)||'Member',no:a.no?String(a.no).padStart(4,'0'):null,since:since?new Date(since).toLocaleDateString('en-US',{month:'short',year:'numeric'}):null,cc:((me&&P.me.country)||a.country||'').toUpperCase(),
    r01,rcr,rk01:p.r01==null?'Placement':rankOf(r01),rkCr:p.rcr==null?'Placement':rankOf(rcr),sub01:p.r01==null?`${(p.r01pl&&p.r01pl.g)||0} of 5 games`:r01.toLocaleString(),subCr:p.rcr==null?`${(p.rcrpl&&p.rcrpl.g)||0} of 5 games`:rcr.toLocaleString(),fresh:!(p.games>0),tn,t:TIER[tn],top,nx,
    avg:xd?(sum('pts',x=>x.k==='x01')/xd*3).toFixed(2):'–',mpr:cd?(sum('marks',x=>x.k==='cricket')/cd*3).toFixed(2):'–',co:da?Math.round(100*sum('dHit',x=>x.k==='x01')/da)+'%':'–',
    leg:p.bestLeg||'–',hi:p.hiOut||'–',t180:p.t180||0,badges:myBadges(e).map(k=>({k,lab:BADGES[k].lab,cap:BADGES[k].cap(p)})),founder:a.no&&a.no<=100}}
function playerCard(e,fd){const d=fd||cardData(e);
  return `<section class="pcard pc-${d.t.c}" aria-label="${esc(d.name)}'s player card">
  <div class="pct"><span class="pcb">Ton+ Society</span>${d.no?`<span class="pcno">No. ${d.no}</span>`:''}</div>
  <p class="pcn">${esc(d.name)}</p><p class="pcm">${d.cc?`<span class="pcc">${esc(d.cc)}</span>`:''}${d.since?`Member since ${d.since}`:''}</p>
  <div class="pcr">${fd?`<div><span>01 rank</span><b>${d.rk01}</b><i>${d.sub01}</i></div><div><span>Cricket rank</span><b>${d.rkCr}</b><i>${d.subCr}</i></div>`:`<button data-a="rankhelp" data-v="x" aria-label="01 rank: ${d.rk01}. How ranks work"><span>01 rank <em aria-hidden="true">ⓘ</em></span><b>${d.rk01}</b><i>${d.sub01}</i></button><button data-a="rankhelp" data-v="c" aria-label="Cricket rank: ${d.rkCr}. How ranks work"><span>Cricket rank <em aria-hidden="true">ⓘ</em></span><b>${d.rkCr}</b><i>${d.subCr}</i></button>`}</div>
  ${d.fresh?`<p class="pcempty">${d.empty||'Your averages, best leg and checkouts fill in after your first match.'}</p>`:`<div class="pcs">${[[d.avg,'01 average'],[d.mpr,'Cricket MPR'],[d.co,'Checkout %'],[d.leg,'Best leg (darts)'],[d.hi,'Best checkout'],[d.t180,'180s']].map(([v,l])=>`<div><b${v==='–'?' class="na"':''}>${v}</b><span>${l}</span></div>`).join('')}</div>
  <p class="pcf">${d.foot||'Last 30 days · best checkout and 180s are lifetime'}</p>`}
  <div class="pcbot"><div class="pcbs">${d.badges.length?d.badges.map(b=>`<button class="pcbd" data-a="bdinfo" data-v="${b.k}" data-c="${esc(b.cap)}" aria-label="${esc(BADGES[b.k].name)}: what is it?"><i>${b.lab}</i><span class="rib">${esc(b.cap)}</span></button>`).join(''):`<p class="pcnone">${fd?'No badges yet.':'Badges appear as you hit 180s, ton+ checkouts and Cricket feats.'}</p>`}</div>${d.founder?'<button class="pcseal" data-a="bdinfo" data-v="founder" aria-label="Founding Member: what is it?"><span>Founding</span><span>Member</span></button>':''}</div>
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
  const x=180,y=340,w=720,h=1008,sc=2;g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=100;g.shadowOffsetY=40;rr(g,x,y,w,h,44);
  const gr=g.createLinearGradient(x,y,x+w*.75,y+h);gr.addColorStop(0,t.g[0]);gr.addColorStop(.55,t.g[1]);gr.addColorStop(1,t.g[2]);g.fillStyle=gr;g.fill();g.restore();
  rr(g,x,y,w,h,44);g.strokeStyle=t.line;g.lineWidth=3;g.stroke();
  const L=x+44,R=x+w-44;
  T('Ton+ Society',L,y+84,F(700,40,'s'),t.acc);if(d.no){g.font=F(600,30,'c');T(`No. ${d.no}`,R,y+80,F(600,30,'c'),t.sub,'right')}
  T(d.name,L,y+186,F(700,72,'s'),t.ink);
  T([d.cc,d.since?`Member since ${d.since}`:''].filter(Boolean).join('  ·  '),L,y+234,F(400,26),t.sub);
  [[d.rk01,d.sub01,'01 RANK'],[d.rkCr,d.subCr,'CRICKET RANK']].forEach(([rk,r,l],i)=>{const bx2=L+i*(316+20);rr(g,bx2,y+270,316,126,24);g.strokeStyle=t.line;g.lineWidth=2;g.stroke();T(l,bx2+24,y+308,F(500,22),t.sub);T(rk,bx2+24,y+352,F(700,44,'s'),t.acc);T(String(r),bx2+24,y+382,F(400,24),t.sub)});
  [[d.avg,'01 average'],[d.mpr,'Cricket MPR'],[d.co,'Checkout %'],[d.leg,'Best leg (darts)'],[d.hi,'Best checkout'],[d.t180,'180s']].forEach(([v,l],i)=>{const cx=L+(i%3)*216,cy=y+470+Math.floor(i/3)*112;T(String(v),cx,cy,F(700,56,'c'),t.ink);T(l,cx,cy+32,F(400,22),t.sub)});
  T('Last 30 days · best checkout and 180s are lifetime',L,y+716,F(400,20),t.sub);
  d.badges.forEach((b,i)=>{const cx=L+60+i*164,cy=y+h-150;const cg=g.createRadialGradient(cx-18,cy-20,4,cx,cy,58);cg.addColorStop(0,'#fff6dc');cg.addColorStop(.35,t.coin);cg.addColorStop(1,t.ring);g.beginPath();g.arc(cx,cy,56,0,7);g.fillStyle=cg;g.fill();g.lineWidth=6;g.strokeStyle=t.ring;g.beginPath();g.arc(cx,cy,53,0,7);g.stroke();T(b.lab,cx,cy+14,F(700,b.lab.length>3?34:40,'c'),t.cink,'center');T(b.cap,cx,cy+96,F(400,21),t.sub,'center')});
  if(d.founder){const cx=R-62,cy=y+h-150;g.setLineDash([6,6]);g.beginPath();g.arc(cx,cy,60,0,7);g.strokeStyle=t.acc;g.lineWidth=3;g.stroke();g.setLineDash([]);T('FOUNDING',cx,cy-4,F(600,17),t.acc,'center');T('MEMBER',cx,cy+22,F(600,17),t.acc,'center')}
  // rank progress
  const py=1460;T(d.tn,180,py,F(700,56,'s'),t.acc);
  if(d.nx){T(`${d.nx[0]-d.top} to ${d.nx[1]}`,900,py,F(400,32),'#c9bfa6','right');const lo=RANKS.filter(r=>d.top>=r[0]).pop()[0],f=Math.max(.03,(d.top-lo)/(d.nx[0]-lo));
    rr(g,180,py+40,720,20,10);g.fillStyle='#2a2416';g.fill();rr(g,180,py+40,720*f,20,10);g.fillStyle=t.bar;g.fill();
    T(lo.toLocaleString(),180,py+104,F(400,26),'#a79d86');T(`Rating ${d.top.toLocaleString()}`,540,py+104,F(400,26),'#a79d86','center');T(d.nx[0].toLocaleString(),900,py+104,F(400,26),'#a79d86','right')}
  else T('Top rank in the Society',900,py,F(400,32),'#c9bfa6','right');
  return cv}
async function shareMyCard(){count('feature:share-player-card');const cv=drawStory(ME_EMAIL);const name='tonplus-player-card.png';
  try{const blob=await new Promise(r=>cv.toBlob(r,'image/png'));const f=new File([blob],name,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'My Ton+ Society card'});return}}catch(e){if(e&&e.name==='AbortError')return}
  S.pcUrl=cv.toDataURL('image/png');render()}
function pcExtras(){return `<div class="pcact"><button class="btn" data-a="sharepc">Share my card</button><button class="btn alt" data-a="bdopen">Badges</button></div>`}
function pcOverlays(){return (S.rkh?rankSheet():'')+(S.bdsheet?badgeSheet():'')+(S.pcUrl?`<div class="scrim" data-a="pcx"></div><div class="sheet" role="dialog" aria-modal="true"><div class="shead"><h2>Your player card</h2><button class="k q done" data-a="pcx">Done</button></div><img src="${S.pcUrl}" alt="Your player card" class="pcimg"><p class="note">Press and hold the picture to save or share it.</p></div>`:'')}
function badgeSheet(){const p=prof(ME_EMAIL),earned=Object.keys(BADGES).filter(k=>BADGES[k].n(p)>0),cur=myBadges(ME_EMAIL);
  return `<div class="scrim" data-a="bdclose"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="bd-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="bd-t">Badges on your card</h2><button class="k q done" data-a="bdclose">Done</button></div>
  <p class="sub">Pick up to 3. Each shows your lifetime count.</p><div class="bdl">${Object.keys(BADGES).map(k=>{const on=cur.includes(k),has=earned.includes(k);return `<button class="bdrow${on?' on':''}" data-a="bdpick" data-v="${k}" ${has?'':'disabled'} aria-pressed="${on}"><i>${BADGES[k].lab}</i><span><b>${BADGES[k].name}</b><small>${has?BADGES[k].cap(p):'Not earned yet'}</small></span></button>`}).join('')}</div></div>`}
Object.assign(H,{
  sharepc(){shareMyCard()},
  bdopen(){S.bdsheet=1;render()},bdclose(){S.bdsheet=0;render()},
  bdpick(k){const cur=myBadges(ME_EMAIL).slice();const i=cur.indexOf(k);if(i>=0)cur.splice(i,1);else{if(cur.length>=3)cur.shift();cur.push(k)}P.badges=cur;saveP();render()},
  vtest(){sayNow('You require eighty-one')},
  rankhelp(v){S.rkh=v;render()},rkhx(){S.rkh=null;render()},
  advstats(){S.adv=!S.adv;render()},
  pcx(){S.pcUrl=null;render()},
  rankshare(){H.rankok();shareMyCard()}
});

function setVoice(n){P.voice=n;saveP();sayNow('You require thirty-two')}

// rank ladder: tap a rank on your card
function rankSheet(){const k=S.rkh,p=prof(ME_EMAIL),r=k==='c'?p.rcr:p.r01,pl=k==='c'?p.rcrpl:p.r01pl,nm=k==='c'?'Cricket':'01';
  const rows=RANKS.slice().reverse().map(([min,n],i,a)=>{const max=i?a[i-1][0]-1:null,here=r!=null&&rankOf(r)===n;return `<li class="${here?'here':''}"><b>${n}</b><span>${min===0?'Below 1,000':max?`${min.toLocaleString()} – ${max.toLocaleString()}`:`${min.toLocaleString()}+`}</span>${here?`<em>You · ${r.toLocaleString()}</em>`:''}</li>`}).join('');
  const nx=r!=null?nextRank(r):null;
  return `<div class="scrim" data-a="rkhx"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="rk-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="rk-t">How ${nm} ranks work</h2><button class="k q done" data-a="rkhx">Close</button></div>
  ${r==null?`<p class="cnote">You're in placement: ${(pl&&pl.g)||0} of 5 rated ${nm} games played. After game 5 you get your first rank.</p>`:nx?`<p class="cnote">You're a ${rankOf(r)} at ${r.toLocaleString()}. ${(nx[0]-r).toLocaleString()} more points to ${nx[1]}.</p>`:`<p class="cnote">You're a Chairman, the top rank. Keep winning to stay there.</p>`}
  <ol class="ladder">${rows}</ol>
  <p class="lbl">In plain English</p><ul class="howto"><li>Everyone starts at 1,000 (Member) after 5 placement games.</li><li>Win a rated match to go up, lose to go down.</li><li>Beating someone stronger earns more; losing to someone weaker costs more.</li><li>Bot games count a quarter as much. Casual games don't count.</li><li>01 and Cricket each have their own rank.</li></ul></div>`}

// Share a line of text: the phone's share menu if it has one, otherwise copy it and say so
function copyText(t){const old=()=>{const x=document.createElement('textarea');x.value=t;x.setAttribute('readonly','');x.style.position='fixed';x.style.opacity='0';document.body.appendChild(x);x.select();try{x.setSelectionRange(0,t.length)}catch(e){}let ok=false;try{ok=document.execCommand('copy')}catch(e){}x.remove();return ok};
  const say=ok=>{CEL=ok?{big:'✓',sub:'Copied. Paste it anywhere.'}:{big:'!',sub:"Couldn't copy on this device"};render()};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>say(true),()=>say(old()));else say(old())}
function shareText(o,t){if(navigator.share)try{const r=navigator.share(o);if(r&&r.catch)r.catch(()=>{});return}catch(e){}copyText(t)}
