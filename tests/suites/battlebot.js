// Checkout Battles against a bot that really throws, and picking who you play by tapping a face
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const now=Date.now(),X=n=>[...Array(n)].map((_,i)=>({t:now-(n-i)*36e5,k:'x01',w:i%2,pts:501,darts:27,opp:['a@x.com']})),wait=ms=>new Promise(r=>setTimeout(r,ms));
const boot=(P={},timers=false)=>{const w=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{'t@x.com':{games:40,wins:20,mlog:X(20)}},log:[],dlog:{},accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234',me:true},'a@x.com':{name:'Amy',no:5,remote:1}},recent:['a@x.com'],me:{email:'t@x.com',name:'Tester',level:'intermediate'},seenVer:'99',survey:'sent',a2hsDone:1,...P}));
    w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){},getVoices:()=>[]};w.SpeechSynthesisUtterance=function(){};if(!timers)w.setTimeout=()=>1}}).window;
  const doc=w.document,T=w.__T,has=(a,v)=>[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>v===undefined||b.dataset.v==String(v)),c=(a,v)=>{const b=has(a,v);if(!b)throw Error('no '+a+' '+v);b.click()},C=()=>T.S.cc;
  const bot=()=>{let n=0;while(C()&&T.ccbTurn(C())&&n++<60)T.ccbStep(C());return n};return {w,doc,T,has,c,C,bot,tx:()=>doc.querySelector('#app').textContent}};
(async()=>{
let q=boot(),{T,c,has,C,bot,tx}=q;T.S.view='battles';T.render();c('bsheet');
ok(has('ccopp','bot').getAttribute('aria-pressed')==='true'&&/Just for fun, not rated/.test(tx()),'a bot at your level is ready to go');ok(!!has('ccopp','a@x.com')&&!!has('ccopp','guest')&&!q.doc.querySelector('[data-cc=opp]'),'or tap a face');
c('ccopp','guest');ok(!!q.doc.querySelector('[data-cc=opp][type=text]')&&/Counts toward your battle rating/.test(tx()),'a guest gets a name');c('ccopp','a@x.com');ok(T.S.ccs.opp==='Amy'&&!q.doc.querySelector('[data-cc=opp]'),'a friend needs no typing');
T.P.ccCh=false;c('ccr',3);c('cct','easy');c('ccgo');ok(C().players[1]==='Amy'&&C().bot==null,'a battle with Amy');for(let i=0;i<3;i++){C().nums[C().i]=40;T.H.ccin(1);ok(!T.ccbTurn(C())&&!!has('ccin','0'),'  you score her turns yourself '+(i+1));T.H.ccin(0)}
ok(C().over&&T.P.cc.rating!==undefined&&T.P.cc.battle.w===1&&!!C().rd,'against people it is rated, as before');const r0=T.P.cc.rating;
// ---- the bot
T.S.cc=null;T.S.view='battles';T.render();c('bsheet');c('ccopp','bot');c('ccgo');ok(typeof C().bot==='number'&&C().players[1]&&C().players[1]!=='Player 2','a battle with '+C().players[1]+' (level '+C().bot+')');
C().nums[0]=40;T.render();ok(!!has('ccin','1')&&!q.doc.querySelector('.ccbp'),'you throw first');T.H.ccin(1);ok(T.ccbTurn(C())&&!has('ccin')&&!!q.doc.querySelector('.ccbp')&&!has('cchint'),'then it is up, and there is nothing for you to tap in');
T.ccbStep(C());ok(C().bt.d.length===1&&q.doc.querySelectorAll('.ccbp .in,.ccbp .ok').length>=1&&!/Dart 1/.test(q.doc.querySelector('.ccbp').textContent),'its darts land one at a time');bot();ok(C().i===1&&C().turn===0&&C().res[1].length===1&&[0,1,2,3].includes(C().res[1][0])&&!C().bt,'its turn goes in by itself');
ok(C().res[1][0]===1||/\+1/.test(q.doc.querySelector('.ccsb').textContent),'the round\'s winner gets a +1');
c('ccundo');ok(C().i===0&&C().turn===0&&C().res[0].length===0&&C().res[1].length===0,'Undo takes back your turn and its turn together');
T.H.ccin(2);T.ccbStep(C());c('ccundo');ok(C().turn===0&&!C().bt&&C().res[0].length===0,'even while it is still throwing');
let n=0;while(!C().over&&n++<200){C().nums[C().i]=40;T.H.ccin(1);bot()}ok(C().over&&C().res[0].length===C().res[1].length,'played to the end');
ok(T.P.cc.rating===r0&&T.P.cc.battle.w===1&&T.P.cc.battle.l===0&&!C().rd&&/just for fun, not rated/.test(tx()),'not rated, not in your record');ok(T.P.cc.lastB>now-1e3&&T.P.tried.battle===1,'it still counts for today\'s task');
c('ccgo');ok(typeof C().bot==='number'&&C().i===0,'Go again: the bot again');
// ---- never a finish that can't happen, and it plays like its level
{const run=(lv,num,N)=>{let hit=0,bad=0;const lo=T.minOut(num).length;for(let i=0;i<N;i++){const b={t:0,d:[],e:null};while(b.e==null&&b.d.length<9)T.ccbDart(b,num,null,lv);if(b.e)hit++;if(b.e&&b.e<lo||b.d.length>3||b.e==null)bad++}return [hit/N,bad]};
 const L=[1,3,5,7,9],a=L.map(l=>run(l,40,3000)),b=L.map(l=>run(l,81,3000)),d=run(9,170,3000);ok([...a,...b,d].every(x=>!x[1]),'every result is possible');const up=z=>z.every((x,i)=>!i||x[0]>z[i-1][0]);ok(up(a)&&up(b),'better bots finish more: 40 left '+a.map(x=>Math.round(x[0]*100)+'%').join(' ')+', 81 left '+b.map(x=>Math.round(x[0]*100)+'%').join(' '));ok(d[0]>0&&d[0]<.05,'170 stays rare ('+(d[0]*100).toFixed(1)+'% at level 9)')}
// ---- challenge rounds
q=boot();({T,c,has,C,bot,tx}=q);const B=(res,o={})=>{T.S.ccs={rounds:0,type:'mix',mode:'battle',who:'bot',opp:''};T.S.view='battles';T.H.ccgo();Object.assign(C(),{res,nums:[...res[0].map(()=>40),'D16'],i:res[0].length,turn:0,...o});T.render();return C()};
let x=B([[1,0],[0,0]]);ok(!!has('chbhit','1')&&!T.ccbTurn(x),'challenge round: you throw first');T.H.chbhit(0);ok(T.ccbTurn(x)&&!has('chbhit')&&!!q.doc.querySelector('.ccbp'),'then the bot throws at the same double');bot();ok(!x.over&&(x.chb||x.i===3),'and it goes back and forth');
x=B([[0,0],[0,0]]);T.H.chbhit(0);x.bt={t:0,d:[{l:'D16',h:true}],e:1};T.ccbStep(x);ok(x.chb.won===1&&/It takes the point/.test(tx())&&!has('chbmove'),'it hits: it takes the point, you have nothing to decide');T.ccbStep(x);ok(T.ccStats(x,1).won===1&&x.i===3,'and the point is on the board');
x=B([[1,1,1],[0,0,0]]);T.H.chbhit(0);x.bt={t:0,d:[{l:'D16',h:true}],e:1};T.ccbStep(x);ok(/double or nothing/.test(tx()),'two or more behind it gambles');T.ccbStep(x);ok(x.chb&&x.chb.st===1&&x.chb.turn===0,'and you get the first throw at the new double');
x=B([[0,0],[0,0]]);T.H.chbhit(1);bot();ok(x.chb&&(x.chb.won===0||x.chb.turn===0)||x.i===3,'you hit: it gets its last chance');if(x.chb&&x.chb.won===0){ok(!!has('chbmove')&&!!has('chbdon'),'your point: your call');T.H.chbdon();ok(T.ccbTurn(x),'double or nothing: the bot throws first');bot()}
c('ccundo');ok(!T.ccbTurn(C()),'Undo in a challenge round never leaves you waiting on the bot');T.H.ccend();ok(C()===null||C().over,'End works at any time');
// ---- by itself, with real timers, and after closing the app
q=boot({},true);T=q.T;T.S.speed='fast';T.P.ccCh=false;T.S.ccs={rounds:3,type:'easy',mode:'battle',who:'bot',opp:''};T.S.view='battles';T.H.ccgo();T.H.ccin(0);await wait(2600);ok(T.S.cc.i===1&&T.S.cc.turn===0,'nobody has to press anything');
T.H.ccin(0);T.H.tab('home');const at=JSON.stringify([T.S.cc&&T.S.cc.i,T.S.cc&&T.S.cc.res]);await wait(1500);ok(JSON.stringify([T.S.cc&&T.S.cc.i,T.S.cc&&T.S.cc.res])===at,'on another page it waits for you');
process.exit(0)})().catch(e=>{console.log('CRASH',e.stack);process.exit(1)});
