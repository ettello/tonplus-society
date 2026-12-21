const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(process.env.TPS_APP,'utf8');
const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('JSERR',e.message));
const d=new JSDOM(html,{virtualConsole:vc,runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.scrollTo=()=>{};w.speechSynthesis={speak(){},cancel(){},getVoices:()=>[]};w.SpeechSynthesisUtterance=function(){};w.setTimeout=()=>1;w.setInterval=()=>0}});
const T=d.window.__T;const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);
// play full 501 legs with the app's own throw model + targets; the result must match the level's label
function leg(lv){let rem=501,darts=0,pts=0;while(rem>0&&darts<400){const s0=T.sigOf(lv),bw={x:T.gauss()*s0*.3,y:T.gauss()*s0*.3};let t=0,bust=false,done=false;
  for(let k=0;k<3;k++){const a=T.humanAim(rem-t,T.avgOf(lv));const h=T.throwAt(a.n,a.m,lv,0,{x:bw.x,y:bw.y,rr:a.rr});darts++;const nr=rem-t-h.v;if(nr===0&&h.m===2){t+=h.v;done=true;break}if(nr<=1){bust=true;break}t+=h.v}
  if(bust)t=0;rem-=t;pts+=t;if(done)break}return[pts,darts]}
for(const lv of [2,5,5.2,8]){let p=0,dd=0;for(let i=0;i<500;i++){const[a,b]=leg(lv);p+=a;dd+=b}const avg=p/dd*3,want=T.avgOf(lv);ok(Math.abs(avg-want)<want*0.08,`L${lv} bot averages ${avg.toFixed(1)} (label ${want})`)}
ok(T.lvOfAvg(T.avgOf(5.2))===5.2,'level and average convert both ways');
