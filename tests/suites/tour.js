const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');const timers=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const d=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.localStorage.setItem('tps.v3',JSON.stringify({profiles:{},log:[],accounts:{'t@x.com':{name:'Tester',no:3,pin:'1234'}},me:{email:'t@x.com',name:'Tester',level:'intermediate'}}));w.scrollTo=()=>{};w.scrollBy=()=>{};w.Element.prototype.scrollIntoView=()=>{};w.speechSynthesis={speak(){},cancel(){}};w.SpeechSynthesisUtterance=function(){};w.setTimeout=f=>{timers.push(f);return 1};w.setInterval=()=>0}});
const w=d.window,doc=w.document,T=w.__T;const c=a=>{const b=doc.querySelector(`[data-a="${a}"]`);if(!b)throw Error('no '+a);b.click()};
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);
// Settings replay starts the tour; walk every step to the end
c('gear');c('tourgo');ok(doc.querySelector('#tour .tcard'),'tour opens from Settings');
const seen=new Set();let n=0;while(T.S.tour!=null&&n<20){seen.add(T.S.view);const h=doc.querySelector('#tour h2').textContent;if(n===0)ok(/Welcome/.test(h),'first step is the welcome');c('tournext');n++}
ok(n===11,'tour has 11 steps (walked '+n+')');ok(['home','battles','train','stats'].every(v=>seen.has(v)),'tour visits Home, Battles, Train and Stats');
ok(!doc.querySelector('#tour')&&T.S.view==='home','tour ends back on Home with the overlay gone');
c('gear');c('tourgo');c('tournext');c('tournext');c('tourback');ok(T.S.tour===1,'Back steps back');c('tourskip');ok(!doc.querySelector('#tour'),'Skip closes the tour');
