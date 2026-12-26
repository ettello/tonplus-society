const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const d=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.scrollTo=()=>{};w.scrollBy=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setInterval=()=>0;w.confirm=()=>true}});
const w=d.window,doc=w.document,T=w.__T;const c=(a,v,m)=>{const b=[...doc.querySelectorAll(`[data-a="${a}"]`)].find(b=>(v===undefined||b.dataset.v==String(v))&&(m===undefined||b.dataset.m==String(m)));if(!b)throw Error('no '+a+' '+v);b.click()};
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const t=()=>doc.querySelector('#app').textContent.replace(/\s+/g,' ');
const set=(k,v)=>{const e=doc.querySelector(`[data-ob="${k}"]`);if(e.type==='checkbox')e.checked=v;else e.value=v;e.dispatchEvent(new w.Event('input',{bubbles:true}));e.dispatchEvent(new w.Event('change',{bubbles:true}))};
ok(T.S.view==='welcome','Fresh device opens the welcome screen');ok(['objoin','obguest','obsi'].every(a=>doc.querySelector('[data-a='+a+']'))&&!doc.querySelector('[data-ob]')&&t().includes('always somebody to play'),'Three ways in: join, just score a game, sign in');c('objoin');ok(!!doc.querySelector('#ob_email')&&doc.querySelectorAll('.ob input').length===5,'Join is one short form');c('obsi');c('fpgo');c('obsi');ok(!!doc.querySelector('.pgb[data-a=obhi]'),'Forgot PIN goes back to Sign in');c('obhi');c('objoin');

set('email','rosa@example.com');set('name','Anthony');set('pin','4321');c('obsign');ok(t().includes('already a member'),'Existing email rejected');
set('email','anthony@test.com');set('name','rosa');c('obsign');ok(t().includes('is taken'),'Taken name gets a suggestion: '+(t().match(/"rosa" is taken[^.]*\./)||[''])[0]);
set('name','Anthony');set('pin','4321');c('obsign');ok(t().includes('security word'),'Security word asked for');set('word','bull');set('pin','12');c('obsign');ok(t().includes('4 digits'),'Short PIN rejected');
set('pin','4321');set('country','IE');set('mkt',true);c('obsign');setTimeout(()=>{ok(t().includes('How well do you play'),'One question');c('obl','new');ok(T.S.tour===0,'then the short tour');T.H.tourskip();ok(T.S.view==='home'&&t().includes('Anthony'),'Home greets the new member');
ok(T.P.me.email==='anthony@test.com'&&T.P.me.mkt===true&&T.P.me.country==='IE'&&T.P.me.goal.avg===40&&T.P.me.goal.mpr===1.5&&T.P.pdMode===true,'Saved email, country, opt-in, and goals that fit the level');
ok(T.P.accounts['anthony@test.com'].no===3,'Gets member No. 3');
ok(t().includes('Play your first game'),'New member sees one big button');
c('tab','play');c('pgame','501');ok(t().includes('Anthony'),'Setup uses the new member');
(T.S.pstep===1||T.H.pstep(1)),c('psopen','s:1');const i=doc.querySelector('#ps_email');i.value='dev@example.com';i.dispatchEvent(new w.Event('input',{bubbles:true}));c('psfind');ok(t().includes('Is this you'),'Can still add sample member Dev');
c('tab','train');c('dopen','gate');c('dstart');if(T.S.rules)c('rulesx');c('crd',0,3);c('crd',0,3);c('crd',0,1);ok(T.S.match.st[0].marks===7,'Warm-up counts all 7 marks on 20 (got '+T.S.match.st[0].marks+')');
ok(!doc.querySelector('.crr.dead'),'No dimmed rows in warm-up');c('crent');ok(T.S.match.drill.ti===1,'Moves on to 19');
ok(!doc.querySelector('[data-a="crd"][data-v="0"]').disabled,'20 still tappable after closing');
process.exit(0)}, // the page still has timers running
100);
