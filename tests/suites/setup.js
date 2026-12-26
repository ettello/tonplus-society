// v1.19: setting up a game, the front door, and a bot's turn on the board
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const boot=(P={},ls,side)=>{const w=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){
    w.matchMedia=x=>({matches:!!side&&/landscape/.test(x),addEventListener(){},addListener(){}});if(ls)Object.keys(ls).forEach(k=>w.localStorage.setItem(k,ls[k]));else if(P)w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{'t@x.com':{games:40,wins:20,xPts:20000,xDarts:1100}},synced:1,log:[],dlog:{},accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234',me:true},'mike@x.com':{name:'Mike',no:4},'dana@x.com':{name:'Dana',no:5}},recent:['mike@x.com','dana@x.com'],me:{email:'t@x.com',name:'Tester',level:'intermediate'},seenVer:'99',survey:'sent',a2hsDone:1,crAuto:false,...P}));
    w.scrollTo=()=>{};w.scrollBy=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){},getVoices:()=>[]};w.SpeechSynthesisUtterance=function(){};w.setInterval=()=>0;const st=w.setTimeout;w.setTimeout=(f,t,...a)=>t>250?0:st(f,t,...a)}}).window;
  const doc=w.document,T=w.__T,has=(a,v)=>[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>v===undefined||b.dataset.v==String(v)),q=s=>doc.querySelector(s);
  return {w,T,doc,has,q,qa:s=>[...doc.querySelectorAll(s)],c:(a,v)=>{const b=has(a,v);if(!b)throw Error('no '+a+' '+v);b.click()},tx:()=>q('#app').textContent.replace(/\s+/g,' ')}};
// ---- the players page
let q=boot(),T=q.T;const seat=(...L)=>{const s=T.S.setup;s.mode='single';s.players=L.map(x=>x[0]);s.pbot=L.map(x=>x[1]||null);s.pemail=L.map(x=>x[2]||'');T.S.pstep=1;T.S.view='setup';T.render()},names=()=>T.S.setup.players.join();
T.H.tab('play');T.H.pgame('501');seat(['Tester',0,'t@x.com'],['Senior Manager',6]);
ok(!!q.q('.spot.bot .pfc svg')&&q.q('.spot.bot .ftx b').className==='ln','a bot has a robot for a face, and a long name in narrow letters');
ok(!q.has('pup')&&!/Throwing order/.test(q.tx()),'two players: no order to pick, the coin decides');
seat(['Tester',0,'t@x.com'],['Mike',0,'mike@x.com'],['Senior Manager',6]);ok(q.qa('[data-a=pup]').length===3&&/Throwing order/.test(q.tx()),'three players: numbers you can tap');
q.c('pup',2);ok(names()==='Tester,Senior Manager,Mike'&&T.S.setup.pbot.join()===',6,'&&T.S.setup.pemail.join()==='t@x.com,,mike@x.com','a tap moves someone up, with their level and account: '+names());
q.c('pup',0);ok(names()==='Senior Manager,Mike,Tester','a tap on the first sends them to the end');
seat(['Tester',0,'t@x.com'],['Mike'],['Dana'],['Al']);T.H.pgame('chicago');ok(T.S.setup.players.length===2&&!q.has('pup'),'Chicago is for two sides');T.H.pface('dana@x.com');ok(T.S.setup.players.length===2,'and a third face can’t join');
// ---- match settings
const sw=a=>{const b=q.has(a);return b&&b.getAttribute('role')==='switch'?b.getAttribute('aria-checked'):null};
T.H.pgame('501');seat(['Tester',0,'t@x.com'],['Mike',0,'mike@x.com']);T.H.legs('1');T.H.sheet();
ok(sw('din')==='false'&&sw('cohint')!==null&&sw('hc')==='false'&&sw('wb2')===null&&!q.has('speed'),'settings are switches: Double in, Handicap, suggestions. No bot, no bot speed');
q.c('din');ok(sw('din')==='true'&&T.S.setup.din===true,'a switch switches');q.c('din');
T.H.legs('3');ok(sw('wb2')==='false','Win by two shows up once there is a deciding leg');q.c('wb2');ok(sw('wb2')==='true','and works');q.c('wb2');T.H.legs('1');
q.c('hc');ok(q.qa('.hcrow input').length===2,'a handicap opens a start for each of you');q.c('hc');
seat(['Tester',0,'t@x.com'],['Senior Manager',6]);ok(!!q.has('speed','fast'),'with a bot in the game there is a bot speed');T.H.sheet();
// ---- a bot's turn in 501
const game=(g,pl,pb,o={})=>{T.S.match=null;const m=T.newMatch({game:g,players:pl,pbot:pb,pemail:pl.map((_,i)=>i?'':'t@x.com'),legs:1,rated:false,starter:0,...o});T.begin(m);T.S.match.pending=null;T.S.view='game';T.S.rules=false;T.render();return T.S.match};
const big=()=>q.q('.dcp.on .dcs b').textContent,say=()=>q.q('.bdt').textContent;
let m=game('501',['Tester','Senior Manager'],[null,6]);T.x01Score(m,60);T.render();
ok(/Going for T20/.test(say())&&!!q.q('.bdsv .bda')&&!q.q('.bdsv .bdd')&&big()==='501','the bot is up: what it is going for, on a board');
T.botStep();ok(q.qa('.bdd').length===1&&+big()===501-m.bt.t&&q.qa('.bbs span.in').length===1,'first dart: a dot on the board, and its score is already lower ('+big()+')');
T.botStep();T.botStep();const E=m.bt.end;ok(m.turn===1&&!!E&&q.qa('.bdd').length===3&&say().startsWith(E.t+' scored')&&!q.q('.bda'),'third dart: it stays on the board, and says what it came to: '+say());
T.botStep();ok(m.turn===0&&m.rem[1]===501-E.t&&!m.bt&&!!q.has('key','1'),'then it is your throw, and the score is right');
// close the app in the middle of its turn: nothing is lost, nothing is thrown again
for(const n of [2,3]){m=game('501',['Tester','Senior Manager'],[null,6]);for(const k of '60')T.H.key(k);T.H.key('ent');for(let i=0;i<n;i++)T.botStep();const t=m.bt.t;q.w.dispatchEvent(new q.w.Event('pagehide'));const z=boot(null,{'tps.v3':q.w.localStorage.getItem('tps.v3'),'tps.s':q.w.localStorage.getItem('tps.s')}),M=z.T.S.match;
  const same=M&&M.bt&&M.bt.t===t&&M.td.length===n&&z.qa('.bdd').length===n;for(let i=n;i<4;i++)z.T.botStep();ok(same&&M.turn===0&&(n===2||M.rem[1]===501-t)&&!M.bt,'closed after '+(n===2?'two darts':'the third dart')+' and opened again: the turn goes on where it was');z.c('undo');ok(z.T.S.match.turn===0&&z.T.S.match.rem.join()==='501,501','and Back still takes back both turns')}
// the phone on its side: the bot's score goes down dart by dart there too
{const z=boot({},null,1),t=z.T;t.H.tab('play');const M=t.newMatch({game:'501',players:['Tester','Senior Manager'],pbot:[null,6],pemail:['t@x.com',''],legs:1,rated:false,starter:0});t.begin(M);M.pending=null;t.S.view='game';t.x01Score(M,60);t.render();const S2=()=>z.qa('#side .sc')[1],n=()=>+S2().querySelector('b').textContent;ok(n()===501&&/avg/.test(S2().textContent),'on its side: the bot is up');t.botStep();t.botStep();ok(n()===501-M.bt.t&&S2().querySelector('p').textContent.split(' · ').length===2,'and you see its darts and what is left: '+n()+' '+S2().querySelector('p').textContent)}
// where the dot is drawn is what it scored
{let bad=0;const s={};for(let i=0;i<400;i++){const n=[20,19,16,8][i%4],h=T.throwAt(n,1+i%3,6,14);const r=Math.hypot(h.x,h.y),want=h.m===3?[99,107]:h.m===2&&h.n!==25?[162,170]:h.l==='DB'?[0,6.35]:h.l==='SB'?[6.35,15.9]:h.v===0?[170,999]:null;s[h.m]=1;if(want&&(r<want[0]-.1||r>want[1]+.1))bad++}ok(!bad&&s[2]&&s[3],'a treble lands in the treble ring, a double in the double ring')}
// busts and checkouts are shown before they count
{let b=0,o=0;for(let i=0;i<400&&!(b&&o);i++){m=game('501',['Tester','Senior Manager'],[null,6]);m.rem=[100,18];m.turn=1;T.render();for(let k=0;k<3&&!(m.bt&&m.bt.end);k++)T.botStep();const e=m.bt.end;
  if(e&&!e.o&&18-e.t<2&&!b){b=1;const x=say(),y=big();T.botStep();ok(/^Bust/.test(x)&&y==='Bust'&&m.rem[1]===18,'a bust says Bust, then goes back to 18')}
  if(e&&e.o&&!o){o=1;const x=say(),y=big();T.botStep();ok(/^Checked out/.test(x)&&y==='0'&&m.over,'a checkout shows the double, then ends the game')}}ok(b&&o,'both came up')}
T.S.speed='med';m=game('501',['Tester','Senior Manager'],[null,6]);m.turn=1;T.render();q.c('spdn');const s1=T.S.speed;q.c('spdn');const s2=T.S.speed;q.c('spdn');ok(s1==='fast'&&s2==='slow'&&T.S.speed==='med'&&/Medium/.test(q.has('spdn').textContent),'one Speed button goes round fast, slow, medium');
m=game('501',['Tester','Senior Manager'],[null,6]);for(const k of '60')T.H.key(k);T.H.key('ent');T.botStep();T.botStep();ok(T.S.match.turn===1&&T.S.match.rem[0]===441,'its turn');q.c('undo');ok(T.S.match.turn===0&&T.S.match.rem[0]===501&&!T.S.match.bt&&!T.S.match.td.length,'Back during its turn takes back yours, and nothing of its own stays behind');
// ---- what a decent player goes for
const A=(r,l,hot,k=70)=>{const a=T.humanAim(r,k,l,hot);return ['','S','D','T'][a.m]+a.n},bog=[159,162,163,165,166,168,169];
ok([...Array(20)].every((_,i)=>{const r=171+i;return !bog.includes(r-A(r,1).slice(1))})&&A(182,1)==='T18'&&A(182,2)==='T20','last dart in hand: a single never leaves a number with no finish');
ok(A(50,1,true)==='D25'&&A(50,1,false)!=='D25','on 50 with one dart it only takes the bull when you are about to win');
// ---- the other games
m=game('cricket',['Tester','Senior Manager'],[null,6]);m.turn=1;T.render();T.botStep();T.botStep();T.botStep();ok(m.turn===1&&m.td.length===3,'Cricket: the third dart stays up too');T.botStep();ok(m.turn===0&&!m.td.length,'then it is your turn');
m=game('killer',['Tester','Senior Manager'],[null,6]);m.turn=1;T.render();ok(q.q('.bdt').textContent.includes('D'+m.num[1])&&!!q.q('.bda'),'Killer: it goes for its own double first');m.kil[1]=true;T.render();ok(q.q('.bdt').textContent.includes('D'+m.num[0]),'then for yours');
m=game('bobs',['Tester','Senior Manager'],[null,6]);m.turn=1;T.render();ok(/D1$/.test(q.q('.bdt b').textContent),'Bob’s 27: the double of the round');for(let i=0;i<4;i++)T.botStep();ok(m.turn===0,'and the turn passes');
T.S.match=null;T.S.ccs={rounds:5,type:'3',mode:'battle',who:'bot',opp:''};T.S.view='battles';T.H.ccgo();{const c=T.S.cc;c.nums[0]=121;c.turn=1;T.render();ok(!!q.q('.bbc .bdsv .bda')&&/121/.test(q.q('.bbc').textContent),'Checkout Battles: the same board on its turn');T.ccbStep(c);ok(q.qa('.bbc .bdd').length===1&&c.bt.d.length===1,'and its darts on it')}
// ---- how to play: a picture of the board for people who are new to it
T.S.cc=null;m=game('501',['Tester','Mike'],[null,null]);T.H.rules();ok(!q.q('.bdk')&&!!q.q('.sheet'),'regulars get the rules');T.H.rulesx();
q=boot({me:{email:'t@x.com',name:'Tester',level:'new'},profiles:{}});T=q.T;q.c('quickbot');T.S.rules=true;T.render();ok(q.qa('.bdk li').length===3&&!!q.q('.bdk .bdsv')&&/Let's play/.test(q.q('.sheet .btn').textContent),'new players see the rings and what they are worth');
q.c('rulesx');ok(!!q.q('.wtip'),'then the first tip');q.c('coachx');ok(/Tip 2 of 3/.test(q.tx()),'a tap reads on');q.c('pdmiss');for(let i=0;i<4;i++)T.botStep();ok(T.S.match.turn===0&&/Tip 2 of 3 Missed the board\?/.test(q.tx())&&!T.P.seenWalk,'and it waits through the bot’s turn');
// ---- the front door
q=boot(null);T=q.T;const depth=()=>T.bkDepth(),D=[depth()];q.c('objoin');D.push(depth());q.c('obhi');q.c('obsi');D.push(depth());q.c('fpgo');D.push(depth());ok(D.join()==='0,1,1,2','one step back at a time: '+D);
q.c('obsi');q.c('obhi');ok(!!q.q('.obart .bdsv')&&q.q('.obw .btn').dataset.a==='objoin','new here: Join free comes first');
T.P.devOf='t@x.com';T.render();ok(q.q('.obw .btn').dataset.a==='obsi'&&/New here\? Join free/.test(q.tx()),'somebody signed out here: Sign in comes first');
q.c('obguest');T.H.objoinguest();ok(!q.has('obguest')&&q.q('.pgb').dataset.a==='obback','a guest who looks at joining can go straight back');q.c('obsi');ok(q.q('.pgb').dataset.a==='objoin'&&depth()===2,'also from Sign in');q.c('objoin');q.c('obback');ok(T.S.view!=='welcome','and is where they were');
process.exit(0);
