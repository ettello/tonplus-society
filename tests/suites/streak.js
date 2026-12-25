process.env.TZ='America/New_York';const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
let now=new Date(2027,2,1,20,0).getTime();const D=864e5; // 8pm New York; crosses the clock change on Mar 14
const boot=st=>{const w=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.Date.now=()=>now;w.localStorage.setItem('tps.v3',st);w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setInterval=()=>0}}).window;return {w,T:w.__T,doc:w.document}};
let a=boot(JSON.stringify({profiles:{'t@x.com':{games:9,mlog:[]}},log:[],survey:'sent',dlog:{},accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234',me:true}},me:{email:'t@x.com',name:'Tester',level:'intermediate'},seenVer:'9'})),T=a.T;
const set=(k,p)=>{T.P.dtk={d:T.dayNo(),k,p:p||null}},play=(t)=>T.P.profiles['t@x.com'].mlog.push({t:t||now,k:'x01',w:1,pts:100,darts:9,opp:['bot']}),day=(done=1)=>{set('match');T.render();if(done){play();T.render()}},home=()=>{T.S.view='home';T.render();return a.doc.querySelector('.home .llist').textContent},next=(n=1)=>{const d=new Date(now);d.setDate(d.getDate()+n);now=d.getTime()};
ok(T.stNow().n===0&&/Today's task/.test(home())&&!a.doc.querySelector('.hsd'),'starts at 0, with no zero on show');
set('match');T.render();ok(T.stNow().n===0,'opening the app is not enough');play();T.S.view='train';T.render();ok(T.stNow().n===1&&/1Day streak/.test(a.doc.body.textContent),"finishing Today's task counts, on any screen");T.render();play();T.render();ok(T.stNow().n===1,'only once a day');ok(/Done for today.*1day$/.test(home().replace(/\s+/g,' ')),'Home shows it');
now+=5*3600e3;ok(T.dayNo()===T.P.stk.d,'1am is still the same day');now+=4*3600e3;ok(T.dayNo()===T.P.stk.d+1,'5am is a new day');now-=9*3600e3;
for(let i=2;i<=7;i++){next();day()}ok(T.stNow().n===7&&T.stNow().fz===1,'7 days in a row earns a freeze');
next(2);home();ok(T.stNow().n===7&&T.stNow().cov&&/freeze saved your streak/.test(home()),'missed a day: the freeze holds it');day();ok(T.stNow().n===8&&T.stNow().fz===0,'and it carries on, freeze used');
next(3);ok(T.stNow().n===0,'missed days with no freeze: back to 0');day();ok(T.stNow().n===1&&T.stNow().best===8,'starts again at 1, best is kept');
for(let i=0;i<30;i++){next();day()}ok(T.stNow().n===31&&T.stNow().fz===2,'a month in a row, across the clock change, never more than 2 freezes: '+T.stNow().n);
// a match that lands the next day from the bar iPad
next();set('match');T.render();const late=now;next();T.P.dtk=null;set('sess',{d:T.dayNo()-1,k:'match'});play(late);T.render();ok(T.stNow().n===32,"yesterday's match landing late still counts");T.P.taskDone=T.dayNo();T.render();ok(T.stNow().n===33&&T.stNow().fz===2,'and today adds on top, no freeze used');
// real actions
next();T.P.dtk={d:T.dayNo(),k:'sess'};T.S.sess={keys:['loose'],mins:[10],i:0,end:now+1};T.H.sessnext();ok(T.stNow().n===34,'finishing a real training session counts');
next();T.P.dtk={d:T.dayNo(),k:'d:take'};T.H.drgo('take');for(let i=0;i<20&&!T.S.dr.over;i++){now+=1000;T.H.tkin(9)}ok(T.stNow().n===35,'finishing the named drill counts');
const b=boot(a.w.localStorage.getItem('tps.v3'));ok(b.T.stNow().n===35,'still there after closing the app');
T.H.tab('home');a.doc.querySelector('[data-a=stinfo]').click();ok(/35 days/.test(a.doc.querySelector('.bpop').textContent)&&/4am/.test(a.doc.querySelector('.bpop').textContent),'tapping the streak explains it');T.H.bdinfox();
process.exit(0);
