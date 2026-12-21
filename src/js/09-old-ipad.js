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
  d.textContent=['OLD '+JSON.stringify(OLD)+'  html.class='+document.documentElement.className,'body font: '+cs('body','fontFamily')+' '+cs('body','fontSize'),'button font: '+cs('.tabs button','fontFamily'),'rowlink: disp '+cs('.rowlink','display')+' bw '+(q('.rowlink .bw')?cs('.rowlink .bw','display'):'none')+' box '+rb('.rowlink'),'tabs '+rb('.tabs')+'  home circle '+rb('.tabs .hc'),'view '+S.view+'  vw '+innerWidth+'x'+innerHeight+'  gaps '+(window.__GAPS?__GAPS.length:'none'),'errors: '+(errs.slice(0,4).join(' | ')||'none')].join('\n')}
function oldFix(){if(!OLD)return;try{oldFix1()}catch(e){window.onerror&&window.onerror('oldFix: '+e.message,'',0,0)}try{oldFill()}catch(e){window.onerror&&window.onerror('oldFill: '+e.message,'',0,0)}dbg()}
// Old WebKit can't resolve heights inside flex items, so fit-to-screen layouts
// overflow. Hand out exact pixel heights from the top down instead.
function oldFill(){const app=document.getElementById('app');if(!app)return;
  app.style.transform='';app.style.marginBottom='';app.style.width='';app.style.maxWidth='';
  if(!document.body.classList.contains('fit')){if(app.__fh){app.style.height='';app.__fh=0}return}
  const hd=document.querySelector('header'),tb=document.querySelector('.tabs');
  const vis=e=>{const s=getComputedStyle(e);return s.display!=='none'&&s.position!=='absolute'&&s.position!=='fixed'};
  const outer=e=>{const s=getComputedStyle(e);return e.offsetHeight+parseFloat(s.marginTop)+parseFloat(s.marginBottom)};
  const inner=(e,hh)=>{const s=getComputedStyle(e);return hh-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom)-parseFloat(s.borderTopWidth)-parseFloat(s.borderBottomWidth)};
  const fill=(el,hh,depth)=>{if(hh<=0||depth>7)return;el.style.height=hh+'px';el.style.boxSizing='border-box';const s=getComputedStyle(el);if(!/flex/.test(s.display))return;
    const kids=Array.prototype.slice.call(el.children).filter(vis);if(!kids.length)return;const ih=inner(el,hh);
    if(s.flexDirection.indexOf('column')===0){let fixed=0,grow=0;kids.forEach(k=>{const g=parseFloat(getComputedStyle(k).flexGrow)||0;if(g>0)grow+=g;else{k.style.flexShrink='0';fixed+=outer(k)}});
      if(!grow)return;const left=Math.max(0,ih-fixed);kids.forEach(k=>{const ks=getComputedStyle(k),g=parseFloat(ks.flexGrow)||0;if(g>0)fill(k,Math.floor(left*g/grow)-parseFloat(ks.marginTop)-parseFloat(ks.marginBottom),depth+1)})}
    else kids.forEach(k=>{const ks=getComputedStyle(k);if(/flex|grid/.test(ks.display)&&(ks.alignSelf==='stretch'||(ks.alignSelf==='auto'&&s.alignItems!=='flex-start'&&s.alignItems!=='center'&&s.alignItems!=='flex-end')))fill(k,ih-parseFloat(ks.marginTop)-parseFloat(ks.marginBottom),depth+1)})};
  const th=tb&&getComputedStyle(tb).display!=='none'?tb.offsetHeight:0;
  app.__fh=1;const avail=innerHeight-(hd?hd.offsetHeight:0)-th;fill(app,avail,0);
  // Safety net: if anything still spills past the screen, scale the page down to fit (never up).
  app.style.height='';const L=app.scrollHeight;if(L>avail+2){const W=document.documentElement.clientWidth;let sc=avail/L;app.style.maxWidth='none';app.style.width=(W/sc)+'px';const L2=app.scrollHeight;sc=Math.min(1,avail/L2);app.style.width=(W/sc)+'px';app.style.transformOrigin='0 0';app.style.transform='scale('+sc+')';app.style.marginBottom=(app.offsetHeight*sc-app.offsetHeight)+'px'}else app.style.height=avail+'px'}
function oldFix1(){
  document.querySelectorAll('button').forEach(b=>{if(b.__w||!b.firstChild)return;const cs=getComputedStyle(b),d=cs.display;if(!((/flex/.test(d)&&OLD.bflex)||(/grid/.test(d)&&OLD.bgrid)))return;const w=document.createElement('span');w.className='bw';w.style.display=d.replace('inline-','');FLEXP.forEach(k=>{w.style[k]=cs[k]});w.style.width='100%';w.style.boxSizing='border-box';while(b.firstChild)w.appendChild(b.firstChild);b.appendChild(w);b.__w=1;if(OLD.sim)b.style.display=d.startsWith('inline')?'inline-block':'block'});
  if(!OLD.gap||!window.__GAPS)return;
  __GAPS.forEach(([md,sel,rgv,cgv])=>{if(md&&!(window.matchMedia&&matchMedia(md).matches))return;let els;try{els=document.querySelectorAll(sel)}catch(e){return}if(!els.length)return;const rg=rgv==null?null:pxOf(rgv),cg=cgv==null?null:pxOf(cgv);
    els.forEach(el=>{const t=el.__w?el.firstChild:el,cs=getComputedStyle(t);
      if(OLD.sim){t.style.rowGap='0';t.style.columnGap='0'}
      if(/grid/.test(cs.display)){if(rg!=null)t.style.gridRowGap=rg+'px';if(cg!=null)t.style.gridColumnGap=cg+'px';return}
      if(!/flex/.test(cs.display))return;
      const kids=Array.prototype.slice.call(t.children).filter(k=>{const s=getComputedStyle(k);return s.display!=='none'&&s.position!=='absolute'&&s.position!=='fixed'});
      const col=cs.flexDirection.indexOf('column')===0,wrap=cs.flexWrap!=='nowrap';
      kids.forEach((k,i)=>{const s=getComputedStyle(k),last=i===kids.length-1;
        if(col){if(rg!=null&&!last&&(k.__gb||!parseFloat(s.marginBottom))){k.style.marginBottom=rg+'px';k.__gb=1}}
        else{if(cg!=null&&!last&&s.marginLeft!=='auto'&&(k.__gr||!parseFloat(s.marginRight))){k.style.marginRight=cg+'px';k.__gr=1}
          if(wrap&&rg!=null&&(k.__gb||!parseFloat(s.marginBottom))){k.style.marginBottom=rg+'px';k.__gb=1}}})})})}