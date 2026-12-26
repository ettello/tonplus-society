// Reads the code without running it: names that don't exist, leftovers nobody uses, buttons with nothing behind them.
const fs=require('fs'),path=require('path');const {ESLint}=require('eslint'),globals=require('globals');
const ok=(x,m)=>console.log((x?'PASS ':'FAIL ')+m);const root=path.join(__dirname,'../..'),js=path.join(root,'src/js');
const files=fs.readdirSync(js).filter(f=>f.endsWith('.js')&&!/^21-qr/.test(f)); // 21-qr is a library
const all=fs.readdirSync(js).map(f=>fs.readFileSync(path.join(js,f),'utf8')).join('\n'),html=fs.readFileSync(path.join(root,'src/index.html'),'utf8');
(async()=>{
  // the pieces share one scope, so they're checked glued together, the way they ship
  let src='';const at=[];const big=require('../../scripts/assemble')(root).match(/<script>([\s\S]*?)<\/script>/g).sort((a,b)=>b.length-a.length)[0].slice(8,-9);
  files.forEach(f=>{const t=fs.readFileSync(path.join(js,f),'utf8'),i=big.indexOf(t);if(i>=0)at.push([big.slice(0,i).split('\n').length,f])});at.sort((a,b)=>a[0]-b[0]);src=big;
  const L=new ESLint({overrideConfigFile:true,overrideConfig:[{languageOptions:{ecmaVersion:2022,sourceType:'script',globals:{...globals.browser}},linterOptions:{reportUnusedDisableDirectives:'off'},rules:{'no-undef':2,'no-unused-vars':[2,{args:'none',caughtErrors:'none',varsIgnorePattern:'^(setVol|setVoice|setRemind)$'}],'no-dupe-keys':2,'no-dupe-else-if':2,'no-duplicate-case':2,'no-unreachable':2,'no-const-assign':2,'no-func-assign':2,'no-self-assign':2,'no-self-compare':2,'no-unsafe-negation':2,'no-unsafe-optional-chaining':2,'no-constant-condition':[2,{checkLoops:false}],'use-isnan':2,'valid-typeof':2,'no-sparse-arrays':2,'no-fallthrough':2}}]});
  const q=big.indexOf(fs.readFileSync(path.join(js,'21-qr.js'),'utf8')),qa=big.slice(0,q).split('\n').length,qb=qa+fs.readFileSync(path.join(js,'21-qr.js'),'utf8').split('\n').length;
  const M=(await L.lintText(src))[0].messages.filter(m=>!(m.line>=qa&&m.line<qb-1)),where=m=>{const a=at.filter(x=>x[0]<=m.line).pop();return a?a[1]+':'+(m.line-a[0]+1):'line '+m.line};
  ok(at.length===files.length,'every file is in the app: '+at.length);ok(!M.length,'no unknown or unused names'+(M.length?': '+M.slice(0,5).map(m=>where(m)+' '+m.message).join(' | '):''));
  // buttons
  const {JSDOM}=require('jsdom'),w=new JSDOM(fs.readFileSync(process.env.TPS_APP,'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.vercel.app/',beforeParse(w){w.scrollTo=()=>{};w.setInterval=()=>0}}).window,H=w.__T.H;
  const used=new Set([...(all+html).matchAll(/data-a="([a-z0-9]+)"/g)].map(m=>m[1])),none=[...used].filter(a=>!H[a]);ok(!none.length,'every button does something'+(none.length?': '+none.join(', '):''));
  const dead=Object.keys(H).filter(k=>!used.has(k)&&!new RegExp("['\"`]"+k+"['\"`]|H\\."+k+"\\b").test(all));ok(!dead.length,'no leftover button code'+(dead.length?': '+dead.join(', '):''));
  // a piece of state that's read but never set crashes only when someone gets there (S.chal did, at the end of every Checkout duel)
  const ghost=[];for(const V of ['S','P']){const at2=x=>new RegExp('(?<![\\w.$])'+V+'\\.'+x,'g'),use=new Set([...all.matchAll(at2('([A-Za-z_]\\w*)'))].map(m=>m[1])),set=new Set([...all.matchAll(at2('([A-Za-z_]\\w*)\\s*(?:=(?!=)|\\?\\?=|\\|\\|=|\\+\\+|--|\\+=)'))].map(m=>m[1]));use.forEach(x=>{if(!set.has(x)&&!new RegExp('[{,]\\s*'+x+'\\s*:').test(all)&&V+x!=='Psound')ghost.push(V+'.'+x)})}
  {const un=(all.match(/role="dialog"[^>]*>/g)||[]).filter(x=>!/aria-label/.test(x));ok(!un.length,'every sheet has a name for screen readers'+(un.length?': '+un.length+' without':''))}
  ok(!ghost.length,'nothing is read that is never set'+(ghost.length?': '+ghost.join(', '):''));
  // server routes
  const S=new ESLint({overrideConfigFile:true,overrideConfig:[{files:['**/*.js'],languageOptions:{ecmaVersion:2022,sourceType:'module',parserOptions:{ecmaFeatures:{jsx:true}},globals:{...globals.browser,...globals.node}},rules:{'no-undef':2,'no-dupe-keys':2,'no-unreachable':2}}]}),R=await S.lintFiles([path.join(root,'app/**/*.js')]),B=R.flatMap(f=>f.messages.map(m=>path.relative(root,f.filePath)+':'+m.line+' '+m.message));ok(R.length>5&&!B.length,'server code too'+(B.length?': '+B.slice(0,4).join(' | '):''));
  process.exit(0)})().catch(e=>{console.log('CRASH '+e.message);process.exit(1)});
