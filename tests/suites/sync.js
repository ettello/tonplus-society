// Saving, sharing and signing out: the places where stats could get lost or mixed up.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// srv(name, args) answers a database call; return 'offline' to drop the connection
const boot=(P,srv=()=>null,lag=0)=>{const calls=[],w=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify(P));w.scrollTo=()=>{};w.setInterval=()=>0;w.Element.prototype.scrollIntoView=()=>{};
  w.fetch=(u,o)=>{const n=String(u).split('/').pop(),a=o&&o.body?JSON.parse(o.body):{};return wait(lag).then(()=>{if(n==='config')return {ok:true,json:async()=>({url:'https://s',key:'k'})};const r=srv(n,a);if(r==='offline')throw Error('net');calls.push([n,a]);return {ok:true,status:200,text:async()=>JSON.stringify(r===undefined?null:r)}})}}}).window;return {w,T:w.__T,calls,n:()=>calls.map(c=>c[0])}};
const me=(x={},p={})=>({profiles:{'t@x.com':{games:3,...p}},log:[],accounts:{'t@x.com':{name:'Tester',no:3,me:true}},me:{email:'t@x.com',name:'Tester',level:'intermediate'},synced:1,seenVer:'99',survey:1,...x});
const base=n=>n==='me'?{email:'t@x.com'}:n==='pull_events'?[]:n==='save_me'?true:null;
(async()=>{let q=boot(me()),T=q.T;
 // what another device sends about your match
 const phone=()=>({games:50,bestLeg:14,leg5:14,bob27:300,hiOut:120,r01n:40}),d=T.statDelta({games:0},{games:1,bestLeg:25,leg5:25,bob27:50,hiOut:60,r01n:1});let p=phone();T.applyEvent(p,d);
 ok(p.games===51&&p.bestLeg===14&&p.leg5===14&&p.bob27===300&&p.hiOut===120&&p.r01n===41,'a match on another device adds up and never lowers a record: '+JSON.stringify(p));
 T.applyEvent(p,T.negate(d));ok(p.games===50&&p.bestLeg===14&&p.hiOut===120&&p.bob27===300,'deleting it leaves your records alone');
 p={games:5};const z=T.statDelta({games:0},{games:1,bestLeg:19,hiOut:81});T.applyEvent(p,z);ok(p.bestLeg===19&&p.hiOut===81,'first records arrive');T.applyEvent(p,T.negate(z));ok(p.bestLeg==null&&!p.hiOut,'and go with the match that set them');
 p={games:9,hiOut:81,bestLeg:19};const y=T.statDelta({hiOut:81,bestLeg:19,games:9},{hiOut:140,bestLeg:15,games:10});T.applyEvent(p,y);T.applyEvent(p,T.negate(y));ok(p.hiOut===81&&p.bestLeg===19&&p.games===9,'your own deleted match puts the old record back');
 ok(T.mergeProf({bob27:200,games:2},{bob27:150,games:3}).bob27===200,'moving an old account keeps the better Bob\'s 27');
 // the same change arriving twice
 {let sent=0;const E=[{id:1,payload:{mid:'m1',add:{games:1}}},{id:2,payload:{mid:'m1',add:{games:1}}},{id:3,payload:{undo:'m1',add:{games:-1}}}];q=boot(me(),n=>n==='pull_events'?(sent++?[]:E):base(n));await wait(60);await q.T.syncNow();ok(q.T.P.profiles['t@x.com'].games===3,'a match that arrives twice counts once, its delete still works: '+q.T.P.profiles['t@x.com'].games)}
 // a match that ends while a save is on its way
 {q=boot(me(),base,25);T=q.T;await wait(60);T.SB.dirty=true;const s=T.syncNow();await wait(60);T.P.profiles['t@x.com'].games=9;T.SB.dirty=true;await s;await T.syncNow();const S=q.calls.filter(c=>c[0]==='save_me');ok(S.length&&S[S.length-1][1].p_data.prof.games===9,'changes made during a save still go up')}
 // closed before it went up
 {q=boot(me({sd:1}),base);await wait(1000);ok(q.n().includes('save_me'),'changes from before the app closed go up on the next open')}
 // sign out, online and offline
 {q=boot(me({shared:true}),base,10);T=q.T;await wait(40);const s=T.syncNow();T.P.profiles['t@x.com'].games=7;await T.signOutNow('manual');await s;const n=q.n(),k=q.calls.filter(c=>c[0]==='save_me').pop();ok(n.indexOf('sign_out')>n.lastIndexOf('save_me')&&k&&k[1].p_data.prof.games===7&&!T.P.me,'signing out waits for the last match to save')}
 {let on=false;q=boot(me({shared:true}),n=>on?n==='sign_in'?{name:'Bea',email:'b@x.com',member_no:9,since:'2026-12-01',level:'beginner',data:{prof:{games:1},dev:{}}}:base(n):'offline');T=q.T;await wait(40);T.P.profiles['t@x.com'].games=8;await T.signOutNow('auto');ok(!T.P.me&&!T.P.profiles['t@x.com']&&(T.P.outbox||[]).map(x=>x.fn).join()==='save_me,sign_out','no connection on the bar iPad: the save waits');on=true;
   T.S.ob={step:'si',email:'b@x.com',pin:'1234'};T.H.obsignin();await wait(120);const n=q.n().filter(x=>['save_me','sign_out','sign_in'].includes(x));ok(n.slice(0,3).join()==='save_me,sign_out,sign_in'&&q.calls.find(c=>c[0]==='save_me')[1].p_data.prof.games===8,'and goes up before the next person signs in: '+n.slice(0,3))}
 // the next person starts clean
 {const J={name:'Bea',email:'b@x.com',member_no:9,since:'2026-12-01',level:'beginner',data:{prof:{games:1},dev:{}}},mine={dlog:{dbl:[{t:1,v:55}]},pzr:1400,champs:4,ach:{v:2,g:{ton:[1]},n:0},pub:{pub_card:false},hasWord:true};
   q=boot(me(mine),n=>n==='sign_in'?J:base(n));T=q.T;await wait(40);await T.signOutNow('manual');T.S.ob={step:'si',email:'b@x.com',pin:'1234'};T.H.obsignin();await wait(80);ok(T.P.me.email==='b@x.com'&&!(T.P.dlog||{}).dbl&&T.P.pzr==null&&!T.P.champs&&!T.P.hasWord&&!(T.P.pub||{}).pub_card===true&&!(T.P.ach&&T.P.ach.g.ton&&T.P.ach.g.ton.length),"someone else signing in doesn't get your drills and medals");
   q=boot(me(mine),n=>n==='sign_in'?{...J,name:'Tester',data:{prof:{games:3},dev:{dlog:mine.dlog}}}:base(n));T=q.T;await wait(40);await T.signOutNow('manual');T.S.ob={step:'si',email:'t@x.com',pin:'1234'};T.H.obsignin();await wait(80);ok(T.P.dlog.dbl.length===1&&T.P.pzr===1400,'you signing back in keeps yours')}
 // honest messages
 {const bad=n=>n==='reset_pin_word'?{error:'That security word is not right.'}:n==='set_word'?{error:'That PIN is not right.'}:n==='merge_account'?{error:"That email and PIN don't match an account."}:base(n);q=boot(me(),bad);T=q.T;await wait(60);
   T.S.wd={pin:'1234',word:'triple'};await T.H.wdgo();ok(T.S.wd.err==='That PIN is not right.','wrong PIN says so: '+T.S.wd.err);T.S.mg={email:'o@x.com',pin:'1234',sure:1};await T.H.mggo();ok(/don't match an account/.test(T.S.mg.err),'wrong old account says so: '+T.S.mg.err);
   T.S.ob={step:'fp',email:'a@b.com',word:'zzz',pin:'1234'};T.H.fpword();await wait(40);ok(T.S.ob.err==='That security word is not right.','wrong security word says so: '+T.S.ob.err)}
 // reset
 {q=boot(me({matches:[{id:1,me:'t@x.com',title:'501',players:['Tester','x']},{id:2,me:'b@x.com',title:'501',players:['Bea','x']}],dst:{20:[3,9]}},{r01:1300}),n=>n==='sign_in'?{}:base(n));T=q.T;await wait(40);T.S.rst={pin:'1234',sure:1};await T.H.rstgo();ok(T.P.matches.length===1&&T.P.matches[0].id===2&&!T.P.dst&&T.P.profiles['t@x.com'].r01===1300&&!T.P.profiles['t@x.com'].games,'a reset clears your matches and drills, keeps ratings and other people\'s matches')}
 // names, undo
 {q=boot(me());T=q.T;const s=T.S.setup;s.players=['Tester','Player 3','Intern','Player 1'];s.pbot=[null,null,1,null];s.pemail=['t@x.com','','',''];T.H.tbot('s:2');ok(new Set(s.players).size===4,'added players never share a name: '+s.players.join(', '));
   const m=T.newMatch({game:'501',players:['Tester','x'],pbot:[null,1],pemail:['t@x.com',''],legs:1,rated:false});m.pending=null;T.S.match=m;T.S.view='game';m.rem[0]=40;T.H.quick('40');T.H.co('1');const g=T.P.profiles['t@x.com'].games;T.H.undo();ok(T.S.match.over&&g===4,'a finished match cannot be undone and counted twice')}
 process.exit(0)})().catch(e=>{console.log('CRASH '+e.stack.split('\n').slice(0,3).join(' '));process.exit(1)});
