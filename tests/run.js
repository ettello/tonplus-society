// Ton+ Society test gate. Builds a test copy of the app (with a small hook so tests can
// look inside) and runs every suite in tests/suites. Any FAIL, crash or JS error exits 1,
// which fails the Vercel build, so a broken update never goes live.
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const root=path.join(__dirname,'..'),out=path.join(__dirname,'.build');fs.mkdirSync(out,{recursive:true});
let h=require('../scripts/assemble')(root);
const hook="window.__T={legActs,editTurn,rebuild,drillCmp,h2h,kothFlat,bkDepth,ccbStep,ccbDart,ccbTurn,ccStats,tame,tamePub,botFresh,botMove,compPlay,localSignOut,btOf,mhIn,statDelta,applyEvent,negate,signOutNow,skillOf,skEst,skRust,rkAt,rkHold,rkTick,rkName,skConv,trIx,SKM,RKT,cardData,mergeDlog,acTiers,clubIx,acRecount,myMeds,cameBack,shanghai,fpData,pubBlob,mergeProf,drawStory,LVL,ACH,acSt,acTot,acTick,acTrim,acNear,drawMedal,tOwn,tMins,fbInfo,fbHas,fbTell,myBlob,botLoad,drawBotCard,FBT,fbPrint,fbRec,fbCrLeg,fbLegX,fbOf,fbX,fbC,fbL,botStep,BSTY,botPress,skOf,mprOf,lvOfMpr,lvForm,crPlan,sigcOf,myBotLv,myBotAdjust,LVA,weakSpots,picks,plan,dayTask,dayNo,stNow,stTick,tkStep,tkNum,tkFrom,tkRun,mineMove,frPend,ccStats,chMix,seedNums,render,begin,mergeProf,throwAt,humanAim,avgOf,sigOf,lvOfAvg,myBotLv,gauss,get S(){return S},get P(){return P},H,checkout,minOut,x01Score,x01Out,rebuild,newMatch,calc,pzGrade,sessActive,simpleOut,get U(){return U},mode,get SB(){return SB},syncNow,get ME(){return ME_EMAIL}};\n";
if(!h.includes('window.claude?.hot?.snapshot('))throw Error('hook anchor missing');
h=h.replace('window.claude?.hot?.snapshot(',hook+'window.claude?.hot?.snapshot(').replace('<script>if("serviceWorker"','<script>if(0&&"serviceWorker"');
fs.writeFileSync(path.join(out,'src.html'),h);
const b=spawnSync(process.execPath,[path.join(root,'scripts/build-app.js'),path.join(out,'src.html'),path.join(out,'app.html')],{encoding:'utf8'});
if(b.status!==0){console.error(b.stdout,b.stderr);process.exit(1)}
// The suites run without the stylesheets: nothing in them looks at colors or sizes (tests/devices does that in real browsers)
// and jsdom spends 9/10 of its time matching every rule on every draw.
fs.writeFileSync(path.join(out,'page.html'),fs.readFileSync(path.join(out,'app.html'),'utf8').replace(/<style[^>]*>[\s\S]*?<\/style>/g,''));
const only=process.argv.slice(2),suites=fs.readdirSync(path.join(__dirname,'suites')).filter(f=>f.endsWith('.js')&&(!only.length||only.includes(f.replace('.js',''))));
let bad=0,total=0;const t0=Date.now();
// All js files share one scope: two functions with the same name would silently overwrite each other
{const seen={};fs.readdirSync(path.join(root,'src/js')).forEach(f=>fs.readFileSync(path.join(root,'src/js',f),'utf8').replace(/^(?:async )?function (\w+)/gm,(m,n)=>{(seen[n]??=[]).push(f)}));
  const dup=Object.entries(seen).filter(([,v])=>v.length>1);if(dup.length){bad++;console.log('✗ same function name used twice: '+dup.map(([n,v])=>n+' ('+v.join(', ')+')').join(' | '))}}
// Same for buttons: two handlers with one name means the later file silently takes over the earlier button
{const seen={};fs.readdirSync(path.join(root,'src/js')).forEach(f=>{const t=fs.readFileSync(path.join(root,'src/js',f),'utf8');const names=new Set();t.replace(/^  (?:async )?([a-z]\w*)\([\w,=]*\)\{|\},(?:async )?([a-z]\w*)\([\w,=]*\)\{/gm,(m,a,b)=>{const z=a||b;if(!/^(if|for|while|switch|catch)$/.test(z))names.add(z)});if(/^const H=\{|Object\.assign\(H,\{/m.test(t))names.forEach(n=>(seen[n]??=[]).push(f))});
  const dup=Object.entries(seen).filter(([,v])=>v.length>1);if(dup.length){bad++;console.log('✗ same button name used twice: '+dup.map(([n,v])=>n+' ('+v.join(', ')+')').join(' | '))}}
for(const f of suites){const r=spawnSync(process.execPath,['--max-old-space-size=1500',path.join(__dirname,'suites',f)],{encoding:'utf8',timeout:300000,env:{...process.env,TPS_APP:path.join(out,'page.html')}});
  const o=(r.stdout||'')+(r.stderr||''),pass=(o.match(/^PASS /gm)||[]).length,fails=o.split('\n').filter(l=>/^(FAIL |CRASH|JSERR)/.test(l));total+=pass;
  const broke=fails.length||r.status!==0&&r.status!==null||r.signal||!pass;
  console.log(`${broke?'✗':'✓'} ${f.padEnd(10)} ${pass} passed${fails.length?' · '+fails.slice(0,3).join(' | '):''}${r.signal?' · timed out':''}`);
  if(broke){bad++;if(!fails.length)console.log(o.split('\n').slice(-8).join('\n'))}}
console.log(`\n${total} checks, ${bad} suite(s) failing · ${Math.round((Date.now()-t0)/1000)}s`);process.exit(bad?1:0);
