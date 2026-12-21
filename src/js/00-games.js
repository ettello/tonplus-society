
{
const LS='tps.v3';
const IMPOSSIBLE=new Set([163,166,169,172,173,175,176,178,179]);
const GAMES={
  '501':{name:'501',kind:'x01',start:501,blurb:'Count down from 501'},
  '301':{name:'301',kind:'x01',start:301,blurb:'Quicker count-down'},
  cricket:{name:'Cricket',kind:'cricket',blurb:'Close 15 to 20 and Bull'},
  killer:{name:'Killer',kind:'killer',blurb:'Take lives on doubles'},
  bobs:{name:"Bob's 27",kind:'bobs',blurb:'Doubles drill, D1 to Bull',train:true}
};
const MATCH_GAMES=['501','301','cricket','killer'];
const CR=[20,19,18,17,16,15,25];
const SYM=['','/','✕','⊗'];
const SIG=[0,37,26.7,20.8,17,14,12,10.5,8.8,7.6,6.5,55];
const AVG=[0,20,29,38,47,56,64,73,82,91,100];
const SIGC=[0,45.7,33.3,26.8,21.3,18.2,16.1,14.3,12.8,11.4,10.1,64]; // Cricket accuracy per level, simulated so MPR = average / 25 (your rating table)
AVG[11]=12;
const LV=l=>l===11?0:l;
const startBot={new:11,beginner:1,intermediate:4,expert:7};
const LVL=()=>P.me?.level||'intermediate';
const isNew=()=>LVL()==='new',isBeg=()=>LVL()==='beginner';
function lvStep(l,d){const o=[11,1,2,3,4,5,6,7,8,9,10];const i=Math.max(0,o.indexOf(l||5));return o[Math.max(0,Math.min(10,i+d))]}
const MPRL=l=>(AVG[l]/25).toFixed(2);
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const isMatchKind=k=>k==='x01'||k==='cricket';

/* ---------- checkout suggestions ---------- */
const DPREF=[20,16,8,18,12,10,14,6,4,2,19,17,15,13,11,9,7,5,3,1];
const ALL=[];
for(let n=20;n>=1;n--)ALL.push({l:'T'+n,v:3*n,m:3,n});
for(let n=20;n>=1;n--)ALL.push({l:'S'+n,v:n,m:1,n});
ALL.push({l:'25',v:25,m:1,n:25});
for(let n=20;n>=1;n--)ALL.push({l:'D'+n,v:2*n,m:2,n});
ALL.push({l:'Bull',v:50,m:2,n:25});
function srank(d){if(d.m===3)return d.n>=10?20-d.n:32+(9-d.n);if(d.m===1)return d.n===25?31:11+(20-d.n);return d.n===25?70:45+(20-d.n)}
function frank(d){if(d.m!==2)return -1;return d.n===25?20:DPREF.indexOf(d.n)}
const SET=[...ALL].sort((a,b)=>srank(a)-srank(b));
const coCache=new Map();
function minOut(r){
  if(coCache.has(r))return coCache.get(r);
  let best=null,bc=Infinity;
  if(r>=2&&r<=170){
    for(const f of ALL){
      const fr=frank(f);if(fr<0)continue;
      if(f.v===r){const c=1e5+fr*10;if(c<bc){bc=c;best=[f]}}
      for(const a of SET){
        const ra=r-a.v-f.v;
        if(ra===0){const c=2e5+fr*10+srank(a);if(c<bc){bc=c;best=[a,f]}}
        else if(ra>0&&ra<=60){for(const b of SET){if(b.v===ra){const c=3e5+fr*10+srank(a)+srank(b);if(c<bc){bc=c;best=[a,b,f]}}}}
      }
    }
  }
  coCache.set(r,best);return best;
}

/* Checkout routes: worked out by simulating thousands of throws with a strong player's spread (about an 80+ average)
   and picking, for every score, the aim that gives the best chance to finish this turn and, failing that, next turn.
   So a missed treble that lands in the single still leaves a finish, e.g. 97: T19 D20, single 19 leaves 78 (T18 D12). */