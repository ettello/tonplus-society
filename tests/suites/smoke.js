const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');const timers=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const d=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234'}},me:{email:'t@x.com',name:'Tester',level:'intermediate'}}));w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setTimeout=f=>{timers.push(f);return 1};w.setInterval=()=>0}});
const w=d.window,doc=w.document,T=w.__T;T.P.dblTrack=true;const c=(a,v,m)=>{const b=[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>(v===undefined||b.dataset.v==String(v))&&(m===undefined||b.dataset.m==String(m)));if(!b)throw Error('no '+a+' '+v);b.click()};
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const t=()=>doc.querySelector('#app').textContent.replace(/\s+/g,' ');const pump=()=>{let n=0;while(timers.length&&n<50000){const f=timers.shift();typeof f==='function'&&f();n++}};

// Smoke: every page renders, and a new player's game runs through bot turns and the "can't finish" tips
const views=['home','setup','train','battles','stats','profile','settings','whatsnew','gloss','recap','fb'];
for(const v of views){T.S.match=null;T.S.view=v;try{T.render();ok(doc.querySelector('#app').innerHTML.length>200,'page renders: '+v)}catch(e){ok(false,'page renders: '+v+' — '+e.message)}}
T.S.sp='scoring';T.S.view='settings';T.render();ok(/Experience level/.test(t()),'settings page renders');T.S.sp='';
T.P.me.level='new';T.P.pdMode=true;T.S.view='home';T.render();c('quickbot');if(doc.querySelector('[data-a="first"][data-v="0"]'))c('first',0);pump();if(T.S.rules)c('rulesx');
let m=T.S.match;ok(!!m&&m.kind==='x01','new player first game starts');
for(const r of [169,168,166,159,170,99,50,40,32]){m=T.S.match;m.turn=0;m.rem[0]=r;m.opened[0]=true;try{T.render();ok(true,'new-player tips render on '+r)}catch(e){ok(false,'new-player tips render on '+r+' — '+e.message)}}
m=T.S.match;m.turn=0;m.rem[0]=301;T.render();
for(let i=0;i<4&&!T.S.match.over;i++){const mm=T.S.match;if(mm.turn!==0){pump();continue}c('pdn',20);c('pdn',20);c('pdn',1);if(doc.querySelector('[data-a="pdent"]'))c('pdent');pump()}
ok(T.S.match.acts.length>=4,'per-dart turns and bot turns run ('+T.S.match.acts.length+' turns)');
