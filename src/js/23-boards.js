/* ---------- Match history, You vs, leaderboards ---------- */
// Only games this member played in. Older records without emails are matched by name.
function mineMatch(x){return x.me!=null?x.me===ME_EMAIL:(x.emails||[]).some(Boolean)?x.emails.includes(ME_EMAIL):(x.players||[]).some(n=>n===ME)}
// Joining from guest, or moving an old account in: the games come along
function mineMove(a,b){(P.matches||[]).forEach(x=>{if(x.me===a)x.me=b;if(x.emails)x.emails=x.emails.map(e=>e===a?b:e)})}
function myMatches(){return (P.matches||[]).filter(mineMatch)}
function mhBot(x){return x.bot!=null?x.bot:(x.players||[]).some(n=>/\(bot L/.test(n))}
function mhRow(x){const nb=n=>String(n).replace(/ \(bot L[^)]*\)/,''),side=x.side!=null?x.side:(x.players||[]).findIndex((n,i)=>(x.emails||[])[i]===ME_EMAIL||n===ME),opp=(x.players||[]).filter((_,i)=>i!==side).map(nb),me=side>=0?nb(x.players[side]):null,won=x.w!=null?x.w:me&&x.win===me,solo=!opp.length,sc=x.setsWon?x.setsWon:x.won&&x.won.some(w=>w>1)?x.won:null;
  return `<button data-a="match" data-v="${x.id}"><span><b>${esc(x.title)}${mhBot(x)?' <i class="btag">Bot</i>':''}</b><small>${solo?'':'vs '+esc(opp.join(', '))+' · '}${esc(x.d)}</small></span><span class="mw ${solo||x.win==='No winner'?'':won?'won':'lost'}">${solo?'Solo':x.win==='No winner'?'No winner':won?'Won':'Lost'}${sc?` ${sc.join('–')}`:''}</span></button>`}
function mhCard(){const L=myMatches();return `<section class="card mhc"><h2>Match history</h2>${L.length?`<div class="mh">${L.map(mhRow).join('')}</div>`:'<p class="sub">Matches you play in show up here with every turn.</p>'}</section>`}
// Numbers from games against people, for you and for them
// where a rank sits on the average scale, for friends whose app doesn't send the exact spot yet
const RKM=[null,38,52,67,82,95];
function statOf(e){const p=prof(e),b={...pstat(e),rk:null};if(p.sample)return b;
  if(e===ME_EMAIL){const L=humLog(e),v=vsSum(L),i=clubIx();if(i&&P.me&&!P.me.guest)Object.assign(b,{rk:skillOf(e).a||RKM[i],rkn:CLUB[i]});return {...b,avg:v.avg,mpr:v.mpr,co:v.co,bestAvg:L.reduce((a,x)=>x.k==='x01'&&x.darts?Math.max(a,x.pts/x.darts*3):a,0)}}
  const u=isFriend(e)&&((P.pubs||{})[e]||{}).stats;if(!u)return b;const sh=u.sh||{},i=rkIxOf(e);if(i)Object.assign(b,{rk:u.sk||RKM[i],rkn:CLUB[i]});
  return {...b,avg:u.avg??null,mpr:u.mpr??null,co:u.co??null,t180:u.t180||0,hiOut:u.hiOut||0,bestAvg:0,r01:sh.ranks===false?null:b.r01,rcr:sh.ranks===false?null:b.rcr}}
function vsPeople(){const met=(P.recent||[]).concat(Object.keys(P.accounts)).filter(e=>e!==ME_EMAIL&&!isFriend(e)&&P.accounts[e]&&frPlays(e));return [...new Set([...frSorted().map(f=>f.e),...met])]}
const skFmt=(k,v,d,n)=>v==null||(v===0&&['bestAvg','hiOut'].includes(k))?'–':k==='rk'?n:k==='r01'||k==='rcr'?Math.round(v).toLocaleString():(+v).toFixed(d)+(k==='co'?'%':'');
function vsPplCard(){const L=vsPeople();if(!L.length)return '<section class="card"><h2>You vs</h2><p class="sub">Add a friend or play a member, and they show up here to compare.</p></section>';
  const f=L.includes(S.vsF)?S.vsF:L[0],me=statOf(ME_EMAIL),them=statOf(f),ml=(prof(ME_EMAIL).mlog||[]).filter(x=>(x.opp||[]).includes(f)),hw=ml.filter(x=>x.w).length,nm=frName(f),shown=S.vsAll?L:L.slice(0,6);if(!shown.includes(f))shown.push(f);
  const rows=SK.map(([k,l,d])=>{const a=me[k],b=them[k],mx=Math.max(a||0,b||0)||1,wa=a!=null&&b!=null&&a>b&&(b>0||!['bestAvg','hiOut'].includes(k)),wb=a!=null&&b!=null&&b>a&&(a>0||!['bestAvg','hiOut'].includes(k));
    return `<div class="vsr"><span class="vl${wa?' vw':''}">${skFmt(k,a,d,me.rkn)}</span><div class="vbar"><i class="${wa?'vw':''}" style="width:${(a||0)/mx*100}%"></i></div><em>${l}</em><div class="vbar r"><i class="${wb?'vw':''}" style="width:${(b||0)/mx*100}%"></i></div><span class="vr${wb?' vw':''}">${skFmt(k,b,d,them.rkn)}</span></div>`}).join('');
  return `<section class="card"><h2>You vs</h2><div class="chips">${shown.map(e=>`<button class="chip ${e===f?'on':''}" data-a="vsf" data-v="${esc(e)}">${esc(frName(e))}</button>`).join('')}${L.length>6?`<button class="chip more" data-a="vsall">${S.vsAll?'Fewer':`All ${L.length}`}</button>`:''}</div>
    <div class="vshead"><b>${esc(ME)}</b><span>${ml.length?`Head to head ${hw}–${ml.length-hw}`:'No matches together yet'}</span><b>${esc(nm)}</b></div>${rows}<p class="note">Averages count games against people, not bots.</p></section>`}
async function clubLoad(force){if(!cloudOK()||S.clBusy||(!force&&S.club&&Date.now()-S.club.at<60e3))return;S.clBusy=1;try{const r=await rpc('club_board',{p_device:devId()});S.club={...r,at:Date.now()}}catch(x){S.club=S.club||{rows:null,at:Date.now()-50e3,err:isOff(x)?"You're offline.":x.message}}S.clBusy=0;if(S.view==='stats'&&!document.getElementById('sheet'))render()}
function lbCard2(){const club=S.lbW==='club'&&cloudOK(),ks=SK.slice(club?1:0,6),LB=ks.some(x=>x[0]===S.lbK)?S.lbK:ks[0][0],d=SK.find(x=>x[0]===LB);let all;
  if(club){clubLoad();all=(S.club&&S.club.rows||[]).map(r=>({n:r.name,v:r[LB],me:r.me}))}
  else all=[{e:ME_EMAIL,n:ME,s:statOf(ME_EMAIL),me:1},...friendList().map(f=>({e:f.e,n:frName(f.e),s:statOf(f.e)}))].map(x=>({...x,v:x.s[LB],rkn:x.s.rkn}));
  all=all.filter(x=>x.v!=null||x.me||!club).sort((x,y)=>(y.v??-1)-(x.v??-1)||x.n.localeCompare(y.n));all.forEach((x,i)=>{x.pos=x.v==null?'–':i&&all[i-1].v===x.v?all[i-1].pos:i+1});
  const top=Math.max(...all.map(x=>x.v||0))||1,lim=S.lbAll?all:all.slice(0,10),mine=all.find(x=>x.me);if(mine&&!lim.includes(mine))lim.push(mine);
  const row=x=>{const t=`<span class="pos">${x.pos}</span><b>${esc(x.n)}</b><span class="vbar"><i style="width:${(x.v||0)/top*100}%"></i></span><span class="lv2">${skFmt(LB,x.v,d[2],x.rkn)}</span>`;return `<li class="${x.me?'me':''}">${x.e&&!x.me?`<button data-a="fpopen" data-v="${esc(x.e)}" aria-label="${esc(x.n)}'s card">${t}</button>`:t}</li>`};
  return `<section class="card"><h2>Leaderboard</h2>${cloudOK()?seg('lbw',club?'club':'fr',[['fr','Friends'],['club','Whole club']],'segf'):''}
    <div class="chips">${ks.map(([k,l])=>`<button class="chip ${k===LB?'on':''}" data-a="lbk" data-v="${k}">${l}</button>`).join('')}</div>
    ${club&&!(S.club&&S.club.rows)?`<p class="sub">${S.club&&S.club.err||'Loading…'}</p>`:`<ol class="lb lbx">${lim.map(row).join('')}</ol>`}
    ${all.length>10?`<button class="fpl" data-a="lball">${S.lbAll?'Show top 10':`Show all ${all.length}`}</button>`:''}${!club&&cloudOK()&&!friendList().length?'<button class="btn alt" data-a="view" data-v="friends">Add friends to compare</button>':''}
    <p class="note">${LB==='rk'?'How well everyone is playing right now.':'Averages count games against people, not bots.'}</p>${cloudOK()?`<label class="tg"><span>Hide me from club leaderboards<br><small class="sub">Friends still see you. Also covers the weekly board.</small></span><input type="checkbox" data-a="lbhide" ${S.club&&S.club.hidden?'checked':''}></label>`:''}</section>`}
Object.assign(H,{
  vsall(){S.vsAll=!S.vsAll;render()},lbw(v){S.lbW=v;S.lbAll=0;render()},lball(){S.lbAll=!S.lbAll;render()},
  async lbhide(v,b){const on=b.checked;S.club=S.club||{rows:null,at:0};S.club.hidden=on;try{await rpc('board_hide',{p_device:devId(),p_hidden:on});S.b_bobs=S.b_cc=null;clubLoad(true)}catch(e){S.club.hidden=!on;flashT(isOff(e)?"You're offline":'Try again')}}
});
