/* ---------- On-screen keyboard: the box you type in and the button you need next both stay in view ----------
   Android shrinks the page itself; iPhones slide the keyboard over it, so both cases are measured.
   The next main button after the box is pinned just above the keyboard. Enter moves to the next empty box, or presses that button. */
var KB={base:0,w:0,t:0};
function kbEd(a){return !!a&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT'&&!/^(checkbox|radio|range|file|button)$/.test(a.type))}
function kbBox(a){return a.closest('.ffind')||a.closest('.sheet')||a.closest('.ob')||a.closest('section,.card')||a.closest('#app')}
function kbNext(a){const box=kbBox(a);if(!box||a.type==='search')return null;return [...box.querySelectorAll('.btn:not(.alt),.btn.kbmain')].find(b=>!b.disabled&&b.offsetParent&&(a.compareDocumentPosition(b)&4))||null}
function kbFix(){const a=document.activeElement,ed=kbEd(a),vv=window.visualViewport,h=vv?vv.height:innerHeight,top=vv?vv.offsetTop:0,root=document.documentElement.style;
  if(KB.w!==innerWidth){KB.w=innerWidth;KB.base=0}if(!ed||innerHeight>KB.base)KB.base=Math.max(ed?KB.base:0,innerHeight,h);
  const open=ed&&KB.base-h>120,cls=document.body.classList;cls.toggle('kb',open);root.setProperty('--kb',(open?Math.max(0,Math.round(innerHeight-h-top)):0)+'px');root.setProperty('--vvh',Math.round(h)+'px');
  document.querySelectorAll('.kbgo').forEach(b=>b.classList.remove('kbgo'));if(!open)return;
  const b=kbNext(a),sh=a.closest('.sheet');if(b&&!b.closest('.ffind'))b.classList.add('kbgo');
  const lo=sh?Math.max(0,sh.getBoundingClientRect().top)+6:Math.max(0,top)+6,hi=top+h-(b&&b.classList.contains('kbgo')?b.offsetHeight+16:8),r=a.getBoundingClientRect();
  const by=r.bottom>hi?Math.min(r.bottom-hi,r.top-lo):r.top<lo?r.top-lo:0;if(Math.abs(by)>1){if(sh)sh.scrollTop+=by;else scrollBy(0,by)}}
function kbSoon(){clearTimeout(KB.t);KB.t=setTimeout(kbFix,60)}
document.addEventListener('focusin',()=>{kbSoon();setTimeout(kbFix,350)});document.addEventListener('focusout',()=>setTimeout(kbFix,80));
if(window.visualViewport){visualViewport.addEventListener('resize',kbSoon);visualViewport.addEventListener('scroll',kbSoon)}addEventListener('resize',kbSoon);
addEventListener('keydown',e=>{const a=e.target;if(e.key!=='Enter'||e.defaultPrevented||!kbEd(a)||a.tagName==='TEXTAREA')return;if(a.type==='search'){a.blur();return}
  const box=kbBox(a);if(!box)return;const nx=[...box.querySelectorAll('input')].find(i=>kbEd(i)&&!i.value&&i.offsetParent&&(a.compareDocumentPosition(i)&4));if(nx){e.preventDefault();nx.focus();return}
  const b=kbNext(a);if(b){e.preventDefault();b.click()}});
