const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
let off=0;const real=Date.now;const boot=(ml,extra={},level='intermediate')=>{const w=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.Date.now=()=>real()+off;w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{'t@x.com':{mlog:ml,games:ml.length}},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234',me:true}},me:{email:'t@x.com',name:'Tester',level},seenVer:'9',...extra}));w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setInterval=()=>0}}).window;return {w,T:w.__T,doc:w.document,tx:()=>w.document.querySelector('#app').textContent}};
const D=864e5,ago=d=>real()-d*D,x01=(n,avg,o={})=>[...Array(n)].map((_,i)=>({t:ago(3+i*.1),k:'x01',w:i%2,pts:avg*10,darts:30,dAt:0,dHit:0,opp:['bot'],...o})),cr=(n,mpr,o={})=>[...Array(n)].map((_,i)=>({t:ago(3+i*.1),k:'cricket',w:i%2,marks:mpr*20,cd:60,opp:['bot'],...o}));
// nobody known yet
let a=boot([]),c=a.T.weakSpots();ok(!c.weak.length&&/Play a few games/.test(c.why)&&a.T.plan().length===3,'no games yet: no made-up weakness, still a session');
// each weakness is found, with the numbers behind it
a=boot(x01(10,50,{dAt:6,dHit:0}));c=a.T.weakSpots();ok(c.area==='doubles'&&/0 of 60 darts at doubles/.test(c.why),'poor doubles: '+c.why);
a=boot(x01(10,50,{dAt:6,dHit:1}));c=a.T.weakSpots();ok(!c.weak.length,'normal doubles for that average: nothing flagged');
a=boot(x01(10,20,{dAt:6,dHit:.4}));ok(!a.T.weakSpots().weak.length,"a beginner is not told off for a beginner's doubles");
a=boot([...x01(6,55),...cr(6,1.3)]);c=a.T.weakSpots();ok(c.area==='cricket'&&/1\.30 MPR/.test(c.why)&&a.T.plan().some(p=>['gate','pz','sit'].includes(p[3])),'Cricket behind 01: '+c.why);
a=boot([...x01(6,35),...cr(6,2.4)]);c=a.T.weakSpots();ok(c.area==='scoring'&&a.T.plan().some(p=>p[3]==='treble'),'01 behind Cricket: '+c.why);
a=boot(x01(10,55),{tk:{lv:60,n:30,hit:12,darts:90,top:80}});c=a.T.weakSpots();ok(c.area==='finishing','low takeout level: '+c.why);
a=boot(x01(10,55),{dlog:{cc:[{t:ago(2),v:5,lab:'1/20 · avg 2.0 darts',ty:'easy'}]}});ok(a.T.weakSpots().area==='finishing','weak at Checkout Challenge');
a=boot(x01(10,50),{dlog:{treble:[{t:ago(2),v:6,lab:'T20 · 4 of 66 darts'}]}});ok(a.T.weakSpots().area==='scoring','few trebles');
a=boot(x01(2,50,{dAt:3}));ok(!a.T.weakSpots().weak.length,'too few darts to judge: says nothing');
// habits
a=boot(x01(12,50));ok(a.T.weakSpots().rows.pop().a==='cricket'&&!a.T.picks().slice(0,6).some(p=>['gate','pz','sit'].includes(p.k)),'never plays Cricket: no Cricket drills pushed');
a=boot(cr(12,2));ok(a.T.weakSpots().area==='cricket','only plays Cricket: leans to Cricket');
a=boot(x01(10,50,{dAt:6}),{dlog:{dbl:[{t:real()-3600e3,v:0,lab:'0/30 · cycle'}]}});ok(a.T.picks()[0].k!=='dbl','the drill you just did is not the one suggested next');
a=boot(x01(6,50,{opp:['b@x.com','c@x.com']}));ok(a.T.picks().slice(0,4).some(p=>['koth','killer'].includes(p.k)),'often three players: suggests a three-player game');
a=boot(x01(6,50));ok(!a.T.picks().slice(0,6).some(p=>['koth','killer'].includes(p.k)),'always alone: does not');
// weakest double opens ready to go
a=boot(x01(10,50),{dst:{20:[6,30],16:[0,30],8:[7,30],10:[5,24]},dlog:{}});const p=a.T.picks()[0];ok(p.k==='dbl'&&p.tgt===16&&/D16 is your weakest double: 0 of 30/.test(p.why),p.why);
a.T.S.view='train';for(let i=0;i<60;i++){a.T.S.tryN=i;a.T.render();if(/Doubles practice · D16/.test(a.doc.querySelector('.tryc').textContent))break}a.doc.querySelector('[data-a=trygo]').click();ok(a.T.S.dsheet==='dbl'&&a.T.S.dbs.tgt===16&&a.T.S.dbs.mode==='one','and tapping it sets the drill to D16');
// new to darts
a=boot([],{},'new');ok(!a.T.picks().some(p=>p.k==='take')&&!a.T.picks().some(p=>p.k==='bobs'),'new to darts: 9-dart takeout is never suggested');
// screens
a=boot(x01(10,50,{dAt:6}));a.T.H.tab('train');a.T.H.tadj();ok(/Doubles focus/.test(a.tx())&&/0 of 60 darts at doubles/.test(a.tx())&&a.doc.querySelector('[data-a=tfocus][data-v=auto]').getAttribute('aria-pressed')==='true','Change says what it picked and why');a.doc.querySelector('[data-a=tfocus][data-v=cricket]').click();ok(/Cricket focus/.test(a.tx())&&!a.doc.querySelector('.twhy'),'you can still choose your own focus');a.doc.querySelector('[data-a=tfocus][data-v=auto]').click();ok(/Doubles focus/.test(a.tx()),'and go back to Picked for you');
a.T.S.view='recap';a.T.render();ok(/One thing to work on.*0 of 60 darts at doubles.*Try /.test(a.tx()),'weekly recap uses it too');
// today's task ticks itself off and stays the same all day
let seen=new Set(),bad=0;for(let i=0;i<14;i++){off=i*D;a=boot(x01(10,50,{dAt:6,t:real()+off-2*D}));const t=a.T.dayTask();seen.add(t.k);if(t.done)bad++;const m=a.T.P.profiles['t@x.com'].mlog,now=real()+off;m.push({t:now,k:'x01',w:1,pts:1,darts:3,opp:['bot']});(a.T.P.cc??={}).lastB=now;a.T.P.taskDone=a.T.dayNo();const DL=a.T.P.dlog??={};['dbl','atd','bobs','gate','treble','nine','cc','take','ladder','sit'].forEach(k=>(DL[k]??=[]).push({t:now,v:1,lab:''}));for(let q=0;q<3;q++)(DL.pz??=[]).push({t:now,v:1,lab:'Win ★'});const u=a.T.dayTask();if(!u.done||u.k!==t.k)bad++}off=0;ok(!bad&&seen.size>=4&&!seen.has('pz'),"today's task varies, ticks off when done, and skips Cricket for a 01 player: "+[...seen].join(' '));
process.exit(0);
