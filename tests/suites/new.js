const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');const timers=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const d=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234'}},me:{email:'t@x.com',name:'Tester',level:'intermediate'}}));w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setTimeout=f=>{timers.push(f);return 1};w.setInterval=()=>0}});
const w=d.window,doc=w.document,T=w.__T;T.P.dblTrack=true;const c=(a,v,m)=>{const b=[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>(v===undefined||b.dataset.v==String(v))&&(m===undefined||b.dataset.m==String(m)));if(!b)throw Error('no '+a+' '+v);b.click()};
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const t=()=>doc.querySelector('#app').textContent.replace(/\s+/g,' ');const pump=()=>{let n=0;while(timers.length&&n<50000){const f=timers.shift();typeof f==='function'&&f();n++}};
// play a quick 501 vs Dev to create data
c('tab','play');(T.S.pstep===1||T.H.pstep(1)),c('psopen','s:1');const i=doc.querySelector('#ps_email');i.value='dev@example.com';i.dispatchEvent(new w.Event('input',{bubbles:true}));c('psfind');c('pssend');for(const k of '1111')c('pinkey',k);
(T.S.pstep!==1||c('pstep',2));c('pgame','501');c('start');c('first',0);const sc=v=>{for(const ch of String(v))c('key',ch);c('key','ent')};
sc(180);sc(100);sc(180);sc(100);sc(141);c('co',3);c('dd',1);pump();
ok(T.S.match.over,'Match vs Dev finished');
c('tab','home');c('view','recap');ok(t().includes('Weekly recap')&&t().includes('1–0'),'Recap shows 1–0 this week');ok(t().includes('180s'),'Recap highlights');
c('tab','stats');c('advstats');ok(t().includes('You vs')&&t().includes('Head to head 1–0'),'Stats: you vs Dev with H2H 1–0');c('lbk','mpr');ok(t().includes('Leaderboard'),'Leaderboard switches stat');
c('tab','battles');ok(!t().includes('Checkout Battle: you and'),'How-to hidden');c('bhow');ok(doc.body.textContent.includes('How battles work'),'(i) opens how-to');c('bhowx');ok(t().includes('Medium')&&t().includes('Mix'),'Ratings per mode');
// doubles drill
c('tab','train');c('dopen','dbl');c('dbm','one');c('dbt',16);c('dbn',5);c('dstart');ok(t().includes('D16')&&t().includes('Visit 1 of 5'),'Doubles drill on D16, 5 visits');c('dbin',2);ok(t().includes('2/3')&&t().includes('Visit 2 of 5'),'A visit counts 3 darts and moves on');c('dbin',1);c('dbundo');c('dbin',2);ok(t().includes('4/6'),'Undo puts the visit back');c('drend');ok(t().includes('67%'),'Result 67%');c('drx');
// situational cricket
c('dopen','sit');c('dstart');ok(t().includes('Situational Cricket')&&t().includes('Win it from here'),'Situational Cricket starts mid-game');
let n=0;while(!T.S.match.over&&n<3000){if(T.S.match.turn===0&&!T.S.match.over){try{const b=[...doc.querySelectorAll('[data-a=crd]')].filter(b=>!b.disabled);if(b.length){b[b.length-1].click();c('crent')}else c('crmiss')}catch(e){try{c('crmiss')}catch(_){}}}pump();n++}ok(T.S.match.over,'Situational game plays to the end vs bot ('+(T.S.match.winner===0?'won':'lost')+')');
// puzzle grading
const pz={mk:[[3,0,0,0,0,0,0],[0,0,3,0,3,0,0]],cp:[0,10]};const after={mk:[[3,0,0,0,0,0,0],[0,0,3,0,3,0,0]],cp:[20,10]};const g1=T.pzGrade(pz,after);
const after2={mk:[[3,0,3,0,3,0,0],[0,0,3,0,3,0,0]],cp:[20,10]};const g2=T.pzGrade(pz,after2);ok(g2.stars>g1.stars,'Lead + covering 18,16 grades higher ('+g2.stars+'★) than lead alone ('+g1.stars+'★); best: '+g1.best);
// session timer pauses outside the drill
c('tab','train');c('trainstart');ok(T.sessActive(),'Session drill active');c('tab','battles');ok(!T.sessActive(),'Timer inactive while in Battles');
// reset my stats keeps the account but starts the stats over
{const e=T.P.me.email;T.P.profiles[e].games=7;T.P.profiles[e].t180=2;T.P.profiles[e].r01=880;T.P.stk={n:5,d:1,fz:1,best:5};T.P.myBot={x:6};
 c('gear');c('sp','account');c('rstopen');ok(t().includes('Reset my stats'),'Reset sheet opens');
 const pin=doc.querySelector('[data-rst=pin]');pin.value='1234';pin.dispatchEvent(new w.Event('input',{bubbles:true}));c('rstgo');c('rstgo');
 setTimeout(()=>{const p=T.P.profiles[e];ok(p&&p.games===0&&p.t180===0&&!(T.P.stk&&T.P.stk.n)&&!T.P.myBot&&!!T.P.me,'Stats reset, still signed in');ok(p&&p.r01===880,'Rating kept through a reset')},50)}
// forgot PIN uses the security word
setTimeout(()=>{T.S.view='welcome';T.S.ob={step:'si',email:'x@y.com'};T.render();c('fpgo');ok(t().includes('Security word')&&t().includes('Forgot your PIN'),'Forgot PIN asks for the security word');
 c('fpword');ok(t().includes('Enter your security word'),'Forgot PIN needs the word')},80)
// account merge combines stats: totals add, bests keep the better, lists combine, ratings stay
{const cur={games:2,bestAvg:50,r01:1200,bestLeg:18,mlog:[{t:2}]},old={games:4,bestAvg:61.5,r01:900,bestLeg:15,mlog:[{t:1}],qs:{60:3},hiOut:121};T.mergeProf(cur,old);
 ok(cur.games===6&&cur.bestAvg===61.5&&cur.r01===1200&&cur.bestLeg===15&&cur.mlog.length===2&&cur.mlog[0].t===1&&cur.qs[60]===3&&cur.hiOut===121,'Merge adds totals, keeps bests and your rating')}
