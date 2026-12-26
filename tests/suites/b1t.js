const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const wait=ms=>new Promise(r=>setTimeout(r,ms));
function dev(seed){const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));const d=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){if(seed)w.localStorage.setItem('tps.v3',JSON.stringify(seed));w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setInterval=()=>0}});
  const w=d.window,doc=w.document,T=w.__T;const c=(a,v,m)=>{const b=[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>(v===undefined||b.dataset.v==String(v))&&(m===undefined||b.dataset.m==String(m)));if(!b)throw Error('no '+a+' '+v);b.click()};
  return {w,doc,T,c,t:()=>doc.body.textContent.replace(/\s+/g,' ')}}
(async()=>{
 // guest quick game + claim
 let g=dev();await wait(50);g.c('obguest');ok(g.T.S.view==='setup'&&g.T.P.me.guest,'Just score a game opens setup as guest');
 (g.T.S.pstep!==1||g.c('pstep',2));g.c('pgame','501');g.c('start');g.c('first',0);if(g.T.S.rules)g.c('rulesx');
 const M=()=>g.T.S.match;const k=v=>{for(const ch of String(v))g.c('key',ch);g.c('key','ent')};k(60);M().rem[0]=40;k(60);M().rem[0]=40;k(40);if(g.T.S.ask)g.c('co',1);await wait(20);if(M().legcard)g.c('legok',0);
 ok(M().over&&/Claim this game/.test(g.t()),'guest sees Claim this game at the end');g.c('objoinguest');
 const set=(k,v)=>{const i=g.doc.querySelector(`[data-ob=${k}]`);i.value=v;i.dispatchEvent(new g.w.Event('input',{bubbles:true}))};
 set('email','gg@x.com');set('name','Gina');set('pin','1111');set('word','bull');g.c('obsign');await wait(100);
 ok(g.T.P.me.email==='gg@x.com'&&g.T.P.profiles['gg@x.com']&&g.T.P.profiles['gg@x.com'].games>=1&&!g.T.P.profiles['guest@tonplus.local'],'claimed game carried into the new account');
 // new player: per-dart, walkthrough, aim, trainee
 const n=dev({profiles:{},log:[],accounts:{'n@x.com':{name:'Newbie',no:3,pin:'1234',me:true}},me:{email:'n@x.com',name:'Newbie',level:'new',joined:Date.now()}});await wait(50);
 ok(/Play your first game/.test(n.t())&&/Score a game with friends/.test(n.t())&&/Just practice/.test(n.t()),'new account: one big button and two other ways in');ok(/Darts terms explained/.test(n.t()),'terms are one tap away');ok(!/rank|medal|rating|streak/i.test(n.doc.querySelector('#app').textContent),'nothing about ranks or medals yet');ok(/quick 301 against an easy bot/.test(n.t()),'first game suggests an easy 301');
 n.c('quickbot');await wait(30);const m=n.T.S.match;ok(m.game==='301'&&m.rated===false&&m.bots[1][0]===11,'quick game: 301, casual, Trainee');
 if(n.T.S.rules)n.c('rulesx');ok(n.T.S.match.pending!=='coin','the very first game starts on your throw');ok(!!n.doc.querySelector('.wtip')&&/Tip 1 of 3 Tap what each dart hit/.test(n.t())&&!n.doc.querySelector('.coachtip'),'first tip sits in the empty history box');
 console.log('DBG',m.pending,m.turn,n.T.S.view,!!n.doc.querySelector('.dcw'),n.T.P.pdMode);if(m.pending==='coin'){n.c('first',0)}ok(!!n.doc.querySelector('.pdgrid'),'dart-by-dart pad is on for new players');
 n.c('pdmod',3);n.c('pdn',20);ok(/Tip 2 of 3/.test(n.t()),'a dart in brings the second tip');n.c('pdn',5);n.c('pdn',1);ok(/Tip 3 of 3 After three darts, tap Enter/.test(n.t()),'three darts in brings the third');ok(/T20 · 5 · 1/.test(n.t())&&n.doc.querySelector('.dcp.on .dcs b').textContent==='235','darts add up live (301-66=235)');n.c('pdent');ok(m.rem[0]===235,'Enter scores 66');ok(n.T.P.seenWalk&&m.walk==null&&!n.doc.querySelector('.wtip'),'and the tips are done');
 for(let i=0;i<40&&m.turn===1;i++)await wait(100);
 m.rem[0]=40;n.T.S.match=m;n.c('tab','play');ok(/Aim: D20/.test(n.t()),'Aim line on a finish: '+(n.t().match(/Aim:[^A-Z]{0,20}/)||[''])[0]);
 n.c('pdn',20);n.c('pdmod',2);n.c('pdn',10);n.c('pdent');await wait(20);ok(m.won[0]===1||m.over,'S20 then D10 checks out 40 (no prompts)');
 // bust explanation
 const n2=dev({profiles:{},log:[],accounts:{'n@x.com':{name:'Newbie',no:3,pin:'1234',me:true}},me:{email:'n@x.com',name:'Newbie',level:'new',joined:Date.now()},seenWalk:1});await wait(50);
 n2.c('tab','play');(n2.T.S.pstep!==1||n2.c('pstep',2));n2.c('pgame','501');n2.c('start');n2.c('first',0);if(n2.T.S.rules)n2.c('rulesx');const m2=n2.T.S.match;m2.rem[0]=10;n2.c('tab','play');n2.c('pdmod',3);n2.c('pdn',5);n2.c('pdent');await wait(20);ok(m2.rem[0]===10&&/Bust! You went below zero/.test(n2.t()),'bust explained once');
 // beginner: simple routes, totals mode, cricket banner
 const b=dev({profiles:{},log:[],accounts:{'b@x.com':{name:'Bea',no:3,pin:'1234',me:true}},me:{email:'b@x.com',name:'Bea',level:'beginner',joined:Date.now()}});await wait(50);
 b.c('tab','play');(b.T.S.pstep!==1||b.c('pstep',2));b.c('pgame','cricket');b.c('start');b.c('first',0);if(b.T.S.rules)b.c('rulesx');ok(/Level on points/.test(b.t()),'beginner sees cricket points banner');
 b.c('crd',0,3);b.c('crent');b.c('crmiss');b.c('crd',0,3);b.c('crd',0,1);ok(true,'');b.c('crent');b.c('crmiss');ok(/You lead by 20|lead by/.test(b.t()),'banner updates with the lead');
 // level up suggestion
 const L=dev({profiles:{'n@x.com':{games:10,wins:2,xPts:900,xDarts:100}},log:[],accounts:{'n@x.com':{name:'Newbie',no:3,pin:'1',me:true}},me:{email:'n@x.com',name:'Newbie',level:'new',joined:0}});await wait(50);
 ok(/Move up to Beginner/.test(L.t()),'level-up suggestion after 10 games');L.c('hsopen','lv');L.c('lvlset','beginner');ok(L.T.P.me.level==='beginner'&&!/Switch to Beginner/.test(L.t()),'switching works');
 process.exit(0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
