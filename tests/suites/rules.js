const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const timers=[];
const d=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234'}},me:{email:'t@x.com',name:'Tester'}}));w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setTimeout=f=>{timers.push(f);return 1};w.setInterval=()=>0;}});
const w=d.window,doc=w.document,T=w.__T;T.P.dblTrack=true;
const c=(a,v,m)=>{const b=[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>(v===undefined||b.dataset.v==String(v))&&(m===undefined||b.dataset.m==String(m)));if(!b)throw Error('no button '+a+' '+v);if(b.disabled)return 'DISABLED';b.click()};
const pump=(n=2000)=>{for(let i=0;i<n&&timers.length;i++){const f=timers.shift();typeof f==='function'&&f()}};
const sc=v=>{for(const ch of String(v))c('key',ch);c('key','ent');if(doc.querySelector('[data-a="dd"]')&&!doc.querySelector('[data-a="co"]')&&!(M().rem[M().turn]===+v)){const b=doc.querySelector('[data-a="dd"][data-v="1"]')||doc.querySelector('[data-a="dd"]');b.click()}};
const M=()=>T.S.match;let fails=0;const ok=(cond,msg)=>{console.log((cond?'PASS ':'FAIL ')+msg);if(!cond)fails++};
function start(game,opts={}){T.S.match=null;c('tab','home');c('tab','play');while(T.S.setup.players.length>(opts.n||2))c('rmp',T.S.setup.players.length-1);while(T.S.setup.players.length<(opts.n||2)){T.H.pguest();T.H.psguestok()};
  if(opts.bots)opts.bots.forEach(i=>c('tbot','s:'+i));(T.S.pstep!==1||c('pstep',2));c('pgame',game);if(opts.legs){T.S.setup.legs=opts.legs;T.S.setup.fmt='bo'}if(opts.din)T.S.setup.din=true;c('start');if(doc.querySelector('[data-a="first"]')){c('first',0)}}
// ---------- 01 rules ----------
start('501');
sc(180);sc(100);sc(180);sc(100);sc(101); // P1 left 40, P2 301
ok(M().rem[0]===40,'501: 180,180,101 leaves 40 (got '+M().rem[0]+')');
sc(60); sc(41); ok(M().rem[0]===40,'Bust: 41 on 40 keeps 40');
sc(60); sc(39); ok(M().rem[0]===40,'Bust: leaving 1 keeps 40');
sc(60); const r179=sc(179); ok(M().turn===0&&M().rem[0]===40,'Impossible 179 rejected');
sc(181); ok(M().turn===0,'181 rejected');
for(const v of [178,176,175,173,172,169,166,163]){sc(v);} ok(M().turn===0&&M().rem[0]===40,'All impossible 3-dart totals rejected');
sc(40); ok(!!doc.querySelector('[data-a="co"]'),'Checking out 40 asks darts used');
ok(!doc.querySelector('[data-a="co"][data-v="1"]').disabled,'40 can finish in 1 dart (D20)');c('co',1);
pump();ok(M().won[0]===1||M().over,'Leg goes to player 1');
// 2nd leg: starter alternates (pre-select)
start('501',{legs:3});sc(180);sc(100);sc(180);sc(100);sc(141);c('co',3);if(T.S.ask)c('dd',1);pump();ok(!M().over&&M().won[0]===1,'Best of 3: leg 1 won, match continues');ok(M().turn===1||!!doc.querySelector('[data-a="first"]'),'Leg 2: other player starts (alternate) or app asks (turn='+M().turn+')');
// checkout min darts
start('501');T.S.match.rem[0]=50;T.S.match.rem[1]=501;c('tab','play');sc(50);ok(!doc.querySelector('[data-a="co"][data-v="1"]').disabled,'50 (bull) allowed in 1 dart');c('coX');
T.S.match.rem[0]=170;sc(170);ok(doc.querySelector('[data-a="co"][data-v="1"]').disabled&&doc.querySelector('[data-a="co"][data-v="2"]').disabled,'170 needs 3 darts (1,2 disabled)');c('coX');
T.S.match.rem[0]=169;sc(169);ok(!doc.querySelector('[data-a="co"]'),'169 is not a checkout (bogey)');
T.S.match.rem[0]=2;sc(2);ok(!!doc.querySelector('[data-a="co"]'),'2 = D1 checkout allowed');c('coX');
T.S.match.rem[0]=3;sc(3);ok(!!doc.querySelector('[data-a="co"][data-v="1"][disabled]'),'3 needs 2+ darts (S1 D1): 1-dart option disabled');
// averages
start('501');sc(100);sc(60);sc(100);sc(60);ok(Math.abs(+M().st[0].pts/M().st[0].darts*3-100)<.01,'3-dart avg 100 after two 100s');
// undo
const before=JSON.stringify(M().rem);sc(140);c('undo');ok(JSON.stringify(M().rem)===before,'Undo restores scores');
// ---------- Cricket ----------
start('cricket');
c('crd',0,3);c('crd',0,3);c('crent'); // P1 T20 T20 -> closed + 60
ok(M().mk[0][0]===3&&M().cp[0]===60,'Cricket: T20,T20 = closed + 60 (got '+M().cp[0]+')');
c('crd',0,3);c('crent'); // P2 closes 20
ok(M().mk[1][0]===3&&M().cp[1]===0,'P2 T20 closes, no points');
ok(c('crd',0,1)==='DISABLED','20 dead: closed by both, cannot be entered');
c('crmiss');
// all closed but behind -> no win
const m=M();for(let i=0;i<7;i++){m.mk[0][i]=3;m.mk[1][i]=3}m.mk[1][6]=2;m.cp=[10,100];m.turn=1;c('tab','play');
c('crd',6,1);c('crent');ok(!M().over,'Closing everything while behind does NOT win');
start('cricket');const m2=M();for(let i=0;i<7;i++){m2.mk[0][i]=3;m2.mk[1][i]=0}m2.mk[0][6]=2;m2.cp=[50,50];c('tab','play');c('crd',6,1);ok(M().over||M().won[0]===1,'Closing everything level on points wins (closed first)');pump();
// MPR counts only effective marks
start('cricket');const m3=M();m3.mk[0][0]=3;m3.mk[1][0]=3;c('tab','play');c('crd',1,3);c('crd',1,3);c('crent');ok(M().st[0].marks===6,'MPR marks counted 6 for T19,T19 (got '+M().st[0].marks+')');
console.log('\nFAILS:',fails);
