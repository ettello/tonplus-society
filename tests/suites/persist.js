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
// Darts at double: off by default, a 3-dart-only finish asks nothing, a 2-dart finish asks darts used only
{const T3=d2.window.__T;delete T3.P.dblTrack;T3.begin(T3.newMatch({game:'501',players:['Tester','Pat'],pbot:[null,null],pemail:['t@x.com',''],legs:1,rated:false}));const m3=T3.S.match;m3.pending=null;m3.rem[0]=170;
const key=v=>{for(const ch of String(v))d2.window.document.querySelector(`[data-a="key"][data-v="${ch}"]`).click();d2.window.document.querySelector('[data-a="key"][data-v="ent"]').click()};
T3.S.view='game';T3.render();key(170);ok(T3.S.match.over&&!T3.S.ask,'darts at double off by default: 170 out finishes with no questions');
T3.begin(T3.newMatch({game:'501',players:['Tester','Pat'],pbot:[null,null],pemail:['t@x.com',''],legs:1,rated:false}));const m4=T3.S.match;m4.pending=null;m4.rem[0]=40;T3.S.view='game';T3.render();key(40);
ok(!!T3.S.ask&&!d2.window.document.querySelector('[data-a="dd"]'),'off: 40 out asks darts used only');
d2.window.document.querySelector('[data-a="co"][data-v="2"]').click();ok(T3.S.match.over,'off: one tap on darts used finishes the leg');}
// Tap the score that's left = checkout
{const T5=d2.window.__T,D=d2.window.document;T5.P.dblTrack=false;T5.begin(T5.newMatch({game:'501',players:['Tester','Pat'],pbot:[null,null],pemail:['t@x.com',''],legs:1,rated:false}));const m5=T5.S.match;m5.pending=null;m5.rem[0]=170;T5.S.view='game';T5.render();
const b=D.querySelector('[data-a="tapout"]');ok(!!b&&b.textContent==='170','tap-out: 170 is tappable for the thrower');b.click();ok(T5.S.match.over,'tap-out: tapping 170 checks out');
T5.begin(T5.newMatch({game:'501',players:['Tester','Pat'],pbot:[null,null],pemail:['t@x.com',''],legs:1,rated:false}));const m6=T5.S.match;m6.pending=null;m6.rem[0]=169;T5.S.view='game';T5.render();ok(!D.querySelector('[data-a="tapout"]'),'tap-out: 169 (no finish) is not tappable');
m6.rem[0]=501;T5.render();ok(!D.querySelector('[data-a="tapout"]'),'tap-out: 501 is not tappable');}
// Shared device: a saved game never carries over to someone else
{const ls2={...ls};const st=JSON.parse(ls2['tps.s']);st.who='someone@else.com';ls2['tps.s']=JSON.stringify(st);
const d3=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w3){for(const k in ls2)w3.localStorage.setItem(k,ls2[k]);w3.scrollTo=()=>{};w3.Element.prototype.scrollIntoView=()=>{};w3.speechSynthesis={speak(){},cancel(){}};w3.SpeechSynthesisUtterance=function(){};w3.setTimeout=()=>1;w3.setInterval=()=>0}});
{const m3=d3.window.__T.S.match;ok(!m3||m3.sample,'shared device: another player\'s saved game is not restored')};}
