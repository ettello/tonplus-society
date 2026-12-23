const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');const timers=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const d=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234'}},me:{email:'t@x.com',name:'Tester',level:'intermediate'}}));w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setTimeout=f=>{timers.push(f);return 1};w.setInterval=()=>0}});
const w=d.window,doc=w.document,T=w.__T;const c=(a,v)=>{const b=[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>v===undefined||b.dataset.v==String(v));if(!b)throw Error('no '+a+' '+v);b.click()};
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const k=v=>{for(const ch of String(v))c('key',ch);c('key','ent')};
c('tab','play');(T.S.pstep!==1||c('pstep',2));c('pgame','501');c('start');c('coinskip');c('first',0);
k(43);k(60);k(43);k(60);c('undo');k(45);
ok(!T.P.profiles['t@x.com']||!T.P.profiles['t@x.com'].qs||!Object.keys(T.P.profiles['t@x.com'].qs).length,'nothing counted mid-game');

const M=T.S.match;M.rem[0]=40;k(40);if(T.S.ask&&!T.S.ask.dd)c('co',1);if(T.S.ask&&T.S.ask.dd)c('dd',1);if(T.S.match.legcard)c('legok',0);
ok(M.over||T.S.match.over,'game finished');const qs=T.P.profiles['t@x.com'].qs;console.log('qs',JSON.stringify(qs));
ok(qs[43]===2&&!qs[60]&&!qs[180],'only finalized Tester visits counted (43×2), undone and others excluded');
