const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const d=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234',me:true}},me:{email:'t@x.com',name:'Tester',level:'intermediate'}}));w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setInterval=()=>0}});
const w=d.window,doc=w.document,T=w.__T;const c=(a,v)=>{const b=[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>v===undefined||b.dataset.v==String(v));if(!b)throw Error('no '+a+' '+v);b.click()};
const k=v=>{for(const ch of String(v))c('key',ch);c('key','ent')};const M=()=>T.S.match;
setTimeout(()=>{
 c('tab','play');(T.S.pstep===1||c('pstep',1));c('psopen','s:1');const i=doc.getElementById('ps_email');i.value='rosa@example.com';i.dispatchEvent(new w.Event('input',{bubbles:true}));c('psfind');c('pssend');for(const x of '2580')c('pinkey',x);
 (T.S.pstep!==1||c('pstep',2));c('pgame','501');c('start');c('coinskip');c('first',0);k(100);k(60);M().rem[0]=40;k(40);if(T.S.ask)c('co',1);if(T.S.ask)c('dd',1);
 setTimeout(()=>{const me=T.P.profiles['t@x.com'],ro=T.P.profiles['rosa@example.com'];ok(M().over&&me.games===1&&me.wins===1&&ro.games===1,'match counted for both');
  const rec=T.P.matches[0];ok(rec.mid&&T.P.mdel[rec.mid],'match kept for 24h deletion');
  c('tab','stats');c('match',rec.id);c('mdel',rec.id);const pin=doc.querySelector('[data-mdpin]');pin.value='0000';c('mdelgo');ok(/Wrong PIN/.test(doc.body.textContent),'wrong PIN refused');
  doc.querySelector('[data-mdpin]').value='2580';c('mdelgo');
  ok(!T.P.matches.length&&(me.games||0)===0&&(me.wins||0)===0&&(ro.games||0)===0&&!(me.mlog||[]).length,'deleting rolls back both players (games, wins, history)');
  process.exit(0)},50)},50);
