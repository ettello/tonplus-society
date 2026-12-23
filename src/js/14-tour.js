// ---------- guided tour: spotlights the real screens, one feature at a time ----------
// Offered at the end of sign-up; replayable from Settings. S.tour = step index while running.
const TOUR=[
 {v:'home',t:'Welcome to the clubhouse',b:"Here's a quick look around. About a minute. Tap Next, or Skip any time."},
 {v:'home',q:'.hacts .hplay',t:'Play',b:'Play again restarts your last game in one tap. Set up a different game for 501, Cricket, Chicago, Killer or King of the Hill.'},
 {v:'home',q:'.hacts .htrain',t:"Today's training",b:'A short session built from your weak spots. It starts with a quick warm-up.'},
 {v:'home',q:'.hacts .hbot',t:'Your bot',b:'A bot matched to your average. Win and it gets a little tougher; lose and it eases off.'},
 {v:'home',q:'.chal',t:'Up for a challenge?',b:'The same bot, half a level stronger. Beat it to climb faster.'},
 {v:'stats',q:'.pcard',t:'Your player card',b:'Ranks, averages and badges. Tap a rank to see how ranks work. Share it as a story image.'},
 {v:'stats',q:'.advbtn',t:'More stats',b:'Trends, head-to-head, leaderboards and every match, leg by leg.'},
 {v:'battles',q:'.tabs [data-v="battles"]',t:'Battles',b:'Duel a friend on the same drill, and climb this week\'s board. Best of 3 tries, resets Monday.'},
 {v:'train',q:'.tabs [data-v="train"]',t:'Train',b:"Today's session plus every drill: doubles, scoring, checkouts and Cricket."},
 {v:'home',q:'.hgear',t:'Settings',b:'Grouped by topic: scoring, matches and bots, caller, notifications, display and your account.'},
 {v:'home',t:"You're all set",b:'Replay this tour any time from Settings → Display & help. Go throw some darts.',end:"Let's play"}
];
function tourGo(i,dir){dir=dir||1;if(i<0)i=0;if(i>=TOUR.length)return tourEnd();S.tour=i;const s=TOUR[i];if(S.view!==s.v){S.view=s.v;S.sheet=false}render();try{scrollTo(0,0)}catch(e){}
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
  if(el){r=el.getBoundingClientRect();if(tourDraw.done!==S.tour&&(r.bottom>innerHeight-110||r.top<70)){tourDraw.done=S.tour;tourDraw.moved=1;scrollBy(0,r.top-Math.max(80,(innerHeight-r.height)/3));requestAnimationFrame(()=>{tourDraw.moved=0;tourDraw()})}r=el.getBoundingClientRect()
    // a target taller than the room left for the tip card: spotlight its top part only, tip card underneath
    const p=6,room=Math.max(r.top-70,innerHeight-r.bottom-70),tall=room<240,hb=tall?Math.max(r.top+60,Math.min(r.bottom,innerHeight-250)):r.bottom;if(tall)r={left:r.left,top:r.top,width:r.width,height:hb-r.top,bottom:hb,tall:1};
    hole=`<div class="thole" style="left:${r.left-p}px;top:${r.top-p}px;width:${r.width+p*2}px;height:${r.height+p*2}px"></div>`}
  // tip card goes on the side of the spotlight with more room
  const below=!r||r.tall||r.top+r.height/2<innerHeight/2,pos=!r?'top:50%;transform:translateY(-50%)':below?`top:${Math.min(r.bottom+18,innerHeight-230)}px`:`bottom:${Math.min(innerHeight-r.top+18,innerHeight-230)}px`;
  o.className=r?'':'dim';
  o.innerHTML=`${hole}<div class="tcard" style="${pos}"><p class="tstep">${S.tour+1} of ${TOUR.length}</p><h2>${s.t}</h2><p>${s.b}</p><div class="tbtns">${S.tour&&!last?'<button class="btn alt" data-a="tourback">Back</button>':''}${last?'':'<button class="tskip" data-a="tourskip">Skip tour</button>'}<button class="btn" data-a="tournext">${s.end||'Next'}</button></div></div>`;
}
Object.assign(H,{
  tourgo(){S.ob=null;tourGo(0)},
  tournext(){if(S.tour===TOUR.length-1)tourEnd();else tourGo(S.tour+1)},
  tourback(){tourGo(S.tour-1,-1)},
  tourskip(){count('feature:tour-skip');tourEnd()},
  obtour(){S.ob.tour=S.ob.tour===false;render()}
});
addEventListener('resize',()=>{if(S.tour!=null)tourDraw()});addEventListener('scroll',()=>{if(S.tour!=null&&!tourDraw.moved)tourDraw()},{passive:true});
