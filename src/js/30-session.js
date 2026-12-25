/* ---------- Your own training session ----------
   P.tplan = [{k: drill, m: minutes}] once you change the picked session, saved to your account. Empty means the app picks.
   S.ted = the row that's open for editing, S.tadd = the drill list (i = row being swapped, or -1 to add). */
const TPMAX=8;
function tOwn(){return Array.isArray(P.tplan)&&P.tplan.length?(L=>L.length?L:null)(P.tplan.filter(x=>x&&DR[x.k])):null}
function tMins(){return plan().reduce((a,x)=>a+(parseInt(x[1])||0),0)}
function tEdit(){return P.tplan=(tOwn()||plan().map(x=>({k:x[3],m:parseInt(x[1])||5}))).map(x=>({...x}))}
function tSave(L){P.tplan=L.length?L:null;saveP();render()}
function tRows(){const L=plan(),o=S.ted;return `<ol class="plan tpl">${L.map(([n,min,c,k],i)=>{const op=o===i;
  return `<li class="${op?'open':''}"><button class="tpr" data-a="ted" data-v="${i}" aria-expanded="${op}"><span class="ftx"><b>${esc(n)}</b><small>${esc(c)}</small></span><i>${min}</i><em aria-hidden="true">${op?'▴':'▾'}</em></button>
  ${op?`<div class="tpe"><div class="tpm"><button class="k q" data-a="tmn" data-v="${i}:-1" aria-label="Less time" ${parseInt(min)<=2?'disabled':''}>−</button><b>${min}</b><button class="k q" data-a="tmn" data-v="${i}:1" aria-label="More time" ${parseInt(min)>=30?'disabled':''}>+</button></div>
  <div class="tpb">${DOPT.includes(k)?`<button class="k q" data-a="dset" data-v="${k}" aria-label="${esc(n)} settings">Settings</button>`:''}<button class="k q" data-a="tswap" data-v="${i}">Swap</button><button class="k q" data-a="tmove" data-v="${i}:-1" aria-label="Move up" ${i?'':'disabled'}>↑</button><button class="k q" data-a="tmove" data-v="${i}:1" aria-label="Move down" ${i<L.length-1?'':'disabled'}>↓</button><button class="k q rm" data-a="tdel" data-v="${i}" ${L.length>1?'':'disabled'}>Remove</button></div></div>`:''}</li>`}).join('')}</ol>
  ${L.length<TPMAX?'<button class="btn alt tpadd" data-a="tadd">Add a drill</button>':`<p class="note">That's the most a session can hold.</p>`}`}
function tAddSheet(){const d=S.tadd,sw=d.i>=0,cur=sw?plan()[d.i]:null;return `<div class="scrim" data-a="taddx"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="ta-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="ta-t">${sw?`Swap ${esc(cur[0])}`:'Add a drill'}</h2><button class="k q done" data-a="taddx">Close</button></div>
  ${TGROUPS.map(([g,,ks])=>{const L=ks.filter(k=>!sw||k!==cur[3]);return L.length?`<p class="lbl">${g}</p><div class="tal">${L.map(k=>`<button data-a="tpick" data-v="${k}"><span class="ftx"><b>${esc(DR[k][0])}</b><small>${esc(DR[k][1])}</small></span><i>${DR[k][2]} min</i></button>`).join('')}</div>`:''}).join('')}</div>`}
Object.assign(H,{
  ted(v){S.ted=S.ted===+v?null:+v;render()},
  tmn(v){const [i,d]=v.split(':').map(Number),L=tEdit();if(!L[i])return;L[i].m=Math.max(2,Math.min(30,L[i].m+d));tSave(L)},
  tmove(v){const [i,d]=v.split(':').map(Number),L=tEdit(),j=i+d;if(!L[i]||!L[j])return;[L[i],L[j]]=[L[j],L[i]];S.ted=j;tSave(L)},
  tdel(v){S.tadd=null;const L=tEdit();if(L.length<2)return;L.splice(+v,1);S.ted=null;tSave(L)},
  tadd(){S.dsheet=null;S.tadd={i:-1};render()},tswap(v){S.dsheet=null;S.tadd={i:+v};render()},taddx(){S.tadd=null;render()},
  tpick(k){const d=S.tadd,L=tEdit();S.tadd=null;if(!d||!DR[k]){render();return}if(d.i>=0){if(L[d.i])L[d.i]={k,m:L[d.i].m};S.ted=d.i}else if(L.length<TPMAX){L.push({k,m:DR[k][2]});S.ted=L.length-1}count('feature:session-edit');tSave(L)},
  tauto(){P.tplan=null;S.tfocus='auto';S.ted=null;saveP();render()}
});
