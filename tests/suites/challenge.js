const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const d=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234',me:true}},me:{email:'t@x.com',name:'Tester',level:'intermediate'}}));w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setInterval=()=>0}});
const w=d.window,doc=w.document,T=w.__T;const c=(a,v)=>{const b=[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>v===undefined||b.dataset.v==String(v));if(!b)throw Error('no '+a+' '+v);b.click()};
const E=x=>T[x],ch=n=>typeof n==='string';
const run=(hit,n,o={})=>{T.S.ccs={rounds:0,type:'mix',mode:o.battle?'battle':'solo',opp:'Bob'};T.S.view='train';T.H.ccgo();const C=()=>T.S.cc;let k=0,f=0;while(C().i<n&&k++<9*n){const x=C().nums[C().i];if(ch(x))T.H.ccin(/x2/.test(x)?4:3);else T.H.ccin(hit(f++)?3:0)}return C()};
let q=run(()=>false,60),N=q.nums.slice(0,60),chs=N.filter(ch);
ok(N[0]&&!ch(N[0])&&!ch(N[1])&&ch(N[2]),'cold: challenge after 2 misses in a row');ok(chs.length>=18&&!chs.some(x=>/x2/.test(x)),'cold: about every 3rd round, never the twice version');ok(N.every((x,i)=>!i||!ch(x)||!ch(N[i-1])),'never two challenges back to back');
ok(new Set(chs).size>=3,'doubles vary');const st=E('ccStats')(q,0);ok(st.att===60-chs.length&&st.hits===0,'challenge rounds stay out of checkout %');
T.H.ccend();ok(T.P.cc.ch.hit===chs.length&&T.P.cc.rec.length===20,'challenge results kept separately');
q=run(()=>true,60);N=q.nums.slice(0,60);chs=N.filter(ch);ok(chs.length>=5&&chs.length<=11&&chs.filter(x=>/x2/.test(x)).length>=chs.length-2,'hot: rarer, and twice in a row');T.H.ccend();
let tot=0;for(let i=0;i<4;i++){q=run(j=>j%2,50,{battle:1});tot+=q.nums.slice(0,q.i).filter(ch).length/q.i}ok(tot/4>.08&&tot/4<.34,'battles: about 2 in 10 rounds ('+(tot/4*10).toFixed(1)+')');T.S.cc=null;
// playing one
T.S.ccs={rounds:3,type:'mix',mode:'battle',opp:'Bob'};T.S.view='battles';T.H.ccgo();T.S.cc.nums[0]='D16';T.render();ok(/Challenge round/.test(doc.body.textContent)&&doc.querySelector('.chpad .go').disabled,'challenge screen, Enter waits for a number');
const pad=doc.querySelector('.chpad');c('chkey',1);c('chkey',4);ok(doc.querySelector('.chin b').textContent==='14'&&doc.querySelector('.chpad')===pad,'typing the total does not redraw the page');c('chkey','ent');ok(T.S.cc.turn===1&&!T.S.chE,'14 darts entered, next player up');c('chskip');
ok(E('ccStats')(T.S.cc,0).won===1,'hitting it in 14 darts beats not hitting it');c('ccundo');c('chkey',6);c('chkey','ent');ok(E('ccStats')(T.S.cc,1).won===1,'undo works, fewest darts wins');
// weekly board + duels
const s1=E('chMix')(E('seedNums')(77,10),{type:'duel',at:Date.parse('2027-01-05'),seed:77}),s2=E('chMix')(E('seedNums')(77,10),{type:'duel',at:Date.parse('2027-01-05'),seed:77});
ok(s1.filter(ch).length===2&&JSON.stringify(s1)===JSON.stringify(s2)&&new Set(s1.filter(ch)).size===2,'duels and board: exactly 2 of 10, same for everyone');ok(!E('chMix')(E('seedNums')(77,10),{type:'duel',at:Date.parse('2026-12-23'),seed:77}).some(ch),'duels already sent keep their old list');
let bad=0;for(let s=1;s<400;s++){const m=E('chMix')(E('seedNums')(s,10),{type:'duel',at:Date.parse('2027-01-05'),seed:s}),ix=m.map((x,i)=>ch(x)?i:-1).filter(i=>i>=0);if(ix.length!==2||ix[0]<1||ix[1]-ix[0]<2||ix[1]>9)bad++}ok(!bad,'challenge spots are always valid');
T.P.ccCh=false;q=run(()=>false,20);ok(!q.nums.some(ch),'off switch works');T.P.ccCh=true;T.S.cc=null;
T.S.view='home';T.render();ok(!!doc.querySelector('.tryc'),'Home suggests a minigame');const a1=doc.querySelector('.tryc').textContent;c('trynext');ok(doc.querySelector('.tryc').textContent!==a1,'Another shows a different one');c('trygo');ok(T.S.view!=='home','tapping it takes you there');
for(let i=0;i<13;i++){T.S.view='home';T.S.dsheet=null;T.S.bsheet=false;T.S.tryN=i;T.P.tried={};T.render();c('trygo')}ok(true,'every suggestion opens');
process.exit(0);
