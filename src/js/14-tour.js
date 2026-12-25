// ---------- guided tour: spotlights the real screens, one feature at a time ----------
// Offered at the end of sign-up; replayable from Settings. S.tour = step index while running.
const TOUR=[
 {v:'home',q:'.hplay',t:'Start here',b:"One tap and you're playing. Next time it remembers your last game."},
 {v:'setup',q:'.tabs [data-t="play"]',t:'Play',b:'Every game is here: 501, Cricket, party games and battles. Add friends, guests or a bot.'},
 {v:'train',q:'.tabs [data-t="train"]',t:'Train',b:'A short session picked for you, plus every drill.'},
 {v:'profile',q:'.tabs [data-t="profile"]',t:'You',b:'Your stats, friends and settings. Now go and throw some darts.',end:"Let's play"}
];
function tourGo(i,dir){dir=dir||1;if(i<0)i=0;if(i>=TOUR.length)return tourEnd();S.tour=i;const s=TOUR[i];if(S.view!==s.v){S.view=s.v;S.pstep=2;S.sheet=false}render();try{scrollTo(0,0)}catch(e){}
  if(s.q&&!document.querySelector(s.q))return tourGo(i+dir,dir);
  // re-check once the page has settled (slow phones, late layout): scrolls the target into view if it isn't
  setTimeout(()=>{if(S.tour===i){tourDraw.done=null;tourDraw()}},160)}
function tourEnd(){S.tour=null;count('feature:tour-done');const o=document.getElementById('tour');if(o)o.remove();S.view='home';render()}
function tourDraw(){
  let o=document.getElementById('tour');
  // extra room at the bottom while touring, so any target can scroll clear of the tab bar
  document.body.classList.toggle('touring',S.tour!=null&&!!TOUR[S.tour]);
  if(S.tour==null||!TOUR[S.tour]){if(o)o.remove();return}
  const s=TOUR[S.tour],last=S.tour===TOUR.length-1;
  if(!o){o=document.createElement('div');o.id='tour';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o)}
  const el=s.q&&document.querySelector(s.q);let hole='',r=null;
  if(el){r=el.getBoundingClientRect();if(!el.closest('.tabs')&&tourDraw.done!==S.tour&&(r.bottom>innerHeight-110||r.top<70)){tourDraw.done=S.tour;tourDraw.moved=1;scrollBy(0,r.top-Math.max(80,(innerHeight-r.height)/3));requestAnimationFrame(()=>{tourDraw.moved=0;tourDraw()})}r=el.getBoundingClientRect()
    // a target taller than the room left for the tip card: spotlight its top part only, tip card underneath
    const p=6,room=Math.max(r.top-70,innerHeight-r.bottom-70),tall=room<240,hb=tall?Math.max(r.top+60,Math.min(r.bottom,innerHeight-250)):r.bottom;if(tall)r={left:r.left,top:r.top,width:r.width,height:hb-r.top,bottom:hb,tall:1};
    hole=`<div class="thole" style="left:${r.left-p}px;top:${r.top-p}px;width:${r.width+p*2}px;height:${r.height+p*2}px"></div>`}
  // tip card goes on the side of the spotlight with more room
  const below=!r||r.tall||r.top+r.height/2<innerHeight/2,pos=!r?'top:50%;transform:translateY(-50%)':below?`top:${Math.min(r.bottom+18,innerHeight-230)}px`:`bottom:${Math.min(innerHeight-r.top+18,innerHeight-230)}px`;
  o.className=r?'':'dim';o.setAttribute('aria-label',s.t);
  o.innerHTML=`${hole}<div class="tcard" style="${pos}"><p class="tstep">${S.tour+1} of ${TOUR.length}</p><h2>${s.t}</h2><p>${s.b}</p><div class="tbtns">${S.tour&&!last?'<button class="btn alt" data-a="tourback">Back</button>':''}${last?'':'<button class="tskip" data-a="tourskip">Skip tour</button>'}<button class="btn" data-a="tournext">${s.end||'Next'}</button></div></div>`;
}
Object.assign(H,{
  tourgo(){S.ob=null;tourGo(0)},
  tournext(){if(S.tour===TOUR.length-1)tourEnd();else tourGo(S.tour+1)},
  tourback(){tourGo(S.tour-1,-1)},
  tourskip(){count('feature:tour-skip');tourEnd()}
});
addEventListener('resize',()=>{if(S.tour!=null)tourDraw()});addEventListener('scroll',()=>{if(S.tour!=null&&!tourDraw.moved)tourDraw()},{passive:true});
