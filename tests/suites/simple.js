// the simpler app: what shows when, and that everything that moved can still be reached by tapping
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const now=Date.now(),X=(n,w=1,opp=['bot'])=>[...Array(n)].map((_,i)=>({t:now-(n-i)*36e5,k:'x01',w,pts:501,darts:27,opp}));
const boot=(pr={},P={},me={})=>{const w=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{'t@x.com':{games:0,wins:0,xPts:0,xDarts:0,bestAvg:0,hiOut:0,t180:0,cMarks:0,cDarts:0,bob27:null,mlog:[],...pr}},log:[],dlog:{},accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234',me:true}},me:{email:'t@x.com',name:'Tester',level:'intermediate',...me},seenVer:'9',...P}));w.scrollTo=()=>{};w.scrollBy=()=>{w.__sb=(w.__sb||0)+1};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){},getVoices:()=>[]};w.SpeechSynthesisUtterance=function(){};w.setInterval=()=>0}}).window;
  const doc=w.document,T=w.__T,has=(a,v)=>[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>v===undefined||b.dataset.v==String(v));return {w,T,doc,has,c:(a,v)=>{const b=has(a,v);if(!b)throw Error('no '+a+' '+v);b.click()},tx:()=>doc.querySelector('#app').textContent}};
// tabs
let q=boot();ok([...q.doc.querySelectorAll('.tabs button')].map(b=>b.textContent.trim()).join()==='Play,Home,Train,You','four tabs: Play, Home, Train, You');ok(q.doc.querySelectorAll('header button:not([hidden])').length===1,'nothing in the header but the logo');
// day one
ok(!!q.has('quickbot')&&!q.has('trainstart')&&!/rank|medal|streak/i.test(q.tx())&&q.doc.querySelectorAll('#app button').length<=4,'day one: one big button, no ranks, no streaks');
q.c('tab','play');q.c('tab','battles');ok(!q.has('chalnew')&&!/Duels|board/i.test(q.tx())&&!!q.has('bsheet'),'day one battles: just the battle');
q.c('tab','profile');ok(!q.has('achopen')&&!q.has('rankhelp')&&/3 more games to unlock your medals/.test(q.tx()),'day one You: says what is coming');
// two matches: still quiet, even with medals won
q=boot({games:2,wins:2,t100:4,mlog:X(2)},{last:{game:'501',players:['Tester','Clerk'],pbot:[null,2],pemail:['t@x.com',''],legs:1}});ok(!!q.has('again')&&!!q.has('trainstart')&&!/Club rank/.test(q.tx())&&!!q.doc.querySelector('.hst'),'after a match: play again, train, bot, today\'s task');
ok(q.T.P.ach.g.ton.length>0&&!q.doc.querySelector('.navdot'),'medals are being counted, quietly');
const M=(T,n='501')=>{const m=T.newMatch({game:n,players:['Tester','Clerk'],pbot:[null,2],pemail:['t@x.com',''],legs:1,rated:false});m.pending=null;T.S.match=m;T.S.view='game';m.rem[0]=40;T.x01Out(m,40,1,1);T.render();return m};
M(q.T);ok(q.T.P.profiles['t@x.com'].games===3&&/New medal/.test(q.tx()),'the third match opens them up');q.c('newg');q.c('tab','profile');ok(!!q.has('achopen')&&!!q.has('rankhelp'),'medals and club rank are on You');
q.c('tab','home');ok(/Club rank/.test(q.tx())&&/[23] more matches and you get your rank/.test(q.tx()),'Home says how long until a rank');
// a regular
q=boot({games:40,wins:20,mlog:X(12,1,['p@x.com']),r01:1310,rcr:1180},{last:{game:'501',players:['Tester','Clerk'],pbot:[null,2],pemail:['t@x.com',''],legs:1},survey:'sent',a2hsDone:1});
ok(/Playing like a \d+ average/.test(q.tx())&&!/1,310|1,180/.test(q.tx()),'Home: one score, no ratings');ok(q.doc.querySelectorAll('#app button').length<=9,'and few buttons: '+q.doc.querySelectorAll('#app button').length);
q.c('rankhelp','r');ok(/How club rank works/.test(q.tx()),'tapping the rank explains it, right on Home');q.c('rkhx');
q.c('tab','profile');for(const [a,v,re] of [['stats',undefined,/1,310.*1,180/],['achopen',undefined,/of 160 medals/],['view','recap',/Weekly recap/],['gear',undefined,/What friends see/]]){q.c('tab','profile');q.c(a,v);ok(re.test(q.tx().replace(/\s+/g,' '))&&!!q.has('tab','profile'),'You → '+(v||a)+' and back');ok(q.doc.querySelector('.tabs [aria-current=true]').dataset.t==='profile','  You stays lit')}
q.c('sp','pub');ok(q.doc.querySelectorAll('[data-pub]').length>=4,'what friends see: the switches');
q.c('tab','play');q.c('tab','battles');ok(q.doc.querySelector('.tabs [aria-current=true]').dataset.t==='play'&&!!q.has('chalnew'),'battles live under Play');
// one note at a time on Home
q=boot({games:30,wins:20,xPts:3000,xDarts:300,mlog:X(12)},{last:{game:'501',players:['Tester','Clerk'],pbot:[null,2],pemail:['t@x.com',''],legs:1}},{level:'beginner'});ok(!!q.has('lvlset')&&!q.has('svsend')&&!q.has('a2hs'),'notes wait their turn');q.c('lvlno');ok(!q.has('lvlset')&&!!q.has('svsend'),'then the next');
// the bot card
q=boot({games:12,wins:12,mlog:X(12)},{survey:'sent'});ok(/Up for a challenge/.test(q.tx())&&q.has('quickbot','up'),'two wins in a row against bots: a harder one is offered');const L=q.T.myBotLv('x');q.c('quickbot','up');ok(q.T.S.match.bots[1][0]!==L,'and it is harder');
q=boot({games:12,mlog:X(12,0)},{survey:'sent'});ok(/Play a bot/.test(q.tx())&&!q.has('quickbot','up'),'otherwise your level');
// setting up a game
q=boot({games:12,mlog:X(12)});q.c('tab','play');q.c('pgame','501');ok(!q.has('mode')&&!q.has('rated')&&!!q.has('legs')&&!!q.has('sheet')&&/Rated|Casual/.test(q.tx()),'players page: who, how many legs, Start');
q.c('sheet');ok(!!q.has('mode')&&!!q.has('rated')&&!!q.has('homeaway'),'the rest is under Match settings');q.c('mode','teams');q.c('sheetx');ok(!!q.has('mode','single')&&q.T.S.setup.mode==='teams','teams picked there show on the page');
// end of a match: rank first, ratings tucked away
q=boot({games:12,mlog:X(12),r01:1310});{const T=q.T,m=T.newMatch({game:'501',players:['Tester','Clerk'],pbot:[null,2],pemail:['t@x.com',''],legs:1,rated:true});m.pending=null;T.S.match=m;T.S.view='game';for(let i=0;i<4;i++){T.x01Score(m,100);m.turn=0}m.rem[0]=101;T.x01Out(m,101,3,1);T.render();const h=q.doc.querySelector('.end').innerHTML,d=q.doc.querySelector('.rmore');ok(!!d&&!d.open&&(h.indexOf('rkend')<0||h.indexOf('rkend')<h.indexOf('rmore')),'club rank first, ratings one tap away')}
// tour: the page behind never moves
q=boot();q.T.H.tourgo();const n0=q.w.__sb||0;for(let i=0;i<3;i++)q.c('tournext');ok(q.T.S.tour===3&&(q.w.__sb||0)===n0&&/You/.test(q.doc.querySelector('#tour h2').textContent),'tour points at the tabs without scrolling');q.c('tournext');ok(q.T.S.view==='home'&&q.T.S.tour==null,'and ends on Home');
// guest
q=boot({},{accounts:{'g@tonplus.local':{name:'Guest',me:true}}},{email:'g@tonplus.local',name:'Guest',guest:true});q.c('tab','profile');ok(!!q.has('objoinguest')&&!!q.has('gear')&&!q.doc.querySelector('.pcard'),'guest: join, stats, settings');

// cricket: the other card shows the gap to whoever is throwing, dart by dart
{const c=boot({games:12,mlog:X(12)}),T=c.T,mk=(n,hc)=>{const m=T.newMatch({game:'cricket',players:n,pbot:n.map(()=>null),pemail:n.map((_,i)=>i?'':'t@x.com'),legs:1,rated:false});m.pending=null;T.P.crAuto=false;T.S.match=m;T.S.view='game';T.S.rules=false;T.render();return m},P=()=>[...c.doc.querySelectorAll('.side .pts')].map(e=>e.textContent),hit=(i,x)=>[...c.doc.querySelectorAll('[data-a=crd]')].find(b=>b.dataset.v==i&&b.dataset.m==x).click();
 let m=mk(['Tester','Pal']);T.S.crask=0;ok(P().join('|')==='0|Even0 pts','cricket starts even');hit(0,3);ok(P()[1]==='Even0 pts','closing a number is not points');hit(0,1);ok(P().join('|')==='20|−200 pts','one dart: they are 20 behind');hit(0,3);ok(P().join('|')==='80|−800 pts','next dart moves it');
 c.c('undo');ok(P().join('|')==='20|−200 pts','undo moves it back');c.c('crent');if(m.turn!==1&&c.has('crset'))c.c('crset','off');ok(T.S.match.turn===1&&P().join('|')==='+2020 pts|0','their throw: now your side shows the gap, +20');
 hit(1,3);hit(1,2);ok(P().join('|')==='−1820 pts|38','and it flips when they pass you');
 m=mk(['Tester','Pal','Zoe']);m.cp=[40,56,24];T.render();ok(P().join('|')==='40|+1656 pts|−1624 pts','three players: everyone against the thrower')}
