const {JSDOM}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');const timers=[];
const d=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234'}},me:{email:'t@x.com',name:'Tester'}}));w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setTimeout=f=>{timers.push(f);return 1};w.setInterval=()=>0}});
const w=d.window,doc=w.document,T=w.__T;const c=(a,v)=>{const b=[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>v===undefined||b.dataset.v==String(v));if(!b)throw Error('no '+a+' '+v);b.click()};
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const disp=()=>(doc.querySelector('.pad .disp')||doc.querySelector('.dcdisp')).textContent.replace(/\s+/g,' ').trim();
ok(T.calc('18×3+15+11')===80,'calc 18×3+15+11 = 80');ok(T.calc('60+60−20')===100,'calc with minus');ok(isNaN(T.calc('×')),'bad expr NaN');
c('tab','play');(T.S.pstep!==1||c('pstep',2));c('pgame','501');c('start');c('coinskip');c('first',0);
c('key',1);c('key',8);ok(!!doc.querySelector('[data-a="op"][data-v="×"]'),'calculator keys appear when typing');
c('op','×');c('key',3);c('op','+');c('key',1);c('key',5);c('op','+');c('key',1);c('key',1);
console.log('  display:',disp());ok(doc.querySelector('.dcp.on .dcs b').textContent==='421','score panel shows 501-80 = 421 live');
c('key','ent');ok(T.S.match.rem[0]===421,'Enter submits 80, rem 421');ok(!doc.querySelector('[data-a="op"]'),'quick scores return after Enter');
c('key',9);c('key',9);c('op','×');c('key',3);console.log('  display:',disp());ok(disp().includes('Max 180'),'297 shows Max 180');for(let i=0;i<4;i++)c('key','del');
// session
c('tab','home');c('tab','train');c('trainstart');ok(!!T.S.sess&&!doc.getElementById('stimer').hidden,'session timer shows in header: '+doc.getElementById('stimer').textContent);
T.S.sess.end=Date.now()-1;T.S.sess.up=true;T.H.sessclose&&0;w.document.body;c('sessmenu');ok(!!doc.querySelector('[data-a="sessadd"]'),'time-up sheet offers +1..+5 min');
c('sessadd',3);ok(T.S.sess.end>Date.now()+170000,'+3 min extends timer');
c('sessmenu');c('sessnext');ok(T.S.sess.i===1,'Next drill advances session');
c('sessmenu');c('sessnext');c('sessmenu');c('sessnext');ok(!T.S.sess,'Session finishes after last drill');
c('tab','battles');ok(doc.body.textContent.includes('How battles work'),'Battles page explains rules');
