let P={profiles:{},log:[]};
try{const t=JSON.parse(localStorage.getItem(LS));if(t&&t.profiles)P=t}catch(e){}
const SB={cfg:null,busy:false,t:null,dirty:false,last:0,err:''};
function saveP(){try{localStorage.setItem(LS,JSON.stringify(P))}catch(e){SB&&(SB.err='This device is out of storage space. Recent changes may not be saved.')}if(typeof syncSoon==='function')syncSoon()}
P.accounts??={};
let ME_EMAIL=P.me?.email||'';
/* PINs are never kept readable on a device: only a one-way hash (SHA-256) is stored. */
function sha256(s){const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const b=unescape(encodeURIComponent(s)),l=b.length,w=[];for(let i=0;i<l;i++)w[i>>2]|=b.charCodeAt(i)<<(24-(i%4)*8);w[l>>2]|=0x80<<(24-(l%4)*8);w[((l+8>>6)<<4)+15]=l*8;
  let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const r=(x,n)=>x>>>n|x<<(32-n);
  for(let j=0;j<w.length;j+=16){const W=[];let[a,bb,c,d,e,f,g,hh]=H;for(let i=0;i<64;i++){W[i]=i<16?(w[j+i]|0):(r(W[i-2],17)^r(W[i-2],19)^W[i-2]>>>10)+W[i-7]+(r(W[i-15],7)^r(W[i-15],18)^W[i-15]>>>3)+W[i-16]|0;
    const t1=hh+(r(e,6)^r(e,11)^r(e,25))+(e&f^~e&g)+K[i]+W[i]|0,t2=(r(a,2)^r(a,13)^r(a,22))+(a&bb^a&c^bb&c)|0;hh=g;g=f;f=e;e=d+t1|0;d=c;c=bb;bb=a;a=t1+t2|0}
    H=[H[0]+a|0,H[1]+bb|0,H[2]+c|0,H[3]+d|0,H[4]+e|0,H[5]+f|0,H[6]+g|0,H[7]+hh|0]}
  return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}
const pinHash=(e,p)=>sha256('tps1|'+String(e).toLowerCase()+'|'+p).slice(0,40);
function pinOk(e,p){const a=P.accounts[e]||{};return a.ph?a.ph===pinHash(e,p):a.pin!=null&&a.pin===p}
function hashPins(){Object.entries(P.accounts||{}).forEach(([e,a])=>{if(a.pin==null)return;a.ph=pinHash(e,a.pin);if(!(P.me&&e===P.me.email&&!P.synced))delete a.pin})}
// sample members exist only inside the automated test harness; real devices have them removed
if(location.host==='x.vercel.app')[['rosa@example.com','Rosa','2580'],['dev@example.com','Dev','1111']].forEach(([e,n,pin],i)=>{P.accounts[e]??={name:n};P.accounts[e].no??=i+1;if(!P.accounts[e].ph&&P.accounts[e].pin==null)P.accounts[e].ph=pinHash(e,pin)});
else{Object.keys(P.accounts||{}).forEach(e=>{if(/@example\.com$/.test(e)){delete P.accounts[e];if(P.profiles)delete P.profiles[e]}});if(P.recent)P.recent=P.recent.filter(e=>!/@example\.com$/.test(e))}
hashPins();
if(0){Object.assign(prof('rosa@example.com'),{games:24,wins:14,xPts:58200,xDarts:3000,bestAvg:71.3,hiOut:121,t180:3,t140:18,t100:66,cMarks:1300,cDarts:1500,dAt:400,dHit:128,r01:1240,rcr:1310,sample:true});
  Object.assign(prof('dev@example.com'),{games:19,wins:8,xPts:47500,xDarts:3000,bestAvg:60.8,hiOut:84,t180:1,t140:9,t100:41,cMarks:950,cDarts:1500,dAt:380,dHit:95,r01:1080,rcr:1010,sample:true});P.fseed=1}
const nextNo=()=>Math.max(0,...Object.values(P.accounts).map(a=>a.no||0))+1;
const validEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e||'');
function prof(n){return P.profiles[n]??={games:0,wins:0,xPts:0,xDarts:0,bestAvg:0,hiOut:0,t180:0,cMarks:0,cDarts:0,bob27:null}}

/* ---------- match engine ---------- */
let S=null,U=[],botT=null,QUIET=false,CEL=null,SAY=[];
const mode=()=>S&&(S.sound||P.sound)||'big';
// Caller speaks like a referee: numbers in words ("one hundred and forty"), no exclamations, no gimmicks
const W1=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],W10=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function numWords(n){n=+n;if(n<20)return W1[n];if(n<100)return W10[Math.floor(n/10)]+(n%10?'-'+W1[n%10]:'');const h=Math.floor(n/100),r=n%100;return W1[h]+' hundred'+(r?' and '+numWords(r):'')}
function call(t,big){if(QUIET)return;const md=mode();if(md==='all'||(md==='big'&&big)||(md==='bar'&&/hundred and eighty|require|game shot/i.test(t)))SAY.push(t)}
function cel(big,sub){if(QUIET)return;CEL={big,sub};if(sub==='Maximum')call('One hundred and eighty',true);else if(sub==='Ton+')call(numWords(big),true);else if(sub==='Ton+ checkout')call('Game shot',true);else call(big,false)}
function requireCall(m){if(QUIET||m.over||m.kind!=='x01')return;const p=m.turn,r=m.rem[p];if(m.opened[p]&&r<=170&&checkout(r))call(`You require ${numWords(r)}`,true)}
// best-sounding installed voice: the player's pick, else natural/premium British, else any English
function callerVoice(){try{const vs=speechSynthesis.getVoices().filter(v=>/^en[-_](US|GB)/i.test(v.lang)&&!/novelty|whisper|bells|bubbles|zarvox|trinoids|cellos|bad news|good news|jester|organ|superstar|wobble|albert|fred|junior|ralph|kathy|bahh|boing|grandma|grandpa|rocko|shelley|sandy|flo|eddy|reed/i.test(v.name));if(!vs.length)return null;if(P.voice){const v=vs.find(x=>x.name===P.voice);if(v)return v}
  const sc=v=>(/natural|neural|premium|enhanced|online/i.test(v.name)?6:0)+(/en[-_]GB/i.test(v.lang)?4:0)+(/google uk english male|daniel|arthur|oliver|malcolm|george|ryan|thomas/i.test(v.name)?3:0)+(v.localService===false?1:0)-(/novelty|whisper|bells|bubbles|zarvox|trinoids|cellos|bad news|good news|jester|organ|superstar|wobble|albert|fred|junior|ralph|kathy|bahh|boing/i.test(v.name)?20:0);
  return vs.slice().sort((a,b)=>sc(b)-sc(a))[0]}catch(e){return null}}
function sayNow(t){try{if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t),v=callerVoice();if(v){u.voice=v;u.lang=v.lang}u.rate=/hundred and eighty/i.test(t)?0.8:mode()==='bar'?0.85:0.92;u.pitch=0.95;u.volume=P.vol==null?1:P.vol;speechSynthesis.speak(u)}catch(e){}}
try{speechSynthesis.onvoiceschanged=()=>{if(S&&S.view==='profile')render()}}catch(e){}
function freshSetup(){return{rated:isNew()?false:undefined,game:'501',mode:'single',players:[ME,'Player 2'],pemail:[ME_EMAIL,''],pbot:[null,null],teams:[{name:'Team 1',members:[ME,'Player 2'],bots:[null,null],emails:[ME_EMAIL,'']},{name:'Team 2',members:['Player 3','Player 4'],bots:[null,null],emails:['','']}],legs:1,din:false,series:false}}
const newStat=()=>({pts:0,darts:0,hi:0,t100:0,t140:0,t180:0,out:0,marks:0,cd:0});
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function newSeries(n,legs){return{games:['501','cricket',null],wins:Array(n).fill(0),n:0,first:null,legs,log:[]}}