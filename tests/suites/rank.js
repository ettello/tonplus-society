// Club rank: it has to match how well someone really plays, lead with recent form, and fade slowly.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
let clock=Date.now();const D=864e5;
const boot=(prof={},extra={})=>{const w=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.Date.now=()=>clock;w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{'t@x.com':{games:(prof.mlog||[]).length,...prof}},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234',me:true}},me:{email:'t@x.com',name:'Tester',level:'intermediate'},seenVer:'99',...extra}));w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.setInterval=()=>0}}).window,T=w.__T,doc=w.document;return {w,T,doc,tx:()=>doc.querySelector('#app').textContent,c:(a,v)=>{T.H[a](v)}}};
const G=(n,avg,d0=1,step=1)=>[...Array(n)].map((_,i)=>({t:clock-D*(d0+(n-1-i)*step),k:'x01',w:i%2,pts:avg*15,darts:45,opp:['b@x.com']})),C=(n,mpr,d0=1)=>[...Array(n)].map((_,i)=>({t:clock-D*(d0+n-1-i),k:'cricket',w:i%2,marks:mpr*15,cd:45,opp:['b@x.com']}));
const sk=(ml,p={},ex={})=>boot({mlog:ml.sort((a,b)=>a.t-b.t),...p},ex).T.skillOf('t@x.com');
let {T}=boot();
ok(Object.values(T.SKM).every(k=>k.t.length===11&&k.t.every((x,i)=>!i||(k.lo?x<k.t[i-1]:x>k.t[i-1]))),'every medal scale runs one way');
// accuracy
for(const a of [28,42,55,66,82,96])ok(Math.abs(sk(G(40,a)).a-a)<.6,`averages only: a ${a} player reads ${sk(G(40,a)).a.toFixed(1)}`);
ok([25,46,61,76,91].map(a=>T.rkAt(a)).join()==='1,2,3,4,5','five ranks at 45, 60, 75 and 90');
// medals of a simulated level-6 (50.9) and level-9 (77.8) player must agree with their average
for(const [l,a] of [[4,38.2],[6,50.9],[9,77.8]]){const v=k=>T.SKM[k].t[l],s=sk(G(40,a),{bestAvg:v('avg'),leg5:v('leg'),hiMpr:v('mpr'),hiOut:v('out'),bob27:Math.max(0,v('bob'))},{atd:v('atd'),dlog:{treble:[{t:clock-D,v:v('treb')}],dbl:[{t:clock-D,v:v('dbls')}]}});ok(Math.abs(s.med-a)<2&&Math.abs(s.a-a)<1.5,`medals agree with the player: ${a} reads ${s.med.toFixed(1)}, all in ${s.a.toFixed(1)}`)}
// bots: the same player in 01 and Cricket lands in the same place
for(const [a,m,l] of [[38.2,1.31,4],[58.7,2.07,7],[77.8,2.78,9]]){const x=sk(C(30,m),{hiMpr:T.SKM.mpr.t[l]}).a;ok(Math.abs(x-a)<1.5,`Cricket only: ${m} MPR reads ${x.toFixed(1)}`)}
{const s=sk([...G(20,60),...C(20,1.31)]);ok(s.a>45&&s.a<54,'strong at 01, weak at Cricket: in between, '+s.a.toFixed(1));const q=sk([...G(20,60),...C(3,1.31,400)]);ok(q.a>56,'three old Cricket games barely count: '+q.a.toFixed(1))}
// form
{const up=sk([...G(60,45,15),...G(12,60)]).a,dn=sk([...G(60,60,15),...G(12,45)]).a,one=sk([...G(60,45,3),...G(1,85)]).a;ok(up>50&&up<56,'twelve hot games move you a lot: 45 to '+up.toFixed(1));ok(dn<55&&dn>49,'and a slump shows: 60 to '+dn.toFixed(1));ok(one<49,'one hot night does not: '+one.toFixed(1))}
// a grinder is not a Captain
{const s=sk(G(300,38,0,.3),{games:9000,wins:4000,t100:9000,t180:40,legsWon:9000,xDarts:9e5,bestAvg:58,leg5:20,hiOut:110});ok(T.rkAt(s.a)===1||s.a<46,'thousands of games at 38 is still about 38: '+s.a.toFixed(1))}
// fading
const r=(n,off)=>T.skRust([...Array(n)].map((_,i)=>clock-D*(off+n-i)),clock);ok(r(20,10)===0,'ten days off costs nothing');ok(Math.abs(r(20,28)-2)<.2,'four weeks off costs 2 points');ok(r(20,400)===15,'never more than 15');
{const L=[...Array(20)].map((_,i)=>clock-D*(90+i)).reverse(),b=T.skRust(L,clock),c=T.skRust([...L,clock-3e5,clock-2e5,clock-1e5,clock-5e4],clock);ok(b>10&&c<b*.3,`four matches bring most of it back: ${b.toFixed(1)} to ${c.toFixed(1)}`)}
ok(T.rkHold(59,3)===3&&T.rkHold(58,3)===2&&T.rkHold(59,2)===2&&T.rkHold(40,4)===1,'you keep a rank until you are clearly under it');
// guest until five matches
ok(sk(G(4,80)).k===0&&sk(G(5,80)).k===4&&sk(G(9,20)).k===1,'no rank before five matches, then at least Member');
// in the app
let q=boot({mlog:G(20,58)});ok(q.T.P.ach.rk===2&&!q.doc.querySelector('.rankup'),'the first count is quiet');
q.T.H.tab('home');ok(/Regular · ?2 points to Captain|Regular ?2 points to Captain/.test(q.doc.querySelector('.hline').textContent)&&q.doc.querySelector('.hhead').contains(q.doc.querySelector('.hline')),'Home says where you stand, right under your name');q.T.H.tab('profile');ok(/Playing like a 58 average/.test(q.tx()),'You says how you are playing');q.T.H.tab('home');
q.c('rankhelp','r');const sh=()=>q.doc.body.textContent;ok(/Recent games/.test(sh())&&/60 average/.test(sh()),'and why');q.c('rkhx');
q.T.H.view('setup');q.T.S.pstep=1;q.T.S.setup.players=['Guest 1','Guest 2'];q.T.S.setup.pemail=['',''];q.T.render();ok(/You · Regular/.test(q.tx()),'your rank shows when picking players');
// a real rated match: end screen, rank up, unlock
{const X=q.T,p=X.P.profiles['t@x.com'],m=X.newMatch({game:'501',players:['Tester','Bea'],pbot:[null,null],pemail:['t@x.com','b@x.com'],legs:1,rated:true});m.pending=null;X.S.match=m;X.S.view='game';p.r01=1400;p.r01pl={g:5};X.P.profiles['b@x.com']={games:9,r01:1400,r01pl:{g:5}};
 for(let i=0;i<3;i++){m.turn=0;X.x01Score(m,180>m.rem[0]-2?140:i<2?180:101);m.turn=1;X.x01Score(m,60)}m.turn=0;const left=m.rem[0];X.x01Out(m,left,3,1);X.render();
 ok(m.over&&m.rchg&&/01 rating/.test(q.tx()),'a rated match reaches the end screen');ok(/Your club rank/.test(q.tx())&&q.doc.querySelector('.ern'),'which shows your rank');
 const el=q.doc.querySelector('.rankup');ok(X.P.ach.rk===3&&el&&/made you a\s*Captain/.test(el.textContent)&&/Check/.test(el.textContent)&&/Share my new card/.test(el.textContent),'a new rank gets the big moment and an unlock: '+X.skillOf('t@x.com').a.toFixed(1));X.H.rankok();X.render();ok(!q.doc.querySelector('.rankup'),'once');
 X.H.view('profile');ok(q.doc.querySelector('.pcard.pc-captain.tm2'),'the new style goes on the card');X.H.bdopen();ok(q.doc.querySelectorAll('.trb:disabled').length===2,'higher styles stay locked');X.H.trim(1);ok(X.trIx()===1&&X.pubBlob().tm===1&&X.pubBlob().rk===3,'pick one, friends see it');X.H.trim(4);ok(X.trIx()===1,'locked ones cannot be picked');X.H.bdclose()}
// away for months: drops quietly, keeps the unlock, comes back without the fuss
{const X=q.T;clock+=110*D;X.H.view('home');ok(X.P.ach.rk===2&&!q.doc.querySelector('.rankup')&&X.P.ach.mx===3,'months away: Captain fades to Regular, styles stay');ok(/points lost to time away/.test(q.tx()),'and it says why')}
// placements still show
{const p=boot({mlog:G(6,50)}),X=p.T,m=X.newMatch({game:'501',players:['Tester','Bea'],pbot:[null,null],pemail:['t@x.com','b@x.com'],legs:1,rated:true});m.pending=null;X.S.match=m;X.S.view='game';m.rem[0]=40;X.x01Out(m,40,1,1);X.render();ok(m.over&&/Your rating appears after 5 rated games/.test(p.tx()),'placement games reach the end screen too')}
process.exit(0);
