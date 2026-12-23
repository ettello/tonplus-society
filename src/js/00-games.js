
{
const LS='tps.v3';
const IMPOSSIBLE=new Set([163,166,169,172,173,175,176,178,179]);
const GAMES={
  '501':{name:'501',kind:'x01',start:501,blurb:'Count down from 501'},
  '301':{name:'301',kind:'x01',start:301,blurb:'Quicker count-down'},
  cricket:{name:'Cricket',kind:'cricket',blurb:'Close 15 to 20 and Bull'},
  killer:{name:'Killer',kind:'killer',blurb:'Take lives on doubles'},
  koth:{name:'King of the Hill',kind:'x01',start:501,blurb:'3 players · 2 v 1 for the hill'},
  bobs:{name:"Bob's 27",kind:'bobs',blurb:'Doubles drill, D1 to Bull',train:true}
};
const MATCH_GAMES=['501','301','cricket','killer','koth'];
const CR=[20,19,18,17,16,15,25];
const SYM=['','/','✕','⊗'];
/* ---------- Bot skill: one human-like throw model, calibrated by simulation ----------
   A bot level (1.0–10.0, Trainee = 11) maps to a real 3-dart average on a bar/league scale.
   Accuracy (spread in mm) for that average comes from simulating thousands of legs with the
   same model the bots throw with: taller vertical spread, darts in a visit grouped together,
   and level-appropriate targets (weaker players aim at the fat 20 and set up easy doubles). */
const CAL01=[[12, 56.34], [16, 43.78], [20, 37], [24, 31.63], [28, 27.09], [32, 23.35], [36, 20.93], [40, 18.98], [44, 16.81], [48, 15.41], [52, 13.95], [56, 12.83], [60, 11.89], [64, 10.98], [68, 10.17], [72, 9.32], [76, 8.68], [80, 8], [84, 7.51], [88, 6.82], [92, 6.41], [96, 5.82], [100, 5.4]];
const CALCR=[[12,55.17],[16,47.02],[20,39.73],[24,35.94],[28,32.02],[32,28.75],[36,25.04],[40,23.11],[44,20.82],[48,19.37],[52,17.84],[56,16.69],[60,15.8],[64,14.67],[68,13.74],[72,12.94],[76,12.28],[80,11.57],[84,11.05],[88,10.45],[92,10.03],[96,9.47],[100,9.09]]; // Cricket spread so MPR = average / 25. Same league's MPR board fits this within ~0.15 MPR at every rank (top 3.26, 10th 2.83, ~200th 1.60)
// Skill dial for each whole level (looks up the spread above). Not shown anywhere: what a level really averages is in LVT and LVM.
const LVA=[0,18,24,30,36,42,48,55,63,73,85];
// What each level really averages in a match, counted the way the app counts yours (legs you lose included), Trainee first.
// Measured by playing thousands of simulated matches, bot against bot; tests/suites/bots.js re-checks it on every build.
const LVT=[12,18.6,24.5,31.7,38.2,44.3,50.9,58.7,66.9,77.8,89.4],LVM=[.49,.66,.83,1.04,1.31,1.52,1.74,2.07,2.36,2.78,3.22];
const lin=(t,x)=>{if(x<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(x<=t[i][0]){const[a,b]=t[i-1],[c,d]=t[i];return b+(d-b)*(x-a)/(c-a)}return t[t.length-1][1]};
const lvN=l=>l===11||l==null?0:Math.max(0,Math.min(10,+l)); // Trainee = 0
const lvTab=(T,l)=>{l=lvN(l);const i=Math.floor(l);return i>=10?T[10]:T[i]+(T[i+1]-T[i])*(l-i)};
const skOf=l=>{if(l===11||l==null)return 12;l=Math.max(1,Math.min(10,+l));const i=Math.floor(l);return i>=10?LVA[10]:LVA[i]+(LVA[i+1]-LVA[i])*(l-i)};
const avgOf=l=>Math.round(lvTab(LVT,l)*10)/10,mprOf=l=>Math.round(lvTab(LVM,l)*100)/100;
const lvInv=(T,a)=>{if(a<=T[0])return 0;for(let i=1;i<=10;i++)if(a<=T[i])return i-1+(a-T[i-1])/(T[i]-T[i-1]);return 10}; // 0 to 10, not rounded
const lvFix=x=>x<.5?11:x<1?1:Math.min(10,Math.round(x*10)/10);
const lvOfAvg=a=>lvFix(lvInv(LVT,a)),lvOfMpr=a=>lvFix(lvInv(LVM,a));
const sigOf=l=>lin(CAL01,skOf(l)),sigcOf=l=>lin(CALCR,skOf(l));
const LV=l=>l===11?0:Math.round(l*10)/10;
const startBot={new:11,beginner:2,intermediate:4,expert:7};
const LVL=()=>P.me?.level||P.guestLv||'intermediate';
const isNew=()=>LVL()==='new',isBeg=()=>LVL()==='beginner';
function lvStep(l,d){if(l===11||l==null)return d>0?1:11;const v=Math.round((+l+d*0.5)*10)/10;return v<1?11:Math.min(10,v)}
const MPRL=l=>mprOf(l).toFixed(2);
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