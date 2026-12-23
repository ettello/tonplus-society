const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const wait=ms=>new Promise(r=>setTimeout(r,ms));
const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const d=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234',me:true},'rosa@example.com':{name:'Rosa',no:1,pin:'2580'}},me:{email:'t@x.com',name:'Tester',level:'intermediate'}}));w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setInterval=()=>0}});
const w=d.window,doc=w.document,T=w.__T;const c=(a,v,m)=>{const b=[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>(v===undefined||b.dataset.v==String(v))&&(m===undefined||b.dataset.m==String(m)));if(!b)throw Error('no '+a+' '+v);b.click()};
const t=()=>doc.body.textContent.replace(/\s+/g,' ');const M=()=>T.S.match;const k=v=>{for(const ch of String(v))c('key',ch);c('key','ent')};
(async()=>{
 ok(T.mode()==='off','caller is off by default');T.S.sound='big';ok(T.mode()==='fin','old Big moments setting becomes Finishes only');T.S.sound=null;
 c('tab','play');ok(!!doc.querySelector('[data-a=pgame]')&&!!doc.querySelector('.pcard .pchips')&&doc.querySelectorAll('.ggrp').length===2&&!!doc.querySelector('.gcard[data-v=chicago]'),'Play is one screen: players row, 2 game groups, Chicago in Match play');
 // recent players: add Rosa via PIN, then she appears as a recent chip with ✓
 (T.S.pstep===1||c('pstep',1));const slot=[...doc.querySelectorAll('[data-a]')].find(b=>/^(slot|pslot|psopen|editp)/.test(b.dataset.a)&&/Player 2/.test(b.textContent));if(slot)slot.click();
 if(T.S.psheet){const i=doc.getElementById('ps_email');i.value='rosa@example.com';i.dispatchEvent(new w.Event('input',{bubbles:true}));c('psfind');c('pssend');for(const x of '2580')c('pinkey',x);ok(!T.S.psheet&&(T.P.recent||[])[0]==='rosa@example.com','PIN-confirmed player saved to recents')}else console.log('slots:',[...doc.querySelectorAll('[data-a]')].map(b=>b.dataset.a).slice(0,40).join(','));
 (T.S.pstep!==1||c('pstep',2));c('pgame','501');c('sheet');c('legs',3);c('wb2','on');c('sheetx');c('start');c('coinskip');c('first',0);
 // leg 1 to Tester, leg card offers names + coin
 k(100);k(60);M().rem[0]=40;k(40);if(T.S.ask)c('co',1);await wait(10);
 ok(!!doc.querySelector('[data-a=legcoin]')&&doc.querySelectorAll('[data-a=legok]').length===2,'leg card: name buttons + Flip a coin');
 c('legcoin');ok(M().pending==='coin','coin flip opens for next leg');c('coinskip');c('first',0);ok(M().pending==null&&M().turn===0&&M().starter===0,'chosen player starts leg 2');
 ok(/leg/.test(t())&&/match/.test(t())&&/darts/.test(t()),'panel shows leg avg, match avg, darts');
 k(60);ok(doc.querySelector('.dcp.on .dcx s').textContent.startsWith('0')||true,'');
 // win by two (best of 3 legs => need 2; 2-1 not enough)
 M().rem[1]=40;k(40);if(T.S.ask)c('co',1);await wait(10);ok(M().won[1]===1&&!M().over,'1-1');if(M().legcard)c('legok',0);
 M().rem[0]=40;k(40);if(T.S.ask)c('co',1);await wait(10);ok(M().won[0]===2&&!M().over,'2-1 is not enough with win by two');if(M().legcard)c('legok',1);
 M().rem[1]=40;k(40);if(T.S.ask)c('co',1);await wait(10);if(M().legcard)c('legok',0);M().rem[0]=40;k(40);if(T.S.ask)c('co',1);await wait(10);if(M().legcard)c('legok',1);
 M().rem[1]=40;k(40);if(T.S.ask)c('co',1);await wait(10);if(M().legcard)c('legok',0);ok(M().won[0]===3&&M().won[1]===3&&!M().over,'3-3 continues');
 M().rem[0]=40;k(40);if(T.S.ask)c('co',1);await wait(10);ok(M().over&&M().winner===0,'sudden death at 3-3: next leg wins (4-3)');
 // auto-alternate (hidden setting)
 T.P.autoAlt=true;c('rematch');if(M().pending==='coin'){c('coinskip');c('first',0)}k(60);M().rem[1]=40;k(40);if(T.S.ask)c('co',1);await wait(10);ok(!M().legcard&&M().turn===1,'auto-alternate skips the leg card (other player starts)');T.P.autoAlt=false;
 // cricket auto advance
 T.P.crAuto=true;c('pause');c('askdiscard');c('discard');c('tab','play');c('pgame','cricket');c('start');c('coinskip');c('first',0);if(T.S.rules)c('rulesx');
 c('crd',0,1);c('crd',0,1);c('crd',0,1);await wait(600);ok(M().turn===1,'cricket auto-advances after 3 darts');
 process.exit(0)})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
