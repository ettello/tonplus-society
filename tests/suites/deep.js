const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const boot=st=>new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',st);w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setInterval=()=>0}}).window;
const mk=me=>JSON.stringify({profiles:{'t@x.com':{games:9,mlog:[]}},log:[],survey:'sent',dlog:{},accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234',me:true}},...(me?{me:{email:'t@x.com',name:'Tester',level:'intermediate'}}:{}),seenVer:'9'});
let w,T,doc;const go=me=>{w=boot(mk(me));T=w.__T;doc=w.document;w.onerror=m=>{errs.push(m)};return T},errs=[],tx=()=>doc.querySelector('#app').textContent;
const safe=(f,m)=>{try{const r=f();ok(r!==false,m)}catch(e){ok(false,m+' -> '+e.message)}};
const M501=()=>{const m=T.newMatch({game:'501',players:['Tester','Bob'],pbot:[null,null],pemail:['t@x.com',''],legs:1,rated:false});T.begin(m);T.S.match.pending=null;T.render();return m};
(async()=>{
go(1);ok(typeof T.H.startover==='function','start over has its own button');T.S.view='settings';T.S.sp='testing';safe(()=>T.render(),'testing page draws');safe(()=>{T.S.match=null;T.H.restart()},'match restart with no match does nothing');
go(1);M501();T.S.eask=0;T.S.edit=0;safe(()=>{M501();return T.S.eask==null&&T.S.edit==null},'a new match drops the old "Edit turn?" box');safe(()=>{T.S.eask=5;T.render()},'an edit box for a missing turn is harmless');
go(0);safe(()=>{T.H.lvlset('advanced');return T.LVL()&&T.P.guestLv==='advanced'},'experience level works without an account');
go(1);safe(()=>{T.S.dr=null;T.S.view='dr';T.render();return T.S.view==='train'},'ended drill goes back to Train');safe(()=>{T.S.cc=null;T.S.ccFrom='battles';T.S.view='cc';T.render();return T.S.view==='battles'},'ended checkout challenge goes back');safe(()=>{T.S.match=null;T.S.view='game';T.render();return T.S.view==='setup'},'no match goes to Play');
go(1);T.H.tab('play');T.H.pgame('501');T.H.psopen('s:1');ok(!!T.S.psheet,'player sheet opens');T.H.tab('home');ok(!T.S.psheet,'leaving Play closes the player sheet');
T.H.tab('play');T.H.pgame('501');T.S.psheet={key:'s:7',step:'email',email:'',name:''};safe(()=>{T.render();return !T.S.psheet},'a sheet for a removed spot closes');safe(()=>{T.H.psme()},'and its buttons do nothing');
T.H.psopen('s:1');const a=T.S.psheet;a.step='pin';a.busy=true;T.H.psback();ok(T.S.psheet!==a&&!T.S.psheet.busy,'Back during a PIN check drops the late answer');
const d=T.mergeDlog({treble:[{t:5,v:1}]},{treble:[{t:2,v:9},{t:5,v:1}],bull:[{t:1,v:3}],bad:7});ok(d.treble.map(x=>x.t).join()==='2,5'&&d.bull.length===1&&!d.bad,'moving an old account keeps its drill history');
T.S.ccs={rounds:1,type:'easy',mode:'solo',opp:''};safe(()=>{T.H.tab('train');T.H.ccgo();T.render();return !/undefined/.test(tx())},'easy checkout challenge reads right');safe(()=>{if(T.S.cc){T.S.cc.over=true;T.render()}return !/undefined/.test(tx())},'and so does its result');
w.navigator.clipboard={writeText:()=>Promise.reject(Error('no'))};doc.execCommand=()=>false;T.H.tab('play');T.H.tab('home');T.H.friends&&T.H.friends();safe(()=>T.H.invite(),'invite with a blocked clipboard');await new Promise(r=>setTimeout(r,60));ok(/copy|link|Couldn/i.test(doc.body.textContent),'says something when copying is blocked');
ok(!errs.length,'no errors on the way '+errs.join('|'));process.exit(0)})();
