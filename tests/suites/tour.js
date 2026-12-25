const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');const timers=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const d=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234'}},me:{email:'t@x.com',name:'Tester',level:'intermediate'}}));w.scrollTo=()=>{};w.scrollBy=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setTimeout=f=>{timers.push(f);return 1};w.setInterval=()=>0}});
const w=d.window,doc=w.document,T=w.__T;const c=(a,v)=>{const b=doc.querySelector(`[data-a="${a}"]`+(v!==undefined?`[data-v="${v}"]`:''));if(!b)throw Error('no '+a+' '+(v||''));b.click()};
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);
// Settings replay starts the tour; walk every step to the end
T.H.gear();c('sp','display');c('tourgo');ok(doc.querySelector('#tour .tcard'),'tour opens from Settings');
const seen=new Set();let n=0;while(T.S.tour!=null&&n<20){seen.add(T.S.view);const h=doc.querySelector('#tour h2').textContent;if(n===0)ok(/Start here/.test(h),'first step is the play button');c('tournext');n++}
ok(n===4,'tour has 4 steps (walked '+n+')');ok(['home','setup','train','profile'].every(v=>seen.has(v)),'one for each tab');
ok(!doc.querySelector('#tour')&&T.S.view==='home','tour ends back on Home with the overlay gone');
T.H.gear();c('sp','display');c('tourgo');c('tournext');c('tournext');c('tourback');ok(T.S.tour===1,'Back steps back');c('tourskip');ok(!doc.querySelector('#tour'),'Skip closes the tour');
// Training: every session opens with Loosen up (3/4/5 min by length), then moves on
for(const [m,w] of [[10,3],[20,4],[30,5]]){T.S.tmin=m;T.S.view='train';T.H.trainstart();ok(T.S.dr&&T.S.dr.k==='loose'&&T.S.dr.m===w,`${m}-min session starts with a ${w}-min Loosen up`);c('lsdone');ok(T.S.sess&&T.S.sess.i===1&&T.S.sess.keys[1]!=='loose','"I\'m warm" moves to the next drill');T.H.sessend&&T.H.sessend()}
T.S.view='train';w.__T.H.tab('train');const cr=[...doc.querySelectorAll('.train2 .ggrp')].find(x=>/^Cricket/.test(x.querySelector('h2').textContent));ok(cr&&/Three-mark game/.test(cr.textContent),'Three-mark game sits in Cricket drills');
w.__T.H.tab('profile');ok(doc.querySelector('#app .hub > .pcard'),'You opens with the player card');w.__T.H.stats();ok(!/Your numbers/.test(doc.querySelector('#app').textContent),'advanced stats start hidden');c('advstats');ok(/Your numbers/.test(doc.querySelector('#app').textContent)&&/Leaderboard/.test(doc.querySelector('#app').textContent),'Show advanced stats reveals numbers and leaderboard');
w.__T.H.tab('profile');c('bdopen');ok(doc.querySelector('#bd-t'),'medal picker opens');c('bdclose');

// settings are grouped; each group opens its own page
w.__T.H.gear();ok(doc.querySelectorAll('.srow').length===7,'Settings lists 7 groups, and no testing tools for members');c('sp','caller');ok(/Caller voice/.test(doc.querySelector('#app').textContent),'Caller & sound page opens');c('sp','');ok(doc.querySelectorAll('.srow').length===7,'back to the Settings list');
// rank ladder from the card
w.__T.H.tab('profile');w.__T.H.rankhelp('r');ok(/How club rank works/.test(doc.body.textContent)&&/Chairman/.test(doc.querySelector('.ladder').textContent),'tapping a rank shows the ladder');
// typed numbers: valid ones save, bad ones are refused
w.__T.H.gear();c('sp','scoring');{const set=(k,v)=>{const i=doc.querySelector(`[data-mev="${k}"]`);i.value=v;i.dispatchEvent(new w.Event('input',{bubbles:true}))};
set('selfAvg','47.5');set('selfMpr','1.8');c('mnsave');ok(T.P.me.selfAvg===47.5&&T.P.me.selfMpr===1.8,'custom average and MPR save');ok(Math.abs(T.myBotLv('c')-T.lvOfMpr(1.8))<0.01,'Cricket bot starts from your MPR');
set('selfAvg','500');c('mnsave');ok(/between 10 and 120/.test(doc.querySelector('.err').textContent)&&T.P.me.selfAvg===47.5,'out-of-range average refused')}
