const {JSDOM}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');const timers=[];
const d=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234'}},me:{email:'t@x.com',name:'Tester'}}));w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setTimeout=f=>{timers.push(f);return 1};w.setInterval=()=>0}});
const w=d.window,doc=w.document,T=w.__T;T.P.dblTrack=true;const c=(a,v)=>{const b=[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>v===undefined||b.dataset.v==String(v));if(!b)throw Error('no '+a+' '+v);b.click()};
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const sc=v=>{for(const ch of String(v))c('key',ch);c('key','ent')};const M=()=>T.S.match;
c('tab','play');(T.S.pstep!==1||c('pstep',2));c('pgame','501');c('sheet');c('legs',3);c('sheetx');c('start');c('coinskip');c('first',0);
sc(180);sc(100);sc(180);sc(100);sc(101); // P1 on 40
ok(M().turn===1&&!doc.querySelector('[data-a="bustk"]'),'P2 (on 201) has no Bust key');
sc(100); // P2 on 201 -> no bust key since >170
ok(!doc.querySelector('[data-a="bustk"]')||M().turn===0,'(turn back to P1)');
c('bustk');ok(!!doc.querySelector('[data-a="dd"]'),'Bust from 40 asks darts at double');c('dd',2);ok(M().rem[0]===40&&M().turn===1,'Bust keeps 40, passes turn');
ok(!doc.querySelector('[data-a="bustk"]'),'P2 on 201: no Bust key (not on a finish)');
sc(60);ok(!doc.querySelector('[data-a="dd"]'),'Non-finish turn: no doubles prompt');
sc(40);c('co',1);ok(!!doc.querySelector('.legc'),'Leg won card appears');ok(doc.querySelector('.legc').textContent.includes('next in turn')&&doc.querySelector('.legc .btn:not(.alt)').textContent.includes('Player 2'),'Alternate starter pre-selected');
ok(c('key',5)===undefined&&(M().legcard!=null),'Keypad blocked under card');
c('legok',0);ok(M().turn===0&&!M().legcard,'Swap: Ettello throws first in leg 2');
sc(60);c('undo');ok(M().turn===0,'Undo after swap keeps Ettello starting (turn='+M().turn+')');
// edit a past turn after swap -> rebuild respects starter
sc(60);sc(45);const picks=[...doc.querySelectorAll('[data-a="editask"]')];console.log('  picks:',picks.map(b=>b.textContent.replace(/\s+/g,' ')).join(' | '));const e=picks.find(b=>b.textContent.includes('60'));e.click();c('easkok');sc(100);ok(M().legNo===2&&M().won[0]===1&&M().rem[0]===401&&M().rem[1]===456&&M().turn===0,'Edit after swap: legs kept, Ettello 401, P2 456, Ettello to throw ('+M().rem+' t'+M().turn+')');
// double prompt on 2-dart finish only
const m=M();m.rem[m.turn]=100;c('tab','play');sc(60);ok(!!doc.querySelector('[data-a="dd"]'),'On 100 (2-dart finish), scoring 60 asks darts at double');c('dd',0);
const m2=M();m2.rem[m2.turn]=140;c('tab','play');sc(60);ok(!doc.querySelector('[data-a="dd"]'),'On 140 (3-dart finish), no prompt');
// bot match with leg card
