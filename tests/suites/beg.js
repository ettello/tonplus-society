const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');const timers=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const d=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{},log:[],accounts:{'n@x.com':{name:'Newbie',no:3,pin:'1234'}},me:{email:'n@x.com',name:'Newbie',level:'new'},newTips:true}));w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setTimeout=f=>{timers.push(f);return 1};w.setInterval=()=>0}});
const w=d.window,doc=w.document,T=w.__T;const c=(a,v,m)=>{const b=[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>(v===undefined||b.dataset.v==String(v))&&(m===undefined||b.dataset.m==String(m)));if(!b)throw Error('no '+a+' '+v);b.click()};
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const t=()=>doc.body.textContent.replace(/\s+/g,' ');const pump=()=>{let n=0;while(timers.length&&n<50000){const f=timers.shift();typeof f==='function'&&f();n++}};
const r=n=>T.simpleOut(n).map(x=>x.l).join(' ');ok(r(60)==='S20 D20','60 → S20 D20 ('+r(60)+')');ok(r(40)==='D20','40 → D20');ok(r(50)==='Bull','50 → Bull');ok(r(57)==='S17 D20','57 → S17 D20 ('+r(57)+')');ok(r(81)==='S20 S1 D20'||r(81).split(' ').length<=3,'81 → '+r(81));
ok(t().includes('Your first week'),'Home shows the first-week path');ok(t().includes('Darts terms explained'),'Tips card links to glossary');
c('gloss');ok(t().includes('Bogey number')&&t().includes('Three bulls in one turn'),'Glossary opens');c('back');
c('pathgo','gate');pump();ok(T.S.match&&T.S.match.drill.k==='gate','Path step 1 starts the warm-up');ok(T.S.rules,'Rules pop up first time for new players');c('rulesx');
for(let i=0;i<7;i++){c('crd',i,i==6?2:3);if(i==6)c('crd',6,1);c('crent')}ok((T.P.path||0)===1,'Finishing the warm-up completes step 1');
// cricket coaching
c('tab','play');(T.S.pstep!==1||c('pstep',2));c('pgame','cricket');c('start');c('coinskip');c('first',0);pump();if(T.S.rules)c('rulesx');
c('crd',0,1);ok(!!doc.querySelector('.coachtip'),'Coaching tip on first mark: '+(doc.querySelector('.coachtip')||{textContent:''}).textContent.slice(0,60));c('coachx');c('crd',0,2);ok(doc.querySelector('.coachtip')&&doc.querySelector('.coachtip').textContent.includes('closed'),'Tip when first closing a number');
// 01 route display simple
c('crent');c('crmiss');c('pause');c('askdiscard');c('discard');c('tab','play');(T.S.pstep!==1||c('pstep',2));c('pgame','501');c('start');c('coinskip');c('first',0);pump();if(T.S.rules)c('rulesx');T.S.match.rem[0]=60;c('tab','play');ok(t().includes('S20 D20'),'Scoreboard shows simple route for 60');
