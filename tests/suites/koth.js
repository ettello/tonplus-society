const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');const timers=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const d=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234'}},me:{email:'t@x.com',name:'Tester',level:'intermediate'}}));w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setTimeout=f=>{timers.push(f);return 1};w.setInterval=()=>0}});
const w=d.window,doc=w.document,T=w.__T;const c=(a,v,m)=>{const b=[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>(v===undefined||b.dataset.v==String(v))&&(m===undefined||b.dataset.m==String(m)));if(!b)throw Error('no '+a+' '+v);b.click()};
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const t=()=>doc.querySelector('#app').textContent.replace(/\s+/g,' ');const pump=()=>{let n=0;while(timers.length&&n<50000){const f=timers.shift();typeof f==='function'&&f();n++}};

// King of the Hill
T.begin(T.newMatch({game:'koth',players:['Ann','Bea','Cal'],pbot:[null,null,null],pemail:['','',''],kst:301,kpts:2,legs:1}));T.render();
let m=T.S.match;
ok(m.pending==='koth'&&/first King/.test(t()),'koth: starts with the bull-off for the first King');
c('kking',1);m=T.S.match;
ok(m.koth.king===1&&m.players[0]==='Bea'&&m.players[1]==='Ann & Cal','koth: Bea is King, Ann & Cal team up');
ok(m.rem[0]===401&&m.rem[1]===301,'koth: King starts 100 higher (401 v 301)');
const order=[];for(let k=0;k<4;k++){order.push(m.members[m.turn][m.mi[m.turn]]);T.x01Score(m,0)}
ok(order.join(',')==='Bea,Ann,Bea,Cal','koth: order is King, A, King, B ('+order.join(',')+')');
// King checks out -> point, keeps hill
m.rem[0]=40;m.turn=0;const legsBefore=m.legNo;
// simulate a checkout via engine
T.x01Out(T.S.match,40,1,1);m=T.S.match;
ok(m.koth.pts[1]===1&&m.koth.king===1&&m.legNo===legsBefore+1&&!m.pending,'koth: King wins leg, gets a point and stays King');
ok(m.rem[0]===401&&m.turn===0,'koth: new leg, King throws first on 401');
// Challengers win -> pick from the two challengers
T.x01Score(m,0);m.rem[1]=32;T.x01Out(T.S.match,32,1,1);m=T.S.match;T.render();
ok(m.pending==='koth'&&m.koth.from.join()==='0,2'&&/takes the hill/.test(t()),'koth: Challengers win, Ann and Cal shoot for the bull');
c('kking',2);m=T.S.match;
ok(m.players[0]==='Cal'&&m.players[1]==='Ann & Bea'&&m.koth.pts[1]===1,'koth: Cal is the new King, Bea joins Ann, points kept');
// replay (edit/undo path) gives the same state
const r=T.rebuild(T.S.match);
ok(r.koth.king===2&&r.koth.pts[1]===1&&r.players[1]==='Ann & Bea'&&r.rem[0]===m.rem[0],'koth: replaying the turns rebuilds the same game '+JSON.stringify([r.koth.king,r.koth.pts,r.players,r.rem,m.rem,r.pending]));
// Cal wins two legs -> match over
m.turn=0;m.rem[0]=50;T.x01Out(T.S.match,50,1,1);m=T.S.match;m.turn=0;m.rem[0]=50;T.x01Out(T.S.match,50,1,1);m=T.S.match;
ok(m.over&&m.winner===0&&m.koth.pts[2]===2&&/Cal 2/.test(m.note),'koth: first to 2 points wins ('+m.note+')');
ok(m.rated===false,'koth: always casual');
