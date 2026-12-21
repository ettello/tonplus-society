// ---------- guided tour: spotlights the real screens, one feature at a time ----------
// Offered at the end of sign-up; replayable from Settings. S.tour = step index while running.
const TOUR=[
 {v:'home',t:'Welcome to the clubhouse',b:"Here's a quick look around. It takes about a minute. Tap Next to move on, or Skip any time."},
 {v:'home',q:'.acts',t:'Start here',b:'Play a match, start today\'s training, or take on a bot at your level. Everything starts from these buttons.'},
 {v:'home',q:'.hero',t:'Your ranks',b:'Your 01 average, Cricket MPR and ranks. Play 5 rated games and you get placed.'},
 {v:'home',q:'.today',t:"Today's task",b:'One small thing a day. Finish it to keep your practice streak going.'},
 {v:'home',q:'.tabs [data-v="play"]',t:'Play',b:'Pick a game (501, Cricket and more), then the players. Rated games count toward your rank.'},
 {v:'battles',q:'.tabs [data-v="battles"]',t:'Battles',b:'Checkout battles: same finishes for both players, fewest darts wins. Challenge a friend or the bot.'},
 {v:'train',q:'.tabs [data-v="train"]',t:'Train',b:"Today's session is built from your weak spots. Or pick any drill: Bob's 27, doubles, Cricket puzzles and more."},
 {v:'stats',q:'.tabs [data-v="stats"]',t:'Stats',b:'Trends, personal bests and every match, leg by leg. Drill scores live here too.'},
 {v:'home',q:'.hgear',t:'Settings',b:'Caller voice, how you enter scores, notifications and more.'},
 {v:'home',q:'.avbtn',t:'You',b:'Your profile, account, PIN and the feedback button. Tell us what to fix.'},
 {v:'home',t:"You're all set",b:'Replay this tour any time from Settings. Now go throw some darts.',end:'Let\'s play'}
];
function tourGo(i){if(i<0)i=0;if(i>=TOUR.length)return tourEnd();S.tour=i;const s=TOUR[i];if(S.view!==s.v){S.view=s.v;S.sheet=false}render();try{scrollTo(0,0)}catch(e){}}
function tourEnd(){S.tour=null;count('feature:tour-done');const o=document.getElementById('tour');if(o)o.remove();S.view='home';render()}
function tourDraw(){
  let o=document.getElementById('tour');
  if(S.tour==null||!TOUR[S.tour]){if(o)o.remove();return}
  const s=TOUR[S.tour],last=S.tour===TOUR.length-1;
  if(!o){o=document.createElement('div');o.id='tour';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o)}
  const el=s.q&&document.querySelector(s.q);let hole='',r=null;
  if(el){r=el.getBoundingClientRect();if(r.bottom>innerHeight-8||r.top<0){scrollBy(0,r.top-innerHeight/3);r=el.getBoundingClientRect()}
    const p=6;hole=`<div class="thole" style="left:${r.left-p}px;top:${r.top-p}px;width:${r.width+p*2}px;height:${r.height+p*2}px"></div>`}
  // tip card goes on the side of the spotlight with more room
  const below=!r||r.top+r.height/2<innerHeight/2,pos=!r?'top:50%;transform:translateY(-50%)':below?`top:${Math.min(r.bottom+18,innerHeight-230)}px`:`bottom:${Math.min(innerHeight-r.top+18,innerHeight-230)}px`;
  o.className=r?'':'dim';
  o.innerHTML=`${hole}<div class="tcard" style="${pos}"><p class="tstep">${S.tour+1} of ${TOUR.length}</p><h2>${s.t}</h2><p>${s.b}</p><div class="tbtns">${S.tour&&!last?'<button class="btn alt" data-a="tourback">Back</button>':''}${last?'':'<button class="tskip" data-a="tourskip">Skip tour</button>'}<button class="btn" data-a="tournext">${s.end||'Next'}</button></div></div>`;
}
Object.assign(H,{
  tourgo(){S.ob=null;tourGo(0)},
  tournext(){if(S.tour===TOUR.length-1)tourEnd();else tourGo(S.tour+1)},
  tourback(){tourGo(S.tour-1)},
  tourskip(){count('feature:tour-skip');tourEnd()},
  obtour(){S.ob.tour=S.ob.tour===false;render()}
});
addEventListener('resize',()=>{if(S.tour!=null)tourDraw()});
