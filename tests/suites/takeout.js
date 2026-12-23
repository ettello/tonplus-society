const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);let t0=Date.now(),step=1000;
const boot=st=>{const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));return new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.Date.now=()=>(t0+=step);w.localStorage.setItem('tps.v3',st);w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setInterval=()=>0}}).window};
let w=boot(JSON.stringify({profiles:{},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234',me:true}},me:{email:'t@x.com',name:'Tester',level:'intermediate'}})),doc=w.document,T=w.__T;
const has=(a,v)=>[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>v===undefined||b.dataset.v==String(v)),c=(a,v)=>{const b=has(a,v);if(!b)throw Error('no '+a+' '+v);b.click()},tx=()=>doc.querySelector('#app').textContent,D=()=>T.S.dr,J=x=>JSON.stringify(x);
// setup sheet
T.H.tab('train');c('dopen','take');const st=+(/Starts around (\d+)/.exec(tx())||[])[1];ok(/9 darts to finish each/.test(tx())&&/If you bust/.test(tx())&&st>=40&&st<=110,'on Train, with the bust rule and a start from my 01 level: '+st);c('tkn',5);c('dstart');
ok(D().tot===5&&Math.abs(D().cur-st)<=8,'first number near that level: '+D().cur);D().cur=87;D().lv=87;D().lv0=87;T.render();
ok(has('tkin',1).disabled&&!has('tkin',2).disabled===(T.minOut(87).length<=2)&&!has('tkin',9).disabled,'impossible dart counts are greyed out');
c('cchint');ok(/T\d|D\d/.test(doc.querySelector('.chnum em').textContent)&&!has('cchint'),'Show route: '+doc.querySelector('.chnum em').textContent);
// taps
c('tkin',9);ok(D().lv===95&&/Last: 87 in 9/.test(tx())&&!doc.querySelector('.chnum em'),'finished: harder (double steps at first), shows the last result, route hidden again');ok(doc.querySelectorAll('.tkp .ok').length===1&&doc.querySelectorAll('.tkp i').length===5,'progress bar');
c('tkundo');ok(D().cur===87&&D().lv===87&&!D().log.length&&!T.tkRun(),'undo puts it back');
step=10;c('tkin',9);const n1=D().log.length;c('tkin',9);ok(n1===1&&D().log.length===1,'a double tap only counts once');step=1000;D().low=false;c('tkin',0);ok(D().lv===85&&/missed/.test(tx()),'missed: eases off');
// close the app mid-round and come back
const saved=w.localStorage.getItem('tps.v3'),cur=D().cur;w=boot(saved);doc=w.document;T=w.__T;T.H.tab('train');c('dopen','take');ok(/Resume: 2 of 5 done/.test(tx()),'app closed mid-round: offers Resume');c('tkres');ok(D().cur===cur&&D().log.length===2,'and it carries on at the same number');
c('tkin',5);D().cur=141;c('tkin',8);ok(/New high/.test(doc.body.textContent),'new highest finish is celebrated');c('tkin',9);
ok(D().over&&/4 of 5 finished/.test(tx())&&/80%/.test(tx())&&/7\.8/.test(tx())&&/Level 87 → \d+\. Bigger/.test(tx()),'result: 80%, 7.8 darts per finish, level change');ok(T.P.dlog.take.length===1&&T.P.dlog.take[0].v===80&&T.P.tk.n===5&&T.P.tk.hit===4&&T.P.tk.top===141&&!T.P.tkr,'saved once');
// fix a mis-tap on the very last number
c('tkundo');ok(!D().over&&D().log.length===4&&!T.P.dlog.take.length&&!T.P.tk&&/5 of 5/.test(tx()),'Fix last number takes the round back out of the stats');c('tkin',0);ok(/3 of 5 finished/.test(tx())&&T.P.tk.n===5&&T.P.tk.hit===3&&T.P.dlog.take.length===1,'and saves the right result');
// ending early
const before=J(T.P.tk);c('drgo','take');ok(Math.abs(D().cur-T.P.tk.lv)<=8,'Go again starts at the new level');c('drend');ok(T.S.view==='train'&&J(T.P.tk)===before,'ending before any number saves nothing');
T.P.tks={n:10,t:'easy'};T.H.drgo('take');c('tkin',9);c('tkin',0);c('drend');ok(D().over&&/First time on Easy/.test(tx())&&T.P.dlog.take[1].v===50&&T.P.tk.n===7,'ending early counts what you played');c('tkundo');ok(!D().over&&D().log.length===2&&T.P.tk.n===5,'pressed End by accident: Keep playing');c('drend');
T.H.drgo('take');c('tkin',9);T.H.tab('stats');T.H.tab('train');T.H.drgo('take');ok(T.P.tk.n===8&&D().log.length===0,'starting over instead of resuming still counts the old round');while(!D().over)T.H.tkin(9);ok(/Your best on Easy yet \(was 100%\)|Your best on Easy: 100%/.test(tx()),'Easy is only compared with Easy');
let shared='';w.navigator.share=x=>{shared=x.text};c('drshare','take');ok(/10 of 10 finished, 9\.0 darts on average/.test(shared),'share text: '+shared);
// ranges and Auto
let bad=0;for(const [t,lo,hi] of [['easy',20,60],['med',61,110],['hard',111,170]]){T.P.tks={n:20,t};T.H.drgo('take');while(!D().over){if(D().cur<lo||D().cur>hi)bad++;T.H.tkin(9)}}ok(!bad,'Easy, Medium and Hard stay in range');
T.P.tks={n:20,t:'auto'};for(let r=0;r<4;r++){T.H.drgo('take');while(!D().over){if(D().cur>230)bad++;T.H.tkin(4)}}ok(!bad&&T.P.tk.lv>215,'Auto tops out at 230');for(let r=0;r<4;r++){T.H.drgo('take');while(!D().over){if(D().cur<12)bad++;T.H.tkin(0)}}ok(!bad&&T.P.tk.lv===20,'and bottoms out low enough for a first-timer');
// in a training session
T.S.dr=null;T.S.sess={keys:['take','atd'],mins:[7,5],i:0,end:Date.now()+1e9};const n0=T.P.tk.n;T.H.drgo('take');ok(D().tot===7,'length follows the session time');T.H.tkin(9);T.H.sessnext();ok(T.P.tk.n===n0+1&&D().k==='atd','moving on to the next drill keeps what you did');T.S.sess=null;
// stats, home, plan
T.S.dr=null;T.H.tab('stats');T.S.stab='drills';T.render();ok(/9-dart takeout/.test(tx())&&/Your level/.test(tx()),'its own card in Stats, Drills');c('dstat','take');ok(/Your level over time/.test(tx())&&/Last 10 sessions/.test(tx())&&!/NaN|undefined/.test(tx()),'with its own trend');T.S.dstat='';
T.S.tfocus='finishing';T.S.tmin=30;T.H.tab('train');ok(/9-dart takeout/.test(tx())&&/High 230|High 2\d\d/i.test(tx()),"in Today's training for Checkouts, and the card shows my highest");
// smaller numbers mixed into Auto, custom range, and settings inside a training session
{const d={t:'auto',lv:140,log:[]};let low=0,row=0,run=0,gap=0;for(let i=0;i<400;i++){const n=T.tkNum(d);if(d.low){low++;if(n<40||n>120)bad++;if(run)row++;run=1;gap=0}else{if(n<132||n>148)bad++;run=0;if(++gap>6)bad++}d.log.push({n,low:d.low})}ok(!bad&&!row&&low>70&&low<140,`Auto at level 140 mixes in smaller finishes (${low} of 400), never two in a row`)}
ok(T.tkStep(140,5,false,true)===141&&T.tkStep(140,0,false,true)===137,'they barely move your level');
T.H.tab('train');c('dopen','take');c('tkt','own');ok(doc.activeElement.tagName!=='INPUT','picking Custom does not pop the keyboard up');const inp=k=>doc.querySelector(`[data-tk=${k}]`),put=(k,v)=>{inp(k).value=v;inp(k).dispatchEvent(new w.Event('change',{bubbles:true}))};put('hi','60');put('lo','90');ok(T.P.tks.lo===60&&T.P.tks.hi===90,'custom range, even typed the wrong way round');put('hi','999');ok(T.P.tks.hi===230&&inp('hi').value==='230','and it stays within what the drill can do');put('hi','70');c('dstart');for(let i=0;i<5;i++){if(D().cur<60||D().cur>70)bad++;T.H.tkin(9)}c('drend');ok(!bad&&/First time on 60–70/.test(tx()),'custom numbers stay in your range, compared only with that range');
T.S.dr=null;T.S.tfocus='finishing';T.S.tmin=30;T.S.tadj=true;T.H.tab('train');{const kk=T.plan().map(x=>x[3]);c('ted',kk.indexOf('cc'));ok(has('dset','cc'),"Today's session: open a drill to change its settings");c('ted',kk.indexOf('take'))}c('dset','take');ok(!has('tkn')&&!has('dstart')&&/Save/.test(doc.querySelector('.sheet').textContent),'opens its settings with Save');c('tkt','hard');[...doc.querySelectorAll('.sheet [data-a=dclose]')].pop().click();ok(/Hard · 111 to 170/.test(doc.querySelector('.plan').textContent)&&!T.S.dsheet&&T.P.tks.t==='hard'&&T.S.view==='train','saves without starting');
T.S.sess={keys:['take'],mins:[6],i:0};T.S.dsheet='take';T.H.dstart();ok(D().t==='hard'&&D().cur>=111,'and the session uses it');T.S.sess=null;T.S.dr=null;T.P.tks={n:10,t:'auto'};
T.P.me.level='new';T.H.tab('train');const pl=doc.querySelector('.psess,.today,#app').textContent.split('Warm-up')[0];ok(!/9-dart takeout/.test(pl),'not suggested to someone new to darts');
process.exit(0);
