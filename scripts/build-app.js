// Builds public/app.html from src/app.html with every inline script lowered
// for older Safari (iPads stuck on iOS 12), plus small polyfills.
const fs=require('fs'),path=require('path');
const esbuild=require(process.env.ESBUILD_PATH||'esbuild');
const root=path.join(__dirname,'..');
let h=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):require('./assemble')(root);
const poly=`if(!Array.prototype.flat)Array.prototype.flat=function(d){d=d===undefined?1:d;return this.reduce(function(a,v){return a.concat(Array.isArray(v)&&d>0?v.flat(d-1):v)},[])};if(!Array.prototype.flatMap)Array.prototype.flatMap=function(f,t){return this.map(f,t).flat()};if(!Object.fromEntries)Object.fromEntries=function(e){var o={};Array.from(e).forEach(function(p){o[p[0]]=p[1]});return o};`;
// Old Safari (iOS 10) has no min()/max()/clamp()/env(), container or dvh units.
// For every declaration using them we emit a static px copy first, computed for
// a reference iPad viewport (768x960). Modern browsers override it with the real
// value on the next declaration.
const VW=7.68,VH=9.6;
function num(t){const m=/^(-?\d*\.?\d+)(px|vh|vw|rem|em|cqh|cqw|cqi|dvh|svh|lvh)?$/.exec(t.trim());if(!m)return null;const n=+m[1],u=m[2]||'';
  return {'':n,px:n,vh:n*VH,dvh:n*VH,svh:n*VH,lvh:n*VH,vw:n*VW,rem:n*16,em:n*16,cqh:n*VH*0.45,cqw:n*VW*0.8,cqi:n*VW*0.8}[u]}
function expr(e){e=e.trim();const v=num(e);if(v!=null)return v;const js=e.replace(/-?\d*\.?\d+(px|vh|vw|rem|em|cqh|cqw|cqi|dvh|svh|lvh)?/g,x=>String(num(x)));if(/[a-z%]/i.test(js))return null;try{const r=Function('return ('+js+')')();return isFinite(r)?r:null}catch(e){return null}}
function splitTop(s){const out=[];let d=0,cur='';for(const ch of s){if(ch==='(')d++;else if(ch===')')d--;if(ch===','&&d===0){out.push(cur);cur=''}else cur+=ch}out.push(cur);return out}
const FN=/(^|[^a-z-])(min|max|clamp|env|calc)\(([^()]*)\)/i;
function staticVal(v){let s=v,guard=0;
  while(FN.test(s)&&guard++<200){s=s.replace(FN,(m,pre,f,args)=>{f=f.toLowerCase();const parts=splitTop(args);let r=null;
    if(f==='env')r=parts[1]!=null?expr(parts[1]):0;
    else if(f==='calc')r=expr(args);
    else{const vals=parts.map(expr);if(vals.every(x=>x!=null))r=f==='min'?Math.min(...vals):f==='max'?Math.max(...vals):Math.max(vals[0],Math.min(vals[1],vals[2]));else{const ok=vals.find(x=>x!=null);r=ok==null?null:ok}}
    return pre+(r==null?'__X__':(+r.toFixed(2))+'px')})}
  s=s.split(' ').map(t=>/^-?\d*\.?\d+(vh|vw|cqh|cqw|cqi|dvh)$/.test(t)?(+num(t).toFixed(2))+'px':t).join(' ');
  return /__X__/.test(s)?null:s}
const NEEDS=/(^|[^a-z-])(min|max|clamp|env)\(|\d(cq[hwi]|dvh)\b/i;
function fallback(v){const s=staticVal(v);return s==null?v:s}
// CSS fallbacks for old Safari: a safe copy of each modern value goes first.
h=h.replace(/<style>([\s\S]*?)<\/style>/g,(m,css)=>'<style>'+css
  .replace(/([{;]\s*)([a-z-]+):([^;{}]*)/g,(x,a,prop,v)=>{if(!NEEDS.test(v))return x;const f=staticVal(v);return f&&f!==v?`${a}${prop}:${f};${prop}:${v}`:x})
  .replace(/([{;]\s*)([a-z-]+):([^;{}]*dvh\b[^;{}]*)/g,(x,a,prop,v)=>`${a}${prop}:${v.replace(/dvh/g,'vh')};${prop}:${v}`)
  .replace(/([{;]\s*)inset:\s*0(?=[;}])/g,'$1top:0;right:0;bottom:0;left:0;inset:0')
  .replace(/([{;]\s*)place-items:\s*center(?=[;}])/g,'$1align-items:center;justify-items:center;place-items:center')
  .replace(/([{;]\s*)place-content:\s*center(?=[;}])/g,'$1align-content:center;justify-content:center;place-content:center')
  .replace(/([{;]\s*)position:\s*sticky(?=[;}])/g,'$1position:-webkit-sticky;position:sticky')
  .replace(/([{;]\s*)overflow-x:\s*clip(?=[;}])/g,'$1overflow-x:hidden;overflow-x:clip')+'</style>');
// Collect every gap declaration (with its @media) so old Safari, which drops
// `gap`, can have it re-applied at runtime as margins / grid-gap.
const GAPS=[];
h.replace(/<style>([\s\S]*?)<\/style>/g,(m,css)=>{
  css=css.replace(/\/\*[\s\S]*?\*\//g,'');let i=0;const media=[];
  const re=/(@[a-z-]+[^{]*|[^{}@][^{}]*)\{|\}/g;let mm,stack=[];
  while((mm=re.exec(css))){
    if(mm[0]==='}'){stack.pop();continue}
    const head=mm[1].trim();
    if(head.startsWith('@')){stack.push(head.startsWith('@media')?{media:head.slice(6).trim()}:{skip:1});continue}
    const end=css.indexOf('}',re.lastIndex);const body=css.slice(re.lastIndex,end);re.lastIndex=end+1;
    if(stack.some(x=>x.skip))continue;const md=stack.filter(x=>x.media).map(x=>x.media).join(' and ');
    let rg=null,cg=null;body.split(';').forEach(d=>{const k=d.indexOf(':');if(k<0)return;const prop=d.slice(0,k).trim(),v=fallback(d.slice(k+1).trim());
      if(prop==='gap'||prop==='grid-gap'){const t=splitSpace(v);rg=t[0];cg=t[1]||t[0]}else if(prop==='row-gap')rg=v;else if(prop==='column-gap')cg=v});
    if(rg!==null||cg!==null)GAPS.push([md,head,rg,cg]);
  }
});
function splitSpace(v){const out=[];let d=0,cur='';for(const ch of v){if(ch==='(')d++;else if(ch===')')d--;if(ch===' '&&d===0){if(cur)out.push(cur);cur=''}else cur+=ch}if(cur)out.push(cur);return out}
let first=true;
h=h.replace(/<script>([\s\S]*?)<\/script>/g,(m,code)=>{
  // iOS 10 Safari mishandles functions declared inside a top-level { } block (they can lose
  // sight of the block's consts, e.g. "Can't find variable: SB"). Ship the app wrapped in a
  // plain function instead; the few names inline HTML handlers call are exported to window.
  {const t=code.trim();if(t.startsWith('{')&&t.endsWith('}')&&t.includes('const SB='))code='(function(){'+t.slice(1,-1)+'\nwindow.setVol=setVol;window.setVoice=setVoice;window.setRemind=setRemind;\n})();'}
  const out=esbuild.transformSync(code,{target:'es2017',supported:{'async-await':false},loader:'js',minifyWhitespace:false,legalComments:'none'}).code;
  if(/[!~+\-]\s*await\s/.test(out))throw new Error('iOS 10 cannot parse "!await x": store it first: const ok=await x;if(!ok)');
  const pre=first?poly+'window.__GAPS='+JSON.stringify(GAPS)+';':'';first=false;
  return '<script>'+pre+out.replace(/<\/script/gi,'<\\/script')+'</script>';
});
fs.writeFileSync(process.argv[3]||path.join(root,'public/app.html'),h);
console.log('built public/app.html',h.length);
