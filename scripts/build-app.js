// Builds public/app.html from src/app.html with every inline script lowered
// for older Safari (iPads stuck on iOS 12), plus small polyfills.
const fs=require('fs'),path=require('path');
const esbuild=require(process.env.ESBUILD_PATH||'esbuild');
const root=path.join(__dirname,'..');
let h=fs.readFileSync(process.argv[2]||path.join(root,'src/app.html'),'utf8');
const poly=`if(!Array.prototype.flat)Array.prototype.flat=function(d){d=d===undefined?1:d;return this.reduce(function(a,v){return a.concat(Array.isArray(v)&&d>0?v.flat(d-1):v)},[])};if(!Array.prototype.flatMap)Array.prototype.flatMap=function(f,t){return this.map(f,t).flat()};if(!Object.fromEntries)Object.fromEntries=function(e){var o={};Array.from(e).forEach(function(p){o[p[0]]=p[1]});return o};`;
// clamp(a,b,c) -> max(a,min(b,c)) (Safari 11.1+); container units -> viewport guesses.
function splitTop(s){const out=[];let d=0,cur='';for(const ch of s){if(ch==='('){d++}else if(ch===')'){d--}if(ch===','&&d===0){out.push(cur);cur=''}else cur+=ch}out.push(cur);return out}
function noClamp(v){let i;while((i=v.indexOf('clamp('))>=0){let d=0,j=i+5;for(;j<v.length;j++){if(v[j]==='(')d++;else if(v[j]===')'){d--;if(d===0)break}}const [a,b,c]=splitTop(v.slice(i+6,j));v=v.slice(0,i)+`max(${a.trim()},min(${b.trim()},${c.trim()}))`+v.slice(j+1)}return v}
function fallback(v){let f=noClamp(v);f=f.replace(/(\d*\.?\d+)cqh/g,(x,n)=>(+n*0.45).toFixed(2)+'vh').replace(/(\d*\.?\d+)cqw/g,(x,n)=>(+n*0.8).toFixed(2)+'vw').replace(/(\d*\.?\d+)cqi/g,(x,n)=>(+n*0.8).toFixed(2)+'vw');return f.replace(/dvh\b/g,'vh')}
// CSS fallbacks for old Safari: a safe copy of each modern value goes first.
h=h.replace(/<style>([\s\S]*?)<\/style>/g,(m,css)=>'<style>'+css
  .replace(/([{;]\s*)([a-z-]+):([^;{}]*(?:clamp\(|cq[hwi]\b)[^;{}]*)/g,(x,a,prop,v)=>`${a}${prop}:${fallback(v)};${prop}:${v}`)
  .replace(/([{;]\s*)([a-z-]+):([^;{}]*dvh\b[^;{}]*)/g,(x,a,prop,v)=>`${a}${prop}:${v.replace(/dvh/g,'vh')};${prop}:${v}`)
  .replace(/([{;]\s*)inset:\s*0(?=[;}])/g,'$1top:0;right:0;bottom:0;left:0;inset:0')+'</style>');
let first=true;
h=h.replace(/<script>([\s\S]*?)<\/script>/g,(m,code)=>{
  const out=esbuild.transformSync(code,{target:'es2017',loader:'js',minifyWhitespace:false,legalComments:'none'}).code;
  const pre=first?poly:'';first=false;
  return '<script>'+pre+out.replace(/<\/script/gi,'<\\/script')+'</script>';
});
fs.writeFileSync(process.argv[3]||path.join(root,'public/app.html'),h);
console.log('built public/app.html',h.length);
