// a typed number: null if empty, false if out of range
const numIn=(v,lo,hi)=>{v=String(v||'').trim().replace(',','.');if(!v)return null;const n=Math.round(parseFloat(v)*100)/100;return isFinite(n)&&n>=lo&&n<=hi?n:false};
const H={
  view(v){S.psheet=null;S.fp=null;S.fq=null;fqStop();if(v==='profile'||v==='friends'||v==='setup'||v==='stats')frLoad();S.view=v;S.err='';S.sheet=false;S.edit=null;render();try{scrollTo(0,0)}catch(e){}},
  sheet(){S.sheet=true;render()},
  sheetx(){S.sheet=false;render();$('.gear')?.focus()},
  game(v){const s=S.setup;s.game=v;if(v==='koth'){s.mode='single';while(s.players.length<3)H.addp(true)}render()},
  kpts(v){S.setup.kpts=+v;render()},
  kst(v){S.setup.kst=+v;render()},
  mode(v){const s=S.setup;if(v==='teams'&&s.mode!=='teams'&&!s.teams.some(t=>t.emails&&t.emails.some(e=>e&&e!==ME_EMAIL)||t.bots&&t.bots.some(Boolean)))s.players.slice(0,4).forEach((n,i)=>{const t=s.teams[i%2],j=i>>1;t.members[j]=openName(n)?'Player '+((i%2)*2+j+1):n;(t.emails??=['',''])[j]=(s.pemail||[])[i]||'';(t.bots??=[null,null])[j]=(s.pbot||[])[i]||null});s.mode=v;S.err='';render()},
  series(v){S.setup.series=v==='true';render()},
  legs(v){S.setup.legs=+v;render()},
  din(v){S.setup.din=v==='true';render()},
  addp(){const s=S.setup,p=s.players;if(p.length<4){p.push('Player '+(p.length+1));(s.pbot??=[]).length=p.length-1;s.pbot.push(null);(s.pemail??=[]).length=p.length-1;s.pemail.push('')}render()},
  rmp(v){const s=S.setup;s.players.splice(+v,1);(s.pbot||[]).splice(+v,1);(s.pemail||[]).splice(+v,1);render()},
  tbot(key){
    const s=S.setup,g=slotGet(s,key);
    if(g.bots[g.i]){g.bots[g.i]=null;g.arr[g.i]=g.ti!=null?'Player '+(g.ti*2+g.i+1):'Player '+(g.i+1);g.em[g.i]=''}
    else{const lv=myBotLv(GAMES[s.series?'501':s.game]?.kind==='cricket'?'c':'x');g.bots[g.i]=lv;g.arr[g.i]=botName(s,lv);g.em[g.i]=''}
    render();
  },
  blv(v){const s=S.setup,parts=v.split(':'),d=+parts.pop(),g=slotGet(s,parts.join(':'));g.bots[g.i]=lvStep(g.bots[g.i],d);if(BT.some(t=>t&&g.arr[g.i].startsWith(t))){g.arr[g.i]='';g.arr[g.i]=botName(s,g.bots[g.i])}render()},
  usep(v){
    const s=S.setup,re=/^Player \d$/;
    if(s.mode==='teams'){for(const t of s.teams){const j=t.members.findIndex((n,k)=>re.test(n)&&!(t.bots||[])[k]);if(j>=0){t.members[j]=v;break}}}
    else{const i=s.players.findIndex((n,k)=>re.test(n)&&!(s.pbot||[])[k]);if(i>=0)s.players[i]=v;else if(s.players.length<4){s.players.push(v);(s.pbot??=[]).push(null)}}
    render();
  },
  again(){S.setup=clone(P.last);S.pstep=2;H.start()},
  start(){
    const s=S.setup;P.last=clone(s);saveP();
    if(s.mode==='teams')s.teams.forEach((t,ti)=>{t.name=t.name.trim()||'Team '+(ti+1);t.members=t.members.map((n,j)=>n.trim()||'Player '+(ti*2+j+1))});
    else s.players=s.players.map((n,i)=>n.trim()||'Player '+(i+1));
    const names=allNames(s).map(n=>n.toLowerCase());
    if(new Set(names).size<names.length){S.err='Each player needs a different name.';render();return}
    {const ems=(s.mode==='teams'?s.teams.flatMap(t=>t.emails||[]):(s.pemail||[])).map(e=>(e||'').trim().toLowerCase()).filter(Boolean);if(new Set(ems).size<ems.length){S.err='Two players have the same email.';render();return}}
    if(s.mode==='teams'&&s.teams[0].name.toLowerCase()===s.teams[1].name.toLowerCase()){S.err='Give the two teams different names.';render();return}
    const sides=s.mode==='teams'?2:s.players.length;
    const game=s.series?'501':s.game;
    if(game==='koth'&&(s.mode==='teams'||s.players.length!==3)){S.err='King of the Hill is for exactly 3 players.';render();return}
    if((game==='killer'||s.series)&&sides<2){S.err=(s.series?'A series':'Killer')+' needs at least 2 sides.';render();return}
    {const er=fbReady(s);if(er){S.err=er;render();return}P.last=clone(s);saveP()}
    S.err='';S.sheet=false;
    const cfg={...clone(s),game,legs:isMatchKind(GAMES[game].kind)||s.series?s.legs:1};
    if(s.series)cfg.sr=newSeries(sides,s.legs);
    begin(newMatch(cfg));
  },
  rematch(){
    const m=S.match;
    const cfg=cfgFrom(m,m.series?'501':m.game,m.series?newSeries(m.players.length,m.series.legs):null,undefined);
    delete cfg.starter;
    begin(newMatch(cfg,m.sample));
  },
  nextg(){
    const m=S.match,sr=clone(m.series);sr.n++;
    const starter=((sr.first??0)+sr.n)%m.players.length,g=sr.games[sr.n];
    if(!g){S.choose={sr,starter};render();return}
    begin(newMatch(cfgFrom(m,g,sr,starter),m.sample));
  },
  how(v){S.choose.how=v;render()},
  pick3(v){const c=S.choose,m=S.match,how=c.how||'alt';c.sr.games[c.sr.n]=v;
    begin(newMatch(cfgFrom(m,v,c.sr,how==='alt'?c.starter:undefined),m.sample));
    if(how==='pick'&&S.coin){S.coin={st:'pick'};render()}},
  call(v){
    const res=Math.random()<.5?'h':'t';S.coin={st:'flip',call:v,res};render();
    setTimeout(()=>{if(S.coin&&S.coin.st==='flip'){S.coin.st='done';render()}},1600);
  },
  coinskip(){S.coin={st:'pick'};render()},
  recoin(){S.coin={st:'call'};render()},
  legcoin(){count('feature:leg-coin');const m=S.match;if(!m||!m.legcard)return;m.legcard=null;m.pending='coin';m.midLeg=1;S.coin={st:'call'};S.entry='';render()},
  first(v){const m=S.match,i=+v;if(m.midLeg){m.midLeg=0;m.pending=null;if(i!==m.starter&&m.kind==='x01')m.acts.push({t:'st',p:i});m.starter=i;m.turn=i;S.coin=null;render();return}m.starter=i;m.turn=i;m.pending=null;m.cfg.starter=i;if(m.series&&m.series.n===0)m.series.first=i;S.coin=null;render()},
  key(v){
    if(S.match&&S.match.legcard)return;
    if(v==='del')S.entry=S.entry.slice(0,-1);
    else if(v==='ent'){if(S.entry==='')return;const n=calc(S.entry);if(isNaN(n)){flash('Finish the sum first');return}S.entry='';x01Enter(n);return}
    else{const last=S.entry.split(/[×+−]/).pop();if(last.length<3)S.entry=(S.entry==='0'?'':S.entry)+v}
    render();
  },
  op(v){let e=S.entry;if(v==='C')e='';else if(v==='='){const n=calc(e);if(!isNaN(n))e=String(n)}
    else if(e!==''){if(/[×+−]$/.test(e))e=e.slice(0,-1);if(v==='×2'||v==='×3'){e+=v}else if(v.length>1){e+=v}else e+=v}
    S.entry=e;render()},
  legok(v){const m=S.match;if(!m||!m.legcard)return;const p=+v;if(p!==m.starter){m.starter=p;m.turn=p;if(m.kind==='x01')m.acts.push({t:'st',p})}m.legcard=null;S.entry='';render()},
  bustk(){const m=S.match;if(!m||m.over||botTurn(m))return;S.entry='';const r=m.rem[m.turn],v=r+1,mo=minOut(r);
    if(dblTrack()&&mo){S.ask={v,dd:1,max:3,bust:true};render();return}push();x01Score(m,v);render()},
  quick(v){S.entry='';x01Enter(+v)},
  co(v){const a=S.ask;if(!a)return;a.k=+v;if(a.d>a.k)a.d=null;if(a.k===1)a.d=1;if(a.k===1||!dblTrack()||a.d){coDone()}else render()},
  dd(v){const m=S.match,a=S.ask;if(!a)return;if(a.co){a.d=+v;if(a.k)coDone();else render();return}push();S.ask=null;if(a.out)x01Out(m,a.v,a.k,+v);else x01Score(m,a.v,+v);render()},
  coX(){S.ask=null;render()},
  edit(){S.edit={};S.entry='';render()},
  editask(v,b){S.eask={i:+v,n:+b.dataset.n};S.entry='';render()},
  easkx(){S.eask=null;render()},
  easkok(){const e=S.eask;S.eask=null;S.edit={i:e.i,n:e.n};S.entry='';render()},
  editpick(v,b){S.edit={i:+v,n:+b.dataset.n};S.entry='';render()},
  editback(){S.edit={};S.entry='';render()},
  editx(){S.edit=null;render()},
  mod(v){S.mod=S.mod===+v?1:+v;render()},
  cr(v){const ti=+v,bull=CR[ti]===25,mult=bull?Math.min(2,S.mod):S.mod;S.mod=1;dart(m=>crHit(m,ti,mult),crLabel(ti,mult),mult)},
  crd(v,b){const ti=+v,mult=+b.dataset.m;dart(m=>crHit(m,ti,mult),crLabel(ti,mult),mult,true);const m=S.match;if(P.crAuto&&m&&!m.over&&m.td.length>=3&&!botTurn(m)){const mm=m,n=m.acts?m.acts.length:0;setTimeout(()=>{if(S.match===mm&&mm.td.length>=3&&!mm.over)H.crent()},450)}},
  crent(){const m=S.match;if(!m||m.over||botTurn(m)||m.drill?.fail||m.drill?.done)return;push();if(!m.td.length)m.lastT[m.turn]='No marks';for(const st of both(m,m.turn))st.cd+=3-m.td.length;nextTurn(m);render()},
  crmiss(){const m=S.match;if(!m||m.over||m.td.length||botTurn(m)||m.drill?.fail||m.drill?.done)return;push();m.lastT[m.turn]='Miss';for(const st of both(m,m.turn))st.cd+=3;nextTurn(m);render()},
  crclr(){const m=S.match;if(botTurn(m))return;let k=m.td.length;while(k-->0&&U.length)S.match=JSON.parse(U.pop());render()},
  miss(){S.mod=1;dart(m=>m.kind==='cricket'?undefined:kHit(m,-1),'Miss',0)},
  kil(v){dart(m=>kHit(m,+v),'D'+S.match.num[+v],2)},
  bob(v){const m=S.match;if(!m||m.over||botTurn(m))return;push();bobsTurn(m,+v);render()},
  endt(){const m=S.match;if(!m||m.over||!m.td.length||botTurn(m))return;push();for(const st of both(m,m.turn))st.cd+=3-m.td.length;nextTurn(m);render()},
  undo(){
    if(!U.length)return;stopBot();
    let s=JSON.parse(U.pop());
    const isBot=x=>!x.over&&!x.pending&&x.bots&&x.bots[x.turn][x.mi[x.turn]];
    while(U.length&&isBot(s))s=JSON.parse(U.pop());
    S.match=s;S.ask=null;S.entry='';S.edit=null;render();
  },
  ccr(v){S.ccs.rounds=+v;render()},cct(v){S.ccs.type=v;render()},ccm(v){S.ccs.mode=v;render()},
  drtt(v){S.drs.tt=+v;render()},drtn(v){S.drs.tn=+v;render()},drtr(v){S.drs.tr=+v;render()},drg9(v){S.drs.g9=+v;render()},
  drgo(v){const t=S.drs??={tt:20,tn:33,g9:3};S.ccHint=false;if(v==='dbl'){const ds=S.dbs??={mode:'cycle',tgt:16};const list=ds.mode==='one'?[ds.tgt]:[20, 16, 8, 10, 12, 18, 4, 25];const n=ds.n||(ds.mode==='one'?10:2);S.dr={k:'dbl',mode:ds.mode,list,li:0,vis:0,tot:ds.mode==='one'?n:n*list.length,hits:{},darts:{},hist:[]};S.view='dr';render();try{scrollTo(0,0)}catch(e){}return}if(v==='take'){tkGo();return}if(v==='ladder'){const s=P.ladStart||121;S.dr={k:v,start:s,cur:s,dn:S.ladD||9,i:0,outs:0,best:0,log:[]};S.view='dr';render();try{scrollTo(0,0)}catch(e){}return}S.dr=v==='atd'?{k:v,ti:0,darts:0,v:[],hist:[]}:v==='treble'?t.tt?{k:v,t:t.tt,n:t.tn,v:0,h:[]}:{k:v,t:0,r:t.tr||3,n:(t.tr||3)*18,v:0,h:[]}:v==='puzzle'?{k:v,i:Math.floor(Math.random()*PZ.length),st:0}:{k:v,n:t.g9,ti:0,c:0,darts:0,bs:0,bt:0,used:{},hist:[]};S.view='dr';render();try{scrollTo(0,0)}catch(e){}},
  drx(){S.dr=null;S.view='train';render()},
  drend(){const d=S.dr;if(d.k==='dbl'){dblFinish(d);return}if(d.k==='take'){tkEnd(d)}else if(d.k==='treble'&&d.v){d.cut=!d.t&&d.v*3<d.n;d.n=d.v*3;H.tbfin()}else H.drx()},
  tbin(v){const d=S.dr;d.h.push(+v);d.v++;if(d.v*3>=d.n)H.tbfin();else render()},
  tbfin(){const d=S.dr,hits=d.h.reduce((a,b)=>a+b,0),pct=Math.round(100*hits/Math.min(d.v*3,d.n)),k=(d.t||'all')+'-'+d.n;dlog('treble',pct,`${tbName(d)} · ${hits} of ${Math.min(d.v*3,d.n)} darts`);if(d.t?[33,66,99].includes(d.n):!d.cut){P.tb??={};if(P.tb[k]==null||pct>P.tb[k])P.tb[k]=pct;saveP()}d.v=Math.ceil(d.n/3);render()},
  tbundo(){const d=S.dr;d.h.pop();d.v--;render()},
  pzans(v){const d=S.dr,z=PZ[d.i%PZ.length],ok=v===z.a,me=P.pzr||1000,exp=1/(1+10**((z.r-me)/400)),nw=Math.round(me+32*((ok?1:0)-exp));d.ans=v;d.rd=[me,nw];d.st=ok?d.st+1:0;P.pzr=nw;saveP();render()},
  pznext(){const d=S.dr;let n;do n=Math.floor(Math.random()*PZ.length);while(n===d.i%PZ.length);d.i=n;d.ans=null;render();try{scrollTo(0,0)}catch(e){}},
  rules(){S.rules=true;render()},rulesx(){S.rules=false;render()},
  gear(){S.view='settings';S.sp='';render();try{scrollTo(0,0)}catch(e){}},
  sp(v){S.sp=v||'';S.del=null;render();try{scrollTo(0,0)}catch(e){}},
  qk(v){S.qk=v;render()},
  tsize(v){S.tsize=v;P.tsize=v;saveP();render()},
  bhow(){S.bhow=true;render()},bhowx(){S.bhow=false;render()},
  bsheet(){S.bsheet=true;render()},bsheetx(){S.bsheet=false;render()},
  dopen(v){S.dsave=false;S.dsheet=v;render()},dclose(){S.dsheet=null;S.dsave=false;render()},
  dstart(){const k=S.dsheet;S.dsheet=null;S.dsave=false;if(k==='loose'){const m=S.sess?S.sess.mins[S.sess.i]:(S.lsm||4);S.dr={k:'loose',m,end:Date.now()+m*60000};S.view='dr';render();try{scrollTo(0,0)}catch(e){}return}if(k==='cc'){(S.ccs??={rounds:5,type:'mix',mode:'solo',opp:''}).mode='solo';H.ccgo()}else if(k==='pz')H.pzgo();else if(k==='sit')begin(drillMatch('sit'));else if(k==='gate')H.gatego();else if(k==='bobs')H.drill('bobs');else H.drgo(k)},
  ladd(v){S.ladD=+v;render()},
  ladin(v){const d=S.dr,n=d.cur,k=+v;let next=k?Math.min(170,n+10):Math.max(2,n-1);while(!minOut(next)&&next>2)next+=k?-1:-1;d.log.push({n,k,next,prev:{cur:d.cur,outs:d.outs,best:d.best}});if(k){d.outs++;d.best=Math.max(d.best,n)}d.cur=next;d.i++;S.ccHint=false;
    if(d.i>=10)dlog('ladder',d.best,`Start ${d.start} · ${d.dn} darts · ${d.outs}/10 out`);render()},
  ladundo(){const d=S.dr,x=d.log.pop();if(!x)return;Object.assign(d,x.prev);d.i--;render()},
  dbm(v){S.dbs.mode=v;S.dbs.n=0;render()},dbt(v){S.dbs.tgt=+v;render()},dbn(v){S.dbs.n=+v;render()},
  dbin(v){const d=S.dr,t=d.list[d.li];if(d.over)return;d.hist.push(JSON.stringify({hits:d.hits,darts:d.darts,li:d.li,vis:d.vis}));d.darts[t]=(d.darts[t]||0)+3;d.hits[t]=(d.hits[t]||0)+Math.max(0,Math.min(3,+v||0));d.vis=(d.vis||0)+1;if(d.vis>=d.tot){dblFinish(d);return}d.li=(d.li+1)%d.list.length;render()},
  dbundo(){const d=S.dr,x=d.hist.pop();if(x)Object.assign(d,JSON.parse(x));render()},
  atdin(v){const d=S.dr,T=[...Array(20)].map((_,i)=>i+1).concat(25);d.hist.push(JSON.stringify({ti:d.ti,darts:d.darts,v:d.v}));if(d.v.length>=3)d.v=[];d.v.push({l:T[d.ti]===25?'Bull':'D'+T[d.ti],h:+v});d.darts++;if(+v)d.ti++;
    if(d.ti>=T.length){dlog('atd',d.darts,'D1 to Bull');if(P.atd==null||d.darts<P.atd){P.atd=d.darts;saveP()}}render()},
  atdundo(){const d=S.dr,h=d.hist.pop();if(h)Object.assign(d,JSON.parse(h));render()},
  g9(v){const d=S.dr,T=[20,19,18,17,16,15],t=T[d.ti];d.hist.push(JSON.stringify({...d,hist:[]}));d.darts++;d.used[t]=(d.used[t]||0)+1;if(+v){d.c++;if(d.c>=d.n){d.ti++;d.c=0}}else d.c=0;render()},
  g9bull(v){const d=S.dr;d.hist.push(JSON.stringify({...d,hist:[]}));d.darts+=3;d.bt++;d.bs=+v?d.bs+1:0;if(d.bs>=3){d.over=true;dlog('nine',d.darts,`${d.n} in a row`);P.g9??={};if(P.g9[d.n]==null||d.darts<P.g9[d.n])P.g9[d.n]=d.darts;saveP()}render()},
  g9undo(){const d=S.dr,h=d.hist.pop();if(!h)return;const o=JSON.parse(h);o.hist=d.hist;S.dr=o;render()},
  pzgo(){begin(drillMatch('pz'))},pznew(){const m=S.match;push();m.drill.last='';pzStart(m);render()},gatego(){begin(drillMatch('gate'))},
  pathgo(v){if(v==='bot301'){const bl=isNew()?11:1;begin(newMatch({game:'301',mode:'single',rated:!isNew(),players:[ME,btOf(bl)],pemail:[ME_EMAIL,''],pbot:[null,bl],legs:1,din:false,starter:0}));return}
    if(v==='dbl'){S.dbs={mode:'cycle',tgt:16,n:1}}if(v==='cc'){S.ccs={rounds:3,type:'2',mode:'solo',opp:''}}if(v==='treble'){S.drs={...(S.drs||{}),tt:20,tn:33,g9:3}}S.view='train';S.dsheet=v;H.dstart()},
  pathx(){P.pathHide=true;saveP();render()},
  gloss(){S.glossFrom=S.view;S.rules=false;S.view='gloss';render();try{scrollTo(0,0)}catch(e){}},
  back(){S.view=S.glossFrom||'home';render()},
  routes(v){P.routes=v;saveP();render()},
  shared(){P.shared=!P.shared;LASTACT=Date.now();saveP();render()},
  syncnow(){SB.dirty=true;syncNow().then(render)},
  signout(){if(S.soConf){S.soConf=0;signOutNow('manual')}else{S.soConf=1;render();setTimeout(()=>{if(S.soConf){S.soConf=0;render()}},5000)}},
  fbback(){fbKeep();S.view=S.fbBack||'home';render()},
  fbopen(){S.fbFrom=S.view;S.fbBack=S.view;S.fbDone='';S.view='fb';render();try{scrollTo(0,0)}catch(e){}},
  fbr(v){fbKeep();S.fb.r=+v;render()},
  fba(v){fbKeep();const a=S.fb.a,i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);render()},
  fbimgx(i){S.fb.imgs.splice(+i,1);render()},
  async fbsend(){fbKeep();const txt=fbText(),imgs=S.fb.imgs||[];try{await rpc('send_feedback',{p_body:txt,p_meta:{v:VERSION_TAG,email:ME_EMAIL||null,level:LVL(),imgs}});S.fbDone=`Thanks! Sent${imgs.length?` with ${imgs.length} screenshot${imgs.length>1?'s':''}`:''}. You can send another any time.`;S.fb={a:[],t:'',r:0,imgs:[]};render();return}catch(e){}try{if(navigator.share){await navigator.share({title:'Ton+ Society feedback',text:txt});S.fbDone='Thanks! Sent. You can send another any time.';S.fb={a:[],t:'',r:0}}else{await navigator.clipboard.writeText(txt);S.fbDone='Copied. Paste it into a text or email to send it.'}}catch(e){if(e&&e.name==='AbortError')return;try{await navigator.clipboard.writeText(txt);S.fbDone='Copied. Paste it into a text or email to send it.'}catch(_){S.fbDone='Could not open sharing. Screenshot this page and send it instead.'}}render()},
  coachx(){const m=S.match;if(!m)return;if(m.walk!=null&&m.walk<WALK().length-1){m.walk++;m.coachMsg=WALK()[m.walk]}else{m.coachMsg=null;if(m.walk!=null){m.walk=null;P.seenWalk=1;saveP()}}render()},
  pdmod(v){S.pdMod=S.pdMod===+v?1:+v;render()},
  pdn(v){const m=S.match;if(!m||m.over||botTurn(m))return;S.pdD=S.pdD||[];if(S.pdD.length>=3)return;const n=+v,mod=n===0?1:(S.pdMod||1);if(n===25&&mod===3)return;S.pdD.push({n,m:mod,v:n*mod});S.pdMod=1;render()},
  pdback(){if(S.pdD&&S.pdD.length){S.pdD.pop();render()}else H.undo()},
  pdent(){pdSubmit()},
  pdmiss(){S.pdD=[{n:0,m:1,v:0},{n:0,m:1,v:0},{n:0,m:1,v:0}];pdSubmit()},
  pdtog(){P.pdMode=!(P.pdMode??isNew());S.pdD=[];S.entry='';saveP();render()},
  tipsx(){P.newTips=false;saveP();render()},
  obnext(){S.ob.step++;render();try{scrollTo(0,0)}catch(e){}},
  obsign(){const o=S.ob;o.country=o.country||'US';const _=0,e=(o.email||'').trim().toLowerCase(),n=(o.name||'').trim();o.err='';
    if(!validEmail(e))o.err='Enter a valid email.';else if(P.accounts[e])o.err='That email is already a member.';
    else if(!n)o.err='Add your name.';else if(Object.values(P.accounts).some(a=>a.name.toLowerCase()===n.toLowerCase())){const taken=n;let k=2;while(Object.values(P.accounts).some(a=>a.name.toLowerCase()===(taken+' '+k).toLowerCase()))k++;o.err=`"${taken}" is taken. Try "${taken} ${k}" or "${taken} ${String.fromCharCode(65+Math.floor(Math.random()*26))}."`}
    else if(!/^\d{4}$/.test(o.pin||''))o.err='Your PIN needs exactly 4 digits.';
    else if(cloudOK()&&(o.word||'').trim().length<3)o.err='Add a security word (at least 3 letters). It lets you reset a forgotten PIN.';
    if(o.err||o.busy){render();return}
    const done=res=>{o.busy=false;
      if(res.err&&!isOff(res.err)){o.err=/already a member/i.test(res.err.message)?'That email is already a member. Tap "Sign in" below.':/name is taken/i.test(res.err.message)?`"${n}" is taken in the club. Try "${n} ${2+Math.floor(Math.random()*8)}".`:res.err.message;render();return}
      const wasGuest=P.me&&P.me.guest;if(wasGuest){mineMove('guest@tonplus.local',e);P.profiles[e]=P.profiles['guest@tonplus.local']||P.profiles[e];delete P.profiles['guest@tonplus.local'];delete P.accounts['guest@tonplus.local']}
      P.accounts[e]={name:n,no:res.no||nextNo(),...(res.ok?{}:{pin:o.pin}),ph:pinHash(e,o.pin),country:o.country,me:true};P.me={email:e,name:n,country:o.country,mkt:!!o.mkt,joined:Date.now()};if(wasGuest)SB.dirty=true;ME=n;ME_EMAIL=e;P.synced=res.ok?1:0;saveP();o.step=4;render();try{scrollTo(0,0)}catch(err){}};
    o.busy=true;render();
    sbCfg().then(c=>{if(!c){done({err:Error('offline')});return}
    rpc('sign_up',{p_device:devId(),p_email:e,p_name:n,p_pin:o.pin,p_country:o.country,p_level:null,p_marketing:!!o.mkt,p_data:{}}).then(r=>{rpc('set_word',{p_device:devId(),p_pin:o.pin,p_word:o.word||''}).then(w=>{if(w&&w.ok){P.hasWord=true;saveP()}},()=>{});return {ok:1,no:r.member_no}},err=>({err}))
    .then(done)})},
  wb2(v){S.setup.wb2=v==='on';render()},
  myroute(v){const r=+v,cur=(P.myRoutes||{})[r]||'';const t=prompt(`Your route for ${r}? e.g. T20 S16 D20 or Bull. Leave empty to use the suggested one.`,cur);if(t==null)return;P.myRoutes??={};const s=t.trim().toUpperCase().replace(/\s+/g,' ');if(s){P.myRoutes[r]=s;count('feature:my-route')}else delete P.myRoutes[r];saveP();render()},
  drnext(v){const i=DORDER.indexOf(v),n=DORDER[(i+1)%DORDER.length];S.dr=null;S.view='train';S.dsheet=n;render()},
  drshare(v){const L=(P.dlog&&P.dlog[v])||[],x=L[L.length-1];if(!x)return;const txt=v==='take'&&tkShare()||`${DMETA[v][0]}: ${x.v} (${DMETA[v][1]})${x.lab?' · '+x.lab:''} on Ton+ Society`;shareText({text:txt,url:location.origin},txt+' '+location.origin)},
  invite(){const txt=`Join me on Ton+ Society, a free darts scorer and trainer: ${location.origin}`;shareText({title:'Ton+ Society',text:txt,url:location.origin},txt)},
  wnx(){P.seenVer=APPV;saveP();render()},
  sharecard(){if(S.match)shareCard(S.match)},
  cardx(){S.cardUrl=null;render()},
  crauto(v){P.crAuto=v==='on';saveP();render()},
  crset(v){P.crAuto=v==='on';saveP();render()},
  botalt(){const m=S.match;if(!m)return;const hi=m.bots[0][0]?1:0;m.alt=1;P.botAlt=1;saveP();count('feature:bot-alt');H.first(String(hi))},
  botaltset(v){P.botAlt=v==='on'?1:0;saveP();render()},
  autoalt(v){P.autoAlt=v==='on';saveP();render()},
  pdset(v){P.pdMode=v==='on';saveP();render()},
  wchide(){P.wcHide=1;saveP();render()},
  a2hs(){P.a2hsDone=1;saveP();S.a2hsHelp=1;render()},
  lvlset(v){if(!P.me){(P.guestLv=v);saveP();render();return}P.me.level=v;if(v!=='new')P.pdMode=false;P.lvlNo=0;saveP();render()},
  lvlno(){P.lvlNo=Date.now();saveP();render()},
  obskip(){S.ob.step=3;render()},
  obguest(){count('feature:guest-game');P.accounts['guest@tonplus.local']={name:'Guest',me:true};P.me={guest:true,email:'guest@tonplus.local',name:'Guest',level:'beginner',joined:Date.now()};ME='Guest';ME_EMAIL='guest@tonplus.local';saveP();S.ob=null;S.setup=freshSetup();S.view='setup';S.pstep=2;render();try{scrollTo(0,0)}catch(e){}},
  objoinguest(){S.ob={step:3,email:'',name:'',pin:'',country:'US',mkt:false,gavg:60,fromGuest:1};S.view='welcome';render();try{scrollTo(0,0)}catch(e){}},
  fpgo(){S.ob={...S.ob,step:'fp',err:'',sent:false,code:'',pin:'',word:''};render()},
  fpword(){const o=S.ob,e=(o.email||'').trim().toLowerCase();o.err='';if(!validEmail(e))o.err='Enter your email.';else if((o.word||'').trim().length<3)o.err='Enter your security word.';else if(!/^\d{4}$/.test(o.pin||''))o.err='Choose a 4-digit PIN.';if(o.err){render();return}
    o.busy=true;render();rpc('reset_pin_word',{p_device:devId(),p_email:e,p_word:o.word,p_new:o.pin}).then(j=>{o.busy=false;if(!j||!j.ok){o.err=(j&&j.error)||'Could not reset. Try again.';render();return}count('feature:pin-word');o.step='si';o.word='';o.note='New PIN saved. Signing you in…';H.obsignin()},x=>{o.busy=false;o.err=isOff(x)?"You're offline. Try again when you're connected.":"PIN reset isn't switched on yet. Ask the club admin to reset your PIN.";render()})},
  fpsend(){const o=S.ob,e=(o.email||'').trim().toLowerCase();o.err='';if(!validEmail(e)){o.err='Enter your email.';render();return}o.busy=true;render();
    fetch('/api/pin-reset',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({step:'send',email:e})}).then(r=>r.json()).then(j=>{o.busy=false;if(j.off)o.err="PIN emails aren't switched on yet. Ask the club admin to reset your PIN.";else if(!j.ok)o.err=j.error||'Could not send. Try again.';else{o.sent=true;count('feature:pin-email')}render()},()=>{o.busy=false;o.err="You're offline. Try again when you're connected.";render()})},
  fpset(){const o=S.ob,e=(o.email||'').trim().toLowerCase();o.err='';if(!/^\d{6}$/.test(o.code||''))o.err='Enter the 6-digit code from the email.';else if(!/^\d{4}$/.test(o.pin||''))o.err='Choose a 4-digit PIN.';if(o.err){render();return}o.busy=true;render();
    fetch('/api/pin-reset',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({step:'reset',email:e,code:o.code,pin:o.pin})}).then(r=>r.json()).then(j=>{o.busy=false;if(!j.ok){o.err=j.error||'Could not reset. Try again.';render();return}o.step='si';o.note='New PIN saved. Signing you in…';H.obsignin()},()=>{o.busy=false;o.err="You're offline. Try again when you're connected.";render()})},
  obsi(){S.ob={...S.ob,step:'si',err:'',pin:''};render()},
  objoin(){S.ob={...S.ob,step:3,err:'',pin:''};render()},
  obsignin(){const o=S.ob,e=(o.email||'').trim().toLowerCase();o.err='';o.note='';
    if(!validEmail(e))o.err='Enter your email.';else if(!/^\d{4}$/.test(o.pin||''))o.err='Enter your 4-digit PIN.';
    if(o.err||o.busy){render();return}o.busy=true;render();
    rpc('sign_in',{p_device:devId(),p_email:e,p_pin:o.pin}).then(r=>{o.busy=false;
      P.accounts[e]={name:r.name,no:r.member_no,country:r.country,me:true};P.me={email:e,name:r.name,country:r.country,joined:Date.parse(r.since)||Date.now(),level:r.level||'intermediate'};
      ME=r.name;ME_EMAIL=e;P.evCur=0;applyBlob(e,r.data);if(!P.me.level)P.me.level='intermediate';if(r.crest)S.crest=r.crest;P.synced=1;saveP();S.ob=null;S.setup=freshSetup();S.view='home';render();try{scrollTo(0,0)}catch(err){}setTimeout(syncNow,300)},
    err=>{o.busy=false;o.pin='';o.err=isOff(err)?'No connection. Signing in needs the internet.':err.message;render()})},
  obl(v){P.me.level=v;P.pdMode=v==='new';S.ob.gavg={new:40,beginner:50,intermediate:60,expert:80}[v];S.coHint=v!=='expert';P.coHint=S.coHint;if(v==='new')P.newTips=true;saveP();S.ob.step=5;render();try{scrollTo(0,0)}catch(e){}},
  obavg(v){S.ob.gavg=+v;S.ob.gavgc='';render()},obself(v){S.ob.self=v==='?'?'?':+v;S.ob.selfc='';render()},
  obmavg(v){S.ob.gmpr=+v;S.ob.gmprc='';render()},obmself(v){S.ob.mself=v==='?'?'?':+v;S.ob.mselfc='';render()},
  ob01(){const o=S.ob;o.err='';const a=numIn(o.selfc,10,120),t=numIn(o.gavgc,10,120);if(a===false){o.err='Type an average between 10 and 120.';render();return}if(t===false){o.err='Type a target between 10 and 120.';render();return}
    if(a!=null)o.self=a;if(t!=null)o.gavg=t;o.step=6;render();try{scrollTo(0,0)}catch(e){}},obrank(v){S.ob.grank=v;render()},
  obdone(){const o=S.ob;o.err='';const m=numIn(o.mselfc,0.2,6),g=numIn(o.gmprc,0.2,6);if(m===false||g===false){o.err='Type an MPR between 0.2 and 6.';render();return}if(m!=null)o.mself=m;if(g!=null)o.gmpr=g;
    P.me.goal={avg:o.gavg,mpr:o.gmpr??2.5};if(o.self&&o.self!=='?')P.me.selfAvg=o.self;if(o.mself&&o.mself!=='?')P.me.selfMpr=o.mself;saveP();const tour=S.ob.tour!==false;S.ob=null;S.setup=freshSetup();S.view='home';if(tour){count('feature:tour-start');return tourGo(0)}render();try{scrollTo(0,0)}catch(e){}},
  startover(){if(!S.rsure){S.rsure=true;render();return}try{localStorage.removeItem(LS)}catch(e){}location.reload()},
  chalplay(v){const s=S.ccs??={rounds:5,type:'mix',mode:'solo',opp:''};s.mode='solo';S.ccFrom='battles';H.ccgo();S.cc.fixed=10;S.cc.chal=S.chal[+v].who;render()},
  ccgo(){S.bsheet=false;S.chE='';vtClr();const s=S.ccs??={rounds:5,type:'mix',mode:'solo',opp:''},bt=s.mode==='battle';S.ccFrom=S.view==='cc'?S.ccFrom:S.view==='battles'?'battles':'train';S.ccHint=false;S.cc={rounds:s.rounds,type:s.type,battle:bt,players:bt?[ME,(s.opp||'').trim()||'Player 2']:[ME],nums:[ccPick(s.type)],i:0,turn:0,res:bt?[[],[]]:[[]],hist:[]};S.view='cc';render();try{scrollTo(0,0)}catch(e){}},
  cchint(){S.ccHint=true;render()},
  ccin(v){const c=S.cc;ccHist(c);c.res[c.turn].push(+v);
    if(c.battle&&c.turn===0){c.turn=1;S.chE='';S.ccHint=false;render();return}
    ccGoOn(c)},
  ccundo(){const c=S.cc,h=c.hist.pop();if(!h)return;vtClr();Object.assign(c,JSON.parse(h));render()},
  ccend(){const c=S.cc;if(c.battle&&c.turn===1){c.res[0].pop()}c.turn=0;if(!c.res[0].length){S.view=S.ccFrom||'train';S.cc=null;render();return}c.over=true;ccSave(c);render()},
  ccx(){S.cc=null;S.view=S.ccFrom||'train';render()},
  dstat(v){S.dstat=v||null;render();try{scrollTo(0,0)}catch(e){}},
  vsf(v){S.vsF=v;render()},lbk(v){S.lbK=v;render()},
  stab(v){S.dstat=null;S.achd=null;if(S.stab==='ach'&&v!=='ach')S.achNew=[];S.stab=v;if(v==='ach'&&P.ach&&P.ach.n){P.ach.n=0;saveP()}render()},
  trend(v){S.trend=v;render()},
  speed(v){S.speed=v;P.speed=v;saveP();render()},
  tapout(){const m=S.match;if(P.tapOut===false||!m||m.over||m.pending||m.legcard||botTurn(m)||S.entry!==''||m.kind!=='x01')return;const r=m.rem[m.turn];if(r>170||!minOut(r))return;x01Enter(r)},
  tapo(v){P.tapOut=v==='on';saveP();render()},
  cotrack(){S.view='settings';S.sp='scoring';render();try{scrollTo(0,0)}catch(e){}},
  dbltk(v){P.dblTrack=v==='on';saveP();render()},
  cohint(v){S.coHint=v==='true';P.coHint=S.coHint;saveP();render()},
  review(v){S.review=v==='1';render();try{scrollTo(0,0)}catch(e){}},
  tab(v){S.fp=null;S.fq=null;fqStop();if(v==='home'||v==='play'||v==='stats')frLoad();if(v==='play'){const g=S.match&&!S.match.over&&!S.match.sample&&!S.match.drill&&S.match.kind!=='bobs';S.view=g?'game':'setup';if(!g)S.pstep=2}else S.view=v;S.sheet=false;S.edit=null;render();try{scrollTo(0,0)}catch(e){}},
  tfocus(v){S.tfocus=v;render()},
  tadj(){S.tadj=!S.tadj;S.ted=null;render()},
  tmin(v){S.tmin=+v;render()},
  coachv(v){S.coachv=v;render()},
  sound(v){S.sound=v;render()},
  entry2(v){S.entry2=v;render()},
  lsm(v){S.lsm=+v;render()},
  lsdone(){const d=S.dr;if(!d)return;d.over=true;count('drill:loose');if(S.sess)H.sessnext();else render()},
  lsadd(){const d=S.dr;if(!d)return;d.end+=60000;d.m++;if(S.sess)S.sess.end+=60000;render()},
  trainstart(){const p=plan();S.sess={keys:p.map(x=>x[3]),mins:p.map(x=>parseInt(x[1])||5),i:0};sessGo()},
  sessback(){const s=S.sess;S.sessMenu=false;const k=s.keys[s.i];if(k==='cc'&&S.cc&&!S.cc.over){S.view='cc'}else if(['treble','atd','ladder','take','nine','dbl'].includes(k)&&S.dr&&S.dr.k===k){S.view='dr'}else if(S.match&&!S.match.over&&((S.match.drill&&S.match.drill.k===k)||(k==='bobs'&&S.match.kind==='bobs'))){S.view='game'}else{const left=s.end-(s.pausedAt||Date.now());sessGo();s.end=Date.now()+left}render()},
  sessmenu(){if(S.sess){S.sessMenu=true;render()}},sessclose(){S.sessMenu=false;render()},
  sessadd(v){const s=S.sess;s.end=Math.max(Date.now(),s.end)+(+v)*60000;s.up=false;S.sessMenu=false;render()},
  sessnext(){if(S.dr&&S.dr.k==='take')tkSave(S.dr);const s=S.sess;s.i++;if(s.i>=s.keys.length){S.sess=null;S.sessMenu=false;if(s.mins.reduce((a,b)=>a+b,0)>=10)P.taskDone=dayNo();saveP();S.match=null;S.dr=null;S.cc=null;S.view='train';render();flashT('Session complete');return}sessGo()},
  sessend(){S.sess=null;S.sessMenu=false;render()},
  drill(v){begin(newMatch({game:v,mode:'single',players:[ME],pemail:[ME_EMAIL],pbot:[null],legs:1,din:false}))},
  quickbot(v){let lv=myBotLv('x');if(v==='up')lv=lvStep(lv,1);count('feature:bot-'+(v==='up'?'challenge':'mine'));begin(newMatch({game:isNew()?'301':'501',rated:!isNew(),mode:'single',players:[ME,btOf(lv)],pemail:[ME_EMAIL,''],pbot:[null,lv],legs:1,din:false}))},
  pstep(v){if(+v===3){const s=S.setup;const names=(s.mode==='teams'?s.teams.flatMap(t=>t.members):s.players).map(n=>n.trim().toLowerCase());if(names.some(n=>!n)){S.err='Every player needs a name.';render();return}if(new Set(names).size<names.length){S.err='Each player needs a different name.';render();return}}S.err='';S.pstep=+v;render();try{scrollTo(0,0)}catch(e){}},
  pgame(v){if(v==='chicago')S.setup.series=true;else{S.setup.series=false;S.setup.game=v;if(v==='koth'){const s=S.setup;s.mode='single';while(s.players.length<3){s.players.push('Player '+(s.players.length+1));(s.pbot??=[]).length=s.players.length-1;s.pbot.push(null);(s.pemail??=[]).length=s.players.length-1;s.pemail.push('')}while(s.players.length>3)dropSpot('s:'+(s.players.length-1))}}S.err='';S.pstep=1;S.pq='';S.pall=0;render();try{scrollTo(0,0)}catch(e){}},
  pause(){S.pause=true;render()},
  pausex(){S.pause=false;S.pnext=null;render()},
  askdiscard(){S.pause='confirm';render()},
  leave(){S.pause=false;S.view='home';render();try{scrollTo(0,0)}catch(e){}},
  discard(v){const m=S.match;
    if(m&&isRated(m)&&v!=='nc'){const all=humansIn(m),hs=v!=null&&v!==''&&all.length>1?[+v]:all;
      hs.forEach(i=>{if(m.emails[i][0])prof(m.emails[i][0]).games++});if(hs.length===1)rateMatch(m,hs[0]);
      P.log.unshift({d:new Date().toLocaleDateString(undefined,{month:'short',day:'numeric'}),g:GAMES[m.game].name,w:'Forfeit',s:hs.map(i=>m.players[i]).join(', ')+' quit a rated match (counted as a loss)'});P.log=P.log.slice(0,30);saveP()}
    endGame(S.pnext||'end')},
  newg(){S.pstep=2;H.view('setup')},
  rankok(){S.rankup=null;document.querySelector('.rankup')?.remove();render()},
  crest(v){S.crest=v;render()},
  rated(v){S.setup.rated=v==='true';render()},
  psopen(v){const g=slotGet(S.setup,v),e=(g.em[g.i]||'').trim().toLowerCase();S.psheet={key:v,step:'email',email:P.accounts[e]?'':e,name:P.accounts[e]?'':(/^Player \d$/.test(g.arr[g.i])?'':g.arr[g.i])};render();frLoad()},
  psclose(){const ps=S.psheet;if(ps&&ps.added)dropSpot(ps.key);S.psheet=null;render()},
  psback(){if(!S.psheet)return;const ps=S.psheet={...S.psheet};ps.step='email';ps.busy=false;ps.err='';ps.pin='';ps.tries=ps.tries||0;psDraw()},
  psrecent(v){const ps=S.psheet,e=v;frAcct(e);ps.email=e;ps.err='';ps.pin='';ps.tries=PTR[e]||0;if(pinFresh(e)){H.psdone();return}ps.step='pin';psDraw()},
  psfind(){const ps=S.psheet,e=(ps.email||'').trim().toLowerCase();ps.err='';
    if(ps.busy)return;if(e&&e===ME_EMAIL){H.psme();return}
    if(!validEmail(e)){ps.err='That email doesn\'t look right.';psDraw();return}
    const s=S.setup,used=(s.mode==='teams'?s.teams.flatMap((t,ti)=>(t.emails||[]).map((x,j)=>[`t:${ti}:${j}`,x])):(s.pemail||[]).map((x,i)=>[`s:${i}`,x])).some(([k,x])=>k!==ps.key&&(x||'').toLowerCase()===e);
    if(used){ps.err='That player is already in this game.';psDraw();return}
    ps.email=e;if(P.accounts[e]&&!P.accounts[e].remote&&(P.accounts[e].me||/@example\.com$/.test(e)||!SB.cfg)){ps.step='found';psDraw();return}
    ps.busy=true;psDraw();
    rpc('find_player',{p_email:e}).then(r=>{if(S.psheet!==ps)return;ps.busy=false;if(r){memberIn(e,r);ps.step='found'}else ps.step=P.accounts[e]&&P.accounts[e].pending?'found':'new';psDraw()},
      err=>{if(S.psheet!==ps)return;ps.busy=false;ps.step=P.accounts[e]?'found':'new';ps.off=isOff(err);psDraw()})},
  pssend(){const ps=S.psheet;if(ps.step==='new'&&!(ps.name||'').trim()){ps.err='Add a name first.';psDraw();return}ps.err='';ps.pin='';ps.step=ps.step==='new'?'pin1':'pin';ps.tries=PTR[ps.email]||0;psDraw()},
  pinkey(v){const ps=S.psheet;if(!ps||ps.busy)return;ps.err='';ps.pin=ps.pin||'';
    if(v==='del'){ps.pin=ps.pin.slice(0,-1);psDraw();return}
    if(ps.pin.length>=4)return;ps.pin+=v;
    if(ps.pin.length<4){psDraw();return}
    if(ps.step==='pin'&&P.accounts[ps.email].remote){const pin=ps.pin;ps.busy=true;psDraw();
      rpc('confirm_player',{p_device:devId(),p_email:ps.email,p_pin:pin}).then(r=>{if(S.psheet!==ps)return;ps.busy=false;(P.confirms??={})[ps.email]={t:r.confirm,exp:Date.now()+12*3600e3};H.psdone()},
        err=>{if(S.psheet!==ps)return;ps.busy=false;ps.pin='';ps.err=isOff(err)?"No connection, so this PIN can't be checked. Add them as a guest for now.":err.message;psDraw()});return}
    if(ps.step==='pin'){if(pinOk(ps.email,ps.pin)){H.psdone();return}ps.tries=PTR[ps.email]=(ps.tries||0)+1;ps.pin='';ps.err=ps.tries>=5?'':`Wrong PIN. ${5-ps.tries} ${5-ps.tries===1?'try':'tries'} left.`;psDraw();return}
    if(ps.step==='pin1'){ps.pin1=ps.pin;ps.pin='';ps.step='pin2';psDraw();return}
    if(ps.step==='pin2'&&ps.pin===ps.pin1&&SB.cfg&&navigator.onLine!==false){ps.busy=true;psDraw();
      rpc('create_player',{p_device:devId(),p_email:ps.email,p_name:ps.name.trim(),p_pin:ps.pin1}).then(r=>{if(S.psheet!==ps)return;ps.busy=false;P.accounts[ps.email]={name:r.name,no:r.member_no,remote:1};(P.confirms??={})[ps.email]={t:r.confirm,exp:Date.now()+12*3600e3};H.psdone()},
        err=>{if(S.psheet!==ps)return;ps.busy=false;if(isOff(err)){H.psdone();return}ps.pin='';ps.pin1='';ps.step=/name is taken/i.test(err.message)?'new':'pin1';ps.err=/name is taken/i.test(err.message)?'That name is taken in the club. Pick another.':err.message;psDraw()});return}
    if(ps.step==='pin2'){if(ps.pin===ps.pin1){H.psdone();return}ps.pin='';ps.pin1='';ps.step='pin1';ps.err="PINs didn't match. Start again.";psDraw()}},
  psdone(){const ps=S.psheet,s=S.setup,g=slotGet(s,ps.key);P.recent=[ps.email,...(P.recent||[]).filter(e=>e!==ps.email)].slice(0,8);P.pinOk??={};if(P.pinKeep===true||ps.step==='email')P.pinOk[ps.email]=Date.now();else delete P.pinOk[ps.email];if(!P.accounts[ps.email])P.accounts[ps.email]={name:ps.name.trim(),no:nextNo(),ph:pinHash(ps.email,ps.pin1),pending:Date.now()};saveP();
    g.em[g.i]=ps.email;g.arr[g.i]=P.accounts[ps.email].name;S.psheet=null;S.err='';render()},
  psforgot(){const ps=S.psheet;ps.err='';ps.pin='';ps.step='forgot';psDraw()},
  psconfirm(){const ps=S.psheet;if((ps.codeIn||'').trim()!==ps.code){ps.err='That code doesn\'t match. Check the email and try again.';psDraw();return}
    const s=S.setup,g=slotGet(s,ps.key);if(!P.accounts[ps.email]){P.accounts[ps.email]={name:ps.name.trim(),no:nextNo()};saveP()}
    g.em[g.i]=ps.email;g.arr[g.i]=P.accounts[ps.email].name;S.psheet=null;S.err='';render()},
  psguest(){S.psheet.step='guest';psDraw()},
  psguestok(){const ps=S.psheet,g=slotGet(S.setup,ps.key);g.em[g.i]='';g.arr[g.i]=(ps.name||'').trim()||(g.ti!=null?'Player '+(g.ti*2+g.i+1):'Player '+(g.i+1));S.psheet=null;render()},
  fmt(v){const s=S.setup;s.fmt=v;if(v==='bo'&&![1,3,5,7].includes(s.legs))s.legs=3;if(v==='sets'&&![3,5].includes(s.legs))s.legs=3;render()},
  sets(v){S.setup.sets=+v;render()},
  cs(v){S.setup.cstart=v==='c'?701:null;render()},
  hc(v){const s=S.setup;s.hc=v==='true';if(s.hc)s.hcv=hcSuggest(s);render()},
  mdel(v){const x=(P.matches||[]).find(y=>y.id===+v);if(!x)return;const em=(x.emails||[]).filter(Boolean),opp=em.filter(e=>e!==ME_EMAIL);S.mdelAsk={mid:x.mid,id:x.id,e:opp[0]||null,pin:'',notMine:em.length>0&&em.indexOf(ME_EMAIL)<0};render()},
  mdelx(){S.mdelAsk=null;render()},
  mdelgo(){const A=S.mdelAsk;if(!A||A.busy)return;const pe=document.querySelector('[data-mdpin]');if(pe)A.pin=pe.value;A.err='';
    const done=()=>{const rec=P.mdel[A.mid];if(!rec){A.err='This match can no longer be deleted.';render();return}const dv=devId();
      Object.entries(rec.d).forEach(([e,d])=>{const n=negate(d);n.undo=A.mid;if(e===ME_EMAIL||!P.accounts[e]?.remote){applyEvent(prof(e),n);return}const tok=confirmTok(e);if(tok)outbox('push_event',{p_device:dv,p_email:e,p_confirm:tok,p_payload:n})});
      delete P.mdel[A.mid];P.matches=(P.matches||[]).filter(y=>y.id!==A.id);if(cloudOK()||P.confirms)outbox('delete_match',{p_device:dv,p_id:A.mid});count('feature:match-deleted');SB.dirty=true;S.mdelAsk=null;saveP();acTrim();S.view='stats';render()};
    if(!A.e){done();return}
    if(!/^\d{4}$/.test(A.pin||'')){A.err='Enter their 4-digit PIN.';render();return}
    if(P.accounts[A.e]&&P.accounts[A.e].remote){A.busy=true;render();rpc('confirm_player',{p_device:devId(),p_email:A.e,p_pin:A.pin}).then(r=>{A.busy=false;(P.confirms??={})[A.e]={t:r.confirm,exp:Date.now()+12*3600e3};done()},err=>{A.busy=false;A.pin='';A.err=isOff(err)?'No connection, so the PIN can\'t be checked right now.':err.message;render()});return}
    if(pinOk(A.e,A.pin))done();else{A.pin='';A.err='Wrong PIN.';render()}},
  pushon(){pushOn()},
  pushno(){P.pushAsked=1;saveP();render()},
  pushset(v){if(v==='on')pushOn();else pushOff()},
  recapset(v){P.recapPush=v==='on';saveP();if(P.push)pushSave().catch(()=>{});render()},
  match(v){S.mid=+v;S.view='match';render();try{scrollTo(0,0)}catch(e){}},
  delp(v){delete P.profiles[v];saveP();render()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;H[b.dataset.a]?.(b.dataset.v,b)});
document.addEventListener('input',e=>{
  const t=e.target,s=S.setup;
  if(t.matches('[data-e]')){const g=slotGet(s,t.dataset.e),before=slotStatus(g.em[g.i]);g.em[g.i]=t.value;const now=slotStatus(t.value);
    if(now==='found')g.arr[g.i]=P.accounts[t.value.trim().toLowerCase()].name;
    else if(before==='found')g.arr[g.i]='';
    if(now!==before){const id=t.id,pos=t.selectionStart;render();const el=document.getElementById(id);if(el){el.focus();try{el.setSelectionRange(pos,pos)}catch(e){}}}}
  else if(t.matches('[data-k]')){const g=slotGet(s,t.dataset.k);g.arr[g.i]=t.value}
  else if(t.matches('[data-tn]'))s.teams[+t.dataset.tn].name=t.value;
  else if(t.matches('[data-cs]'))s.cstart=Math.max(2,Math.min(9999,+t.value||0));
  else if(t.matches('[data-hc]')){(s.hcv??=[0,0])[+t.dataset.hc]=Math.max(0,+t.value||0)}
  else if(t.matches('[data-ps]')&&S.psheet){S.psheet[t.dataset.ps]=t.value}
  else if(t.matches('[data-ob]')&&S.ob){S.ob[t.dataset.ob]=t.type==='checkbox'?t.checked:t.value}
  else if(t.matches('[data-lad]')){const v=+t.value;if(v>=61&&v<=170){P.ladStart=v;saveP()}}
  else if(t.matches('[data-cc]')&&S.ccs){S.ccs[t.dataset.cc]=t.value}
  else if(t.matches('[data-pub]')){(P.pub??={})[t.dataset.pub]=t.checked;saveP();syncSoon(1500)}
});
addEventListener('keydown',e=>{if(S&&S.match&&S.match.legcard&&S.view==='game'){if(e.key==='Enter'){e.preventDefault();H.legok(S.match.starter)}return}
  if(S&&S.sheet&&S.view==='setup'&&e.key==='Escape'){H.sheetx();return}
  if(S&&S.pause){if(e.key==='Escape')H.pausex();return}
  if(S&&S.psheet){if(e.key==='Escape')H.psclose();else if(e.key==='Enter'){e.preventDefault();({email:H.psfind,found:H.pssend,new:H.pssend,guest:H.psguestok})[S.psheet.step]?.()}else if(/^(pin|pin1|pin2)$/.test(S.psheet.step)){if(/^\d$/.test(e.key))H.pinkey(e.key);else if(e.key==='Backspace')H.pinkey('del')}return}
  const m=S&&S.match;
  if(S.view!=='game'||!m||m.over||m.pending||S.choose||m.kind!=='x01'||botTurn(m)||e.target.matches('input'))return;
  if(S.edit&&S.edit.i==null)return;
  if(S.ask&&S.ask.dd){if(/^[0-3]$/.test(e.key)&&document.querySelector(`[data-a="dd"][data-v="${e.key}"]`))H.dd(e.key);else if(e.key==='Escape')H.coX();return}
  if(S.ask){if(/^[123]$/.test(e.key))H.co(e.key);else if(e.key==='Escape')H.coX();return}
  if(/^\d$/.test(e.key))H.key(e.key);
  else if(e.key==='Backspace')H.key('del');
  else if(e.key==='Enter'){e.preventDefault();H.key('ent')}
});

/* ---------- sample match and boot ---------- */
function seed(){
  QUIET=true;
  S={v:5,view:'home',setup:freshSetup(),match:null,entry:'',ask:null,mod:1,err:'',coin:null,choose:null,edit:null,sheet:false};
  const m=newMatch({game:'501',mode:'teams',teams:[{name:'Bullseyes',members:['Rosa','Dev'],bots:[null,null]},{name:'Flights',members:['Kim','Bot 1'],bots:[null,6]}],legs:1,din:false,starter:0,sr:{...newSeries(2,1),first:0}},true);
  S.match=m;
  [60,45,100,85,140,60,140,100,41,81].forEach(v=>x01Score(m,v));
  m.msg='';U=[];QUIET=false;
}