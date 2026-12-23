const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');const timers=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const d=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234'}},me:{email:'t@x.com',name:'Tester',level:'intermediate'}}));w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setTimeout=f=>{timers.push(f);return 1};w.setInterval=()=>0}});
const w=d.window,doc=w.document,T=w.__T;const c=(a,v,m)=>{const b=[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>(v===undefined||b.dataset.v==String(v))&&(m===undefined||b.dataset.m==String(m)));if(!b)throw Error('no '+a+' '+v);b.click()};
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const t=()=>doc.querySelector('#app').textContent.replace(/\s+/g,' ');const pump=()=>{let n=0;while(timers.length&&n<50000){const f=timers.shift();typeof f==='function'&&f();n++}};

// A game in progress survives a refresh (e.g. picking up a new version)
T.begin(T.newMatch({game:'501',players:['Tester','Coordinator'],pbot:[null,4],pemail:['t@x.com',''],legs:1,rated:false}));
let m=T.S.match;m.pending=null;T.x01Score(m,100);T.x01Score(m,60);T.S.view='game';T.render();pump();
w.dispatchEvent(new w.Event('pagehide'));
const saved=w.localStorage.getItem('tps.s'),ls={};for(let k=0;k<w.localStorage.length;k++){const key=w.localStorage.key(k);ls[key]=w.localStorage.getItem(key)}
ok(!!saved&&/"match"/.test(saved),'refresh: game in progress saved on the device');
ok(!/"psheet"|"pin"/i.test(saved),'refresh: no sign-in sheets or PINs saved');
const d2=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w2){for(const k in ls)w2.localStorage.setItem(k,ls[k]);w2.scrollTo=()=>{};w2.Element.prototype.scrollIntoView=()=>{};w2.speechSynthesis={speak(){},cancel(){}};w2.SpeechSynthesisUtterance=function(){};w2.setTimeout=()=>1;w2.setInterval=()=>0}});
const T2=d2.window.__T,m2=T2.S.match;
ok(!!m2&&T2.S.view==='game'&&m2.rem[0]===401&&m2.rem[1]===441&&m2.acts.length===2,'refresh: same game restored, same scores, same turn history');
ok(d2.window.document.querySelector('.dcw')!==null,'refresh: scoring screen shows straight away');
