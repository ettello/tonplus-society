const OLD=(()=>{try{
  const mk=(tag,css,kids)=>{const e=document.createElement(tag);e.style.cssText='position:absolute;visibility:hidden;padding:0;border:0;margin:0;'+css;e.innerHTML=kids;document.body.appendChild(e);return e};
  const I='<i style="display:block;width:4px;height:4px"></i><i style="display:block;width:4px;height:4px"></i>';
  const t=mk('div','display:flex;flex-direction:column;gap:1px',I),bf=mk('button','display:flex',I),bg=mk('button','display:grid;grid-template-columns:4px 4px',I);
  const ok=t.scrollHeight>0&&bf.offsetHeight>0;const r={gap:ok&&t.scrollHeight<9,bflex:ok&&bf.children[1].offsetTop>=4,bgrid:ok&&bg.children[1].offsetTop>=4};t.remove();bf.remove();bg.remove();
  if(/[?&]old=1/.test(location.search))r.gap=r.bflex=r.bgrid=r.sim=true;
  if(r.gap||r.bflex||r.bgrid){document.documentElement.classList.add('oldsafari');return r}return null}catch(e){return null}})();
const FLEXP=['flexDirection','flexWrap','justifyContent','alignItems','alignContent','justifyItems','gridTemplateColumns','gridTemplateRows','gridAutoFlow','gridAutoRows','gridAutoColumns','textAlign'];
const pxOf=(()=>{const c={};return v=>{if(v==null)return 0;if(v in c)return c[v];const e=document.createElement('div');e.style.cssText='position:absolute;visibility:hidden;width:0';e.style.height=v;document.body.appendChild(e);const n=e.offsetHeight;e.remove();return c[v]=n}})();
function fitVars(){try{const hd=document.querySelector('header'),tb=document.querySelector('.tabs'),r=document.documentElement.style;const th=tb&&getComputedStyle(tb).display!=='none'?tb.offsetHeight:0;r.setProperty('--tabh',th+'px');r.setProperty('--avail',Math.max(300,(innerHeight-(hd?hd.offsetHeight:0)-th-28)/(document.body.classList.contains('lg')?1.15:1))+'px')}catch(e){}}
addEventListener('resize',()=>{fitVars();oldFix()});
function dbg(){if(!/[?&]debug=1/.test(location.search))return;let d=document.getElementById('dbg');if(!d){d=document.createElement('pre');d.id='dbg';d.style.cssText='position:fixed;left:0;right:0;top:0;z-index:999;background:#fff;color:#000;font:13px/1.3 Menlo,monospace;margin:0;padding:8px;white-space:pre-wrap;max-height:45vh;overflow:auto';document.body.appendChild(d)}
  const q=s=>document.querySelector(s),cs=(s,p)=>{const e=q(s);return e?getComputedStyle(e)[p]:'-'},rb=s=>{const e=q(s);if(!e)return'-';const r=e.getBoundingClientRect();return Math.round(r.left)+','+Math.round(r.top)+' '+Math.round(r.width)+'x'+Math.round(r.height)};
  let errs=[];try{errs=JSON.parse(localStorage.getItem('tps.err')||'[]')}catch(e){}
  d.textContent=['OLD '+JSON.stringify(OLD)+'  html.class='+document.documentElement.className,'body font: '+cs('body','fontFamily')+' '+cs('body','fontSize'),'button font: '+cs('.tabs button','fontFamily'),'rowlink: disp '+cs('.rowlink','display')+' bw '+(q('.rowlink .bw')?cs('.rowlink .bw','display'):'none')+' box '+rb('.rowlink'),'tabs '+rb('.tabs')+'  home circle '+rb('.tabs .hc'),'view '+S.view+'  vw '+innerWidth+'x'+innerHeight+'  gaps '+(window.__GAPS?window.__GAPS.length:'none'),'errors: '+(errs.slice(0,4).join(' | ')||'none')].join('\n')}
let oldT=0;function oldFix(again){setTimeout(layReport,50);if(!OLD)return;if(!again){clearTimeout(oldT);oldT=setTimeout(()=>oldFix(true),450)}try{oldFix1()}catch(e){window.onerror&&window.onerror('oldFix: '+e.message,'',0,0)}try{oldFill()}catch(e){window.onerror&&window.onerror('oldFill: '+e.message,'',0,0)}dbg()}
// Old WebKit (iOS 10) can't do the stretch-to-fill game layout (boxes overlap or spill off the
// bottom). There the game screens use the plain layout (every box its natural size) and the
// whole screen is scaled as one piece to fit exactly between the header and the bottom edge.
let pinned=[];
// iOS 10's early CSS grid gets column widths right but row heights badly wrong (boxes hundreds of
// px too tall, overlapping). On game screens we keep the widths it found and rebuild every grid as
// wrapped flex rows at those exact widths; old Safari sizes flex rows correctly.
let conv=[],brks=[];
function unGrid(){brks.forEach(b=>b.parentNode&&b.parentNode.removeChild(b));brks=[];for(let n=conv.length-1;n>=0;n--){const e=conv[n][0],st=conv[n][1];e.__sv=0;if(st==null)e.removeAttribute('style');else e.setAttribute('style',st)}conv=[]}
function keep(e){if(e.__sv)return;e.__sv=1;conv.push([e,e.getAttribute('style')])}
function gridToFlex(root){const gs=[];Array.prototype.forEach.call(root.querySelectorAll('*'),e=>{if(e.closest('.coin')||e.closest('.ladpad'))return;if(getComputedStyle(e).display.indexOf('grid')>=0)gs.push(e)});
  const plan=gs.map(g=>{const cs=getComputedStyle(g),r=g.getBoundingClientRect(),pl=parseFloat(cs.paddingLeft)+parseFloat(cs.borderLeftWidth),cw=Math.max(1,r.width-pl-parseFloat(cs.paddingRight)-parseFloat(cs.borderRightWidth));
    const kids=Array.prototype.filter.call(g.children,k=>{const q=getComputedStyle(k);return q.display!=='none'&&q.position!=='absolute'&&q.position!=='fixed'}).map(k=>{const b=k.getBoundingClientRect();return {k,w:b.width,h:b.height,l:b.left-r.left-pl,t:b.top}});
    // rows: a box that starts left of where the previous one ended begins a new row
    const rows=[];let prev=null;kids.forEach(c=>{if(!prev||c.l<prev.l+prev.w-1)rows.push([c]);else rows[rows.length-1].push(c);prev=c});
    // layered grids (several boxes in one cell, e.g. the coin) are left alone
    let lap=false;for(let n=1;n<kids.length;n++){const a=kids[n-1],b=kids[n],ox=Math.min(a.l+a.w,b.l+b.w)-Math.max(a.l,b.l),oy=Math.min(a.t+a.h,b.t+b.h)-Math.max(a.t,b.t);if(ox>0.5*Math.min(a.w,b.w)&&oy>0.5*Math.min(a.h,b.h)&&a.w>0&&b.w>0)lap=true}
    return {g,cw,rows,lap,inl:cs.display.indexOf('inline')===0,ai:cs.alignItems,rg:parseFloat(cs.gridRowGap||cs.rowGap)||0}});
  plan.forEach(p=>{if(p.lap||!p.rows.length)return;keep(p.g);const gs=p.g.style;gs.display=p.inl?'inline-flex':'flex';gs.flexWrap='wrap';gs.flexDirection='row';gs.gap='0';gs.rowGap='0';gs.columnGap='0';gs.alignContent='flex-start';
    gs.alignItems=/center|start|end|baseline/.test(p.ai)?(p.ai==='start'?'flex-start':p.ai==='end'?'flex-end':p.ai):'stretch';
    const pc=v=>Math.max(0,Math.floor(v/p.cw*10000)/100-0.04)+'%';
    p.rows.forEach((row,ri)=>{if(ri){const br=document.createElement('i');br.style.cssText='display:block;flex:none;width:100%;height:0;margin:0;padding:0';p.g.insertBefore(br,row[0].k);brks.push(br)}
      let right=0;row.forEach(c=>{keep(c.k);const ks=c.k.style;ks.flex='none';ks.boxSizing='border-box';ks.marginRight='0';ks.marginTop=ri?p.rg+'px':'0';
        if(row.length===1){if(c.w>=p.cw-2){ks.width='100%';ks.marginLeft='0'}else{const lg=c.l,rg=p.cw-c.l-c.w;if(Math.abs(lg-rg)<3){ks.marginLeft='auto';ks.marginRight='auto'}else ks.marginLeft=pc(lg)}}
        else{ks.width=pc(c.w);ks.marginLeft=pc(Math.max(0,c.l-right))}right=c.l+c.w})})})}
function oldFill(){const app=document.getElementById('app');if(!app)return;
  // Pop-ups inside a scaled page get stuck inside it on old Safari: lift them out so they float over the board
  const root=app.firstElementChild;Array.prototype.forEach.call(document.querySelectorAll('body>.oldfloat'),e=>{if(e.__src!==root)e.parentNode.removeChild(e)});
  Array.prototype.forEach.call(app.querySelectorAll('.pzno,.cel,.coachtip,.sheet,.scrim,.rankup'),e=>{if(getComputedStyle(e).position!=='fixed')return;e.classList.add('oldfloat');e.__src=root;document.body.appendChild(e)});
  unGrid();
  pinned.forEach(e=>{e.style.flexShrink=''});pinned=[];
  app.style.transform='';app.style.marginBottom='';app.style.width='';app.style.maxWidth='';app.style.height='';app.style.marginLeft='';app.style.marginRight='';
  document.body.classList.remove('barx','barcr','barkl');
  if(!document.body.classList.contains('ofit'))return;
  if(barLay(app))return;
  Array.prototype.forEach.call(app.querySelectorAll('*'),e=>{const p=e.parentElement;if(p&&p!==document.body){const ps=getComputedStyle(p);if(/flex/.test(ps.display)&&ps.flexDirection.indexOf('column')===0){e.style.flexShrink='0';pinned.push(e)}}});
  const hd=document.querySelector('header'),tb=document.querySelector('.tabs');
  const th=tb&&getComputedStyle(tb).display!=='none'?tb.offsetHeight:0;
  const avail=innerHeight-(hd?hd.offsetHeight:0)-th-4,W=document.documentElement.clientWidth;
  // Turn history: fixed 3-row box (scroll up for earlier turns) so the screen never shrinks as a leg goes on
  Array.prototype.forEach.call(app.querySelectorAll('.dchist'),h=>{const r=h.querySelector('.dcrow');if(!r)return;const cs=getComputedStyle(r);const rh=r.offsetHeight+parseFloat(cs.marginTop)+parseFloat(cs.marginBottom)+(parseFloat(getComputedStyle(h).rowGap)||0);
    h.style.height=Math.round(rh*3+parseFloat(getComputedStyle(h).paddingTop)+parseFloat(getComputedStyle(h).paddingBottom))+'px';h.style.overflowY='auto';h.style.webkitOverflowScrolling='touch';h.style.flex='none'});
  app.style.maxWidth='none';app.style.marginLeft='0';app.style.marginRight='0';app.style.boxSizing='border-box';let s=1;
  for(let k=0;k<3;k++){app.style.width=(W/s)+'px';unGrid();gridToFlex(app);const L=app.scrollHeight;if(!L)return;const n=Math.min(1,avail/L);if(Math.abs(n-s)<0.004){s=n;break}s=n}
  app.style.width=(W/s)+'px';unGrid();gridToFlex(app);let L=app.offsetHeight;
  // Give leftover height to the main buttons (keypad, Cricket rows, checkout answers) instead of empty space
  let pad=app.querySelector('.dck,.crrows,.ccbtn');
  if(!pad){const c=Array.prototype.filter.call(app.querySelectorAll('*'),e=>!/\bseg/.test(e.className||'')&&Array.prototype.filter.call(e.children,k=>k.tagName==='BUTTON').length>=3);pad=c[c.length-1]||null}
  const gap=avail-L*s;
  if(pad&&gap>12){const kids=Array.prototype.filter.call(pad.children,k=>k.tagName!=='I'&&getComputedStyle(k).display!=='none');const tops=[];kids.forEach(k=>{if(tops.indexOf(k.offsetTop)<0)tops.push(k.offsetTop)});
    const per=Math.floor((gap/s-4)/Math.max(1,tops.length));if(per>0){const hs=kids.map(k=>k.offsetHeight);kids.forEach((k,i)=>{keep(k);k.style.minHeight=(hs[i]+per)+'px'});L=app.offsetHeight;let guard=0;while(L*s>avail+1&&guard++<6){const over=Math.ceil((L*s-avail)/s/Math.max(1,tops.length))+1;kids.forEach(k=>{k.style.minHeight=Math.max(0,parseFloat(k.style.minHeight)-over)+'px'});L=app.offsetHeight}}}
  app.style.transformOrigin='0 0';app.style.transform='scale('+s+')';app.style.marginBottom=(L*s-L)+'px';
  Array.prototype.forEach.call(app.querySelectorAll('.dchist'),h=>{h.scrollTop=h.scrollHeight})}
function oldFix1(){
  document.querySelectorAll('button').forEach(b=>{if(b.__w||!b.firstChild)return;const cs=getComputedStyle(b),d=cs.display;if(!((/flex/.test(d)&&OLD.bflex)||(/grid/.test(d)&&OLD.bgrid)))return;const w=document.createElement('span');w.className='bw';w.style.display=d.replace('inline-','');FLEXP.forEach(k=>{w.style[k]=cs[k]});w.style.width='100%';w.style.boxSizing='border-box';while(b.firstChild)w.appendChild(b.firstChild);b.appendChild(w);b.__w=1;if(OLD.sim)b.style.display=d.startsWith('inline')?'inline-block':'block'});
  if(!OLD.gap||!window.__GAPS)return;
  window.__GAPS.forEach(([md,sel,rgv,cgv])=>{if(md&&!(window.matchMedia&&matchMedia(md).matches))return;let els;try{els=document.querySelectorAll(sel)}catch(e){return}if(!els.length)return;const rg=rgv==null?null:pxOf(rgv),cg=cgv==null?null:pxOf(cgv);
    els.forEach(el=>{const t=el.__w?el.firstChild:el,cs=getComputedStyle(t);
      if(OLD.sim){t.style.rowGap='0';t.style.columnGap='0'}
      if(/grid/.test(cs.display)){if(rg!=null)t.style.gridRowGap=rg+'px';if(cg!=null)t.style.gridColumnGap=cg+'px';return}
      if(!/flex/.test(cs.display))return;
      const kids=Array.prototype.slice.call(t.children).filter(k=>{const s=getComputedStyle(k);return s.display!=='none'&&s.position!=='absolute'&&s.position!=='fixed'});
      const col=cs.flexDirection.indexOf('column')===0,wrap=cs.flexWrap!=='nowrap';
      kids.forEach((k,i)=>{const s=getComputedStyle(k),last=i===kids.length-1;
        if(col){if(rg!=null&&!last&&(k.__gb||!parseFloat(s.marginBottom))){k.style.marginBottom=rg+'px';k.__gb=1}}
        else{if(cg!=null&&!last&&s.marginLeft!=='auto'&&(k.__gr||!parseFloat(s.marginRight))){k.style.marginRight=cg+'px';k.__gr=1}
          if(wrap&&rg!=null&&(k.__gb||!parseFloat(s.marginBottom))){k.style.marginBottom=rg+'px';k.__gb=1}}})})})}// Layout report for odd devices: open the app with ?lay=1. Lists the real size of each box on
// screen so a single photo shows how this device laid the page out. Tap the panel to hide it.
function layReport(){if(!/[?&]lay=1/.test(location.search))return;let d=document.getElementById('lay');
  let bt=document.getElementById('laybtn');if(!bt){bt=document.createElement('button');bt.id='laybtn';bt.textContent='Layout';bt.style.cssText='position:fixed;left:8px;bottom:8px;z-index:10000;background:#fff;color:#000;border:0;border-radius:8px;padding:8px 12px;font:600 15px sans-serif;opacity:.85';document.body.appendChild(bt)}
  if(!d){d=document.createElement('div');d.id='lay';d.style.cssText='display:none;position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#fff;color:#000;font:14px/1.22 Menlo,monospace;padding:6px 8px;max-height:70vh;overflow:auto;white-space:pre';d.onclick=()=>{d.style.display='none';bt.style.display=''};document.body.appendChild(d);bt.onclick=()=>{layReport();d.style.display='';bt.style.display='none'}}
  const app=document.getElementById('app');if(!app)return;const rows=[],walk=(e,dep)=>{if(dep>7||rows.length>48)return;Array.prototype.forEach.call(e.children,k=>{if(k.id==='lay')return;const cs=getComputedStyle(k);if(cs.display==='none')return;const r=k.getBoundingClientRect();if(r.height<14&&!k.children.length)return;
    const nm=(k.className&&k.className.baseVal===undefined?String(k.className):'').split(' ').filter(Boolean).slice(0,2).join('.')||k.tagName.toLowerCase();
    rows.push('  '.repeat(dep)+nm.slice(0,16).padEnd(16-2*dep>4?16:4)+' y'+Math.round(r.top)+' h'+Math.round(r.height)+' in'+k.scrollHeight+' '+cs.display.replace('inline-','i').slice(0,4)+(/flex/.test(cs.display)?cs.flexDirection[0]:'')+' f'+cs.flexGrow+cs.flexShrink+' '+(k.style.height||''));
    if(r.height>40)walk(k,dep+1)})};
  walk(app,0);d.textContent='W'+innerWidth+' H'+innerHeight+' app.tf '+app.style.transform+' cls '+document.body.className+'\n'+rows.join('\n')}

// The bar iPad's 501 screen: one plain fixed layout (10-bar.css). Only the heights are worked out here.
function barLay(app){const g=app.querySelector('.game'),w=g&&g.querySelector('.dcw');if(!w)return barLay2(g);
  const head=w.querySelector('.dchead'),hist=w.querySelector('.dchist'),pad=w.querySelector('.dcpad');
  if(!head||!hist||!pad||(!head.classList.contains('many')&&!head.classList.contains('one')&&head.children.length!==3)||!(pad.querySelector('.dck')||pad.querySelector('.pdgrid')))return false;
  document.body.classList.add('barx');
  const hd=document.querySelector('header'),tb=document.querySelector('.tabs'),th=tb&&getComputedStyle(tb).display!=='none'?tb.offsetHeight:0;
  const H=innerHeight-(hd?hd.offsetHeight:0)-th-10;g.style.height=H+'px';
  let other=0;Array.prototype.forEach.call(g.children,k=>{if(k!==w&&getComputedStyle(k).display!=='none')other+=k.offsetHeight+6});
  Array.prototype.forEach.call(w.children,k=>{if(k!==head&&k!==hist&&k!==pad&&getComputedStyle(k).display!=='none')other+=k.offsetHeight+6});
  const hh=Math.round(Math.max(150,Math.min(200,H*.22)));head.style.height=hh+'px';
  hist.style.height='102px';hist.scrollTop=hist.scrollHeight;
  const ph=H-other-hh-102-18;pad.style.height=ph+'px';
  const keys=pad.querySelector('.dck')||pad.querySelector('.pdgrid'),mods=pad.querySelector('.pdmods');
  keys.style.height=(ph-16-62-(mods?59:0))+'px';
  return true}

// Cricket and Killer: fixed layouts too. The one box that should fill the screen ("grow") gets the
// height that's left once everything else has its natural size.
function barFit(g,cls,grow){document.body.classList.add(cls);
  const hd=document.querySelector('header'),tb=document.querySelector('.tabs'),th=tb&&getComputedStyle(tb).display!=='none'?tb.offsetHeight:0;
  const H=innerHeight-(hd?hd.offsetHeight:0)-th-10;g.style.height=H+'px';grow.style.height='0px';
  let last=null;Array.prototype.forEach.call(g.children,k=>{if(getComputedStyle(k).display!=='none')last=k});
  const used=last?last.getBoundingClientRect().bottom-g.getBoundingClientRect().top:0;
  grow.style.height=Math.max(120,H-used-4)+'px';return true}
function barLay2(g){if(!g)return false;
  const cr=g.querySelector('.crw'),gb=g.querySelector('.gbd');
  if(cr){const h=cr.querySelector('.crh'),rows=cr.querySelector('.crrows');
    if(cr.classList.contains('solo')){if(!rows||Array.prototype.some.call(rows.children,r=>r.children.length!==4))return false;return barFit(g,'barcr',rows)}
    if(!h||!rows||h.children.length!==3||Array.prototype.some.call(rows.children,r=>r.children.length!==5))return false;
    return barFit(g,'barcr',rows)}
  if(gb){const pad=g.querySelector('.grt .pad'),two=pad&&pad.querySelector('.grid.two');if(!two)return false;
    barFit(g,'barkl',g.querySelector('.grt'));
    const n=two.children.length,rows=Math.ceil(n/2),other=Array.prototype.reduce.call(pad.children,(t,k)=>k===two||getComputedStyle(k).display==='none'?t:t+k.offsetHeight+6,0);
    const kh=Math.max(44,Math.floor((pad.clientHeight-other-16)/rows)-6);Array.prototype.forEach.call(two.children,k=>{k.style.height=kh+'px'});return true}
  return false}
