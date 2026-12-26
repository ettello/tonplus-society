/* ---------- like an app on your phone ---------- Back, a light buzz, installing, and the scoreboard when the phone lies on its side */

/* Back. The phone's Back button or swipe does what the round ← on the page does. Going one step deeper adds one entry to the
   browser's history, during the tap itself, so coming back never has to add any (Chrome skips the ones added without a tap).
   On Home with nothing open, Back leaves the app as usual. */
let BKQ=null,BKB=0,BKT=0; // entries we are taking off ourselves, and how many should be left · a step back is running · when Back was pressed in a drill
const bkDrill=()=>S.view==='dr'&&!!S.dr&&!drDone(S.dr)||S.view==='cc'&&!!S.cc&&!S.cc.over;
function bkDepth(){
  const q=s=>document.querySelector(s),v=S.view,m=S.match,b=q('#app .pgb'),A=b?b.dataset.a:'',gd=m&&!m.over&&m.pending&&!gStarted(m)&&!m.drill?3:1,bt=liveM()?1:2; // Battles sits under Play; with a match going, Play is that match, so Back goes Home
  const o=(q('body>.bpop')?1:0)+(q('.rankup')?1:0)+(S.tour!=null?1:0)+document.querySelectorAll('#app .scrim').length;
  if(b)return o+(v==='welcome'?obDepth():A==='back'?(S.glossFrom==='settings'?(S.sp?4:3):S.glossFrom==='game'?gd+1:2):v==='battles'?bt:/^(sp|dstat|fbback)$/.test(A)||A==='view'&&b.dataset.v!=='profile'?3:2);
  if(v==='game')return o+gd;
  return o+(v==='home'?0:v==='welcome'?0:v==='cc'?(S.ccFrom==='battles'?bt+1:2):v==='dr'?2:1)}
// one step back, the way a tap would do it. false when there is nowhere to go, or a question on the screen needs an answer first
function bkStep(){
  const q=s=>document.querySelector(s),v=S.view,m=S.match,sc=[...document.querySelectorAll('#app .scrim')].pop(),go=b=>{H[b.dataset.a](b.dataset.v,b);return true};
  if(q('body>.bpop')){H.bdinfox();return true}if(q('.rankup')){H.rankok();return true}if(S.tour!=null){tourEnd();return true}
  if(sc)return sc.dataset.a?go(sc):v==='game'?(H.leave(),true):false; // a question in the middle of a match waits there until you come back
  if(v==='game'&&m&&!m.over){if(m.pending&&!gStarted(m)&&!m.drill)H.chgp();else H.leave();return true}
  if(bkDrill()){if(Date.now()-BKT>3500){BKT=Date.now();CEL={big:'←',sub:'Back again to end it'};render();return false}BKT=0;(v==='dr'?H.drend:H.ccend)();return true}
  const b=q('#app .pgb');if(b&&!(v==='battles'&&liveM()))return go(b);
  if(v==='home'||v==='welcome')return false;
  if(v==='dr'||v==='cc')(v==='dr'?H.drx:H.ccx)();else H.tab('home');return true}
function bkSync(){if(BKB||BKQ&&Date.now()-BKQ.at<3000||!S)return;try{const n=(history.state&&history.state.d)||0,d=Math.min(6,bkDepth());
  if(d>n)for(let i=n+1;i<=d;i++)history.pushState({d:i},'');else if(d<n){BKQ={d,at:Date.now()};history.go(d-n)}}catch(e){}}
addEventListener('popstate',e=>{const t=(e.state&&e.state.d)||0;{const q=BKQ;BKQ=null;if(q&&q.d===t){bkSync();return}}if(!S)return;BKB=1;
  try{for(let i=0;i<7;i++){const n=bkDepth();if(n<=t||!bkStep()||bkDepth()>=n)break}}catch(x){window.onerror&&window.onerror('back: '+x.message,'',0,0)}BKB=0;bkSync()});
try{history.scrollRestoration='manual'}catch(e){}
let BKW=0;function bkSoon(){if(!BKW){BKW=1;setTimeout(()=>{BKW=0;bkSync()},0)}}
['click','keyup'].forEach(t=>addEventListener(t,bkSoon)); // render() asks too, for pages that open a moment after the tap

/* A light buzz under your finger on the scoring keys, so you can keep your eyes on the board. Phones that can't do it just don't */
const canBuzz=()=>typeof navigator.vibrate==='function'&&!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
function buzz(x){if(P.buzz===false||!canBuzz())return;try{navigator.vibrate(x)}catch(e){}}

/* Android can install Ton+ with one tap. It tells us when that is possible */
let INST=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();INST=e;if(S&&S.view==='home'&&!document.querySelector('#app .scrim'))render()});
addEventListener('appinstalled',()=>{INST=null;P.a2hsDone=1;saveP();count('feature:install');if(S)render()});

/* Phone on its side during a match: a scoreboard you can read from the oche. Upright again to score */
const SIDE=window.matchMedia?matchMedia('(orientation:landscape) and (max-height:500px)'):{matches:false};
const SDM=['','<path d="M8 25L24 7"/>','<path d="M8 25L24 7M8 7l16 18"/>','<circle cx="16" cy="16" r="13"/><path d="M10.5 21.5l11-11M10.5 10.5l11 11"/>'].map(x=>x&&`<svg viewBox="0 0 32 32">${x}</svg>`);
function sideDraw(){
  const m=S&&S.match,ok=SIDE.matches&&S.view==='game'&&!!m&&!m.over&&!m.pending&&!S.choose&&!m.drill&&/^(x01|cricket|killer)$/.test(m.kind);let el=document.getElementById('side');
  if(!ok){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='side';el.setAttribute('aria-hidden','true');document.body.appendChild(el)}
  const n=m.players.length,all=[...m.players.keys()],nmx=i=>`<h2>${esc(m.players[i])}</h2>${team(m,i)?mem(m,i):''}`,cl=i=>`sc${on(m,i)?' on':''}`;let b;
  if(m.kind==='cricket'){const mk=i=>ti=>`<span class="c${i}${m.mk[i][ti]>=3?' shut':''}">${SDM[Math.min(3,m.mk[i][ti])]}</span>`,num=v=>`<i>${v===25?'B':v}</i>`,s=i=>`<section class="${cl(i)}">${nmx(i)}${crPts(m,i)}</section>`;
    b=n===2?s(0)+`<div class="sg">${CR.map((v,ti)=>mk(0)(ti)+num(v)+mk(1)(ti)).join('')}</div>`+s(1):`<div class="sg many" style="grid-template-columns:70px repeat(${n},minmax(0,1fr))"><i></i>${all.map(s).join('')}${CR.map((v,ti)=>num(v)+all.map(i=>mk(i)(ti)).join('')).join('')}</div>`}
  else if(m.kind==='killer')b=all.map(i=>`<section class="${cl(i)}${m.lives[i]<=0?' gone':''}">${nmx(i)}<b>${Math.max(0,m.lives[i])}</b><p>D${m.num[i]}${m.kil[i]?' · Killer':''}</p></section>`).join('');
  else b=all.map(i=>{const q=i===m.turn&&botTurn(m)&&m.td.length?m.bt:null,bust=q&&m.rem[i]-q.t<2&&!(q.end&&q.end.o),r=m.rem[i]-(q&&!bust?q.t:0),co=S.coHint!==false&&!q&&on(m,i)&&r<=170&&r>1&&m.opened[i]?(simpleRoutes()?simpleOut(r):checkout(r)):null;return `<section class="${cl(i)}">${nmx(i)}<b>${r}</b><p${co||q?' class="co"':''}>${bust?'Bust':q?m.td.map(d=>dLab(d.l)).join(' · '):co?routeLabel(r,co):avg(m.st[i])+' avg'}</p></section>`}).join('');
  el.className=`s-${m.kind} n${n}`;el.innerHTML=`<div class="sb">${b}</div><footer><span>${mTitle(m)}${m.koth?' · '+m.koth.pp.map((x,i)=>esc(x.n)+' '+m.koth.pts[i]).join(' · '):m.need>1?` · Legs ${m.won.join('–')}`:''}</span><span>Turn upright to score</span></footer>`;
  // one size for all the big numbers: the widest one decides
  const bs=[...el.querySelectorAll('.sc>b')],k=Math.min(1,...bs.map(x=>x.offsetWidth?(x.parentNode.clientWidth-10)/x.offsetWidth:1));if(k<1){const z=Math.floor(parseFloat(getComputedStyle(bs[0]).fontSize)*k);bs.forEach(x=>{x.style.fontSize=z+'px'})}}
if(SIDE.addEventListener)SIDE.addEventListener('change',sideDraw);else if(SIDE.addListener)SIDE.addListener(sideDraw);

// pictures to share are drawn with the club's fonts, so have every one of them ready before anybody asks for one
setTimeout(()=>{try{['600 20px "Barlow Condensed"','700 20px "Barlow Condensed"','600 20px "Cormorant Garamond"','700 20px "Cormorant Garamond"','400 20px Barlow','500 20px Barlow','600 20px Barlow'].forEach(f=>document.fonts.load(f))}catch(e){}},1200);
