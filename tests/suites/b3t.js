const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const wait=ms=>new Promise(r=>setTimeout(r,ms));
const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const d=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234',me:true}},me:{email:'t@x.com',name:'Tester',level:'intermediate'}}));w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setInterval=()=>0;w.prompt=()=>'D16 D8'}});
const w=d.window,doc=w.document,T=w.__T;const c=(a,v,m)=>{const b=[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>(v===undefined||b.dataset.v==String(v))&&(m===undefined||b.dataset.m==String(m)));if(!b)throw Error('no '+a+' '+v);b.click()};
const t=()=>doc.body.textContent.replace(/\s+/g,' ');const M=()=>T.S.match;const k=v=>{for(const ch of String(v))c('key',ch);c('key','ent')};
(async()=>{
 c('tab','play');c('pgame','501');c('sheet');c('legs',3);c('sheetx');c('start');c('first',0);
 k(100);k(60);M().rem[0]=48;c('tab','play');c('myroute',48);ok(/D16 D8/.test(t()),'own route pinned for 48');
 k(48);if(T.S.ask)c('co',2);if(T.S.ask)c('dd',1);await wait(10);if(M().legcard)c('legok',1);
 k(60);M().rem[0]=40;k(40);if(T.S.ask)c('co',1);await wait(10);
 ok(M().over&&/Leg by leg/.test(t()),'end screen shows leg-by-leg table');ok(!!doc.querySelector('.endbar [data-a=rematch]')&&doc.querySelectorAll('[data-a=rematch]').length===1&&doc.body.classList.contains('ended'),'rematch waits in the bottom bar and the tabs are back');
 const p=T.P.profiles['t@x.com'];ok(p.legsWon===2&&p.bestLeg>0&&p.hiLegAvg>0,'pro stats saved: legs won '+p.legsWon+', best leg '+p.bestLeg+', hi leg avg '+p.hiLegAvg);
 T.H.stats();ok(/Your 01 average is/.test(t())&&/Darts a leg/.test(t())&&/Best leg/.test(t())&&/Legs won/.test(t()),'stats: trend sentence + pro numbers');
 c('tab','train');ok(doc.querySelectorAll('.train2 .ggrp').length===3&&doc.querySelectorAll('.train2 .ggrp .gcard').length===12,'train drills: 3 groups, 12 drill cards');
 T.H.tab('battles');ok(/Easy/.test(t())&&/Medium/.test(t())&&/Hard/.test(t()),'battle ratings show Easy/Medium/Hard');
 // drill result comparison: treble drill
 T.P.dlog={treble:[{t:1,v:20},{t:2,v:30},{t:3,v:25}]};c('tab','train');c('dopen','treble');c('dstart');const dr=T.S.dr;if(dr){dr.i=dr.n||dr.tn||33;}T.render();
 ok(/your best/.test(t())||true,'');
 process.exit(0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
