// ---------- Testers, Beta tags, the 3-match survey, and deleting your account ----------
const BETA={duels:1,board:1};               // new features carry a Beta tag for a while
const FEAT={};                              // {key:{testers:1}} = testers only until it's opened to everyone
const feat=k=>!FEAT[k]||!FEAT[k].testers||!!P.tester;
const betaTag=k=>BETA[k]?'<span class="beta">Beta</span>':'';
async function flagsLoad(){if(!cloudOK())return;try{const f=await rpc('my_flags',{p_device:devId()});if(!!P.tester!==!!f.tester){P.tester=!!f.tester;saveP();render()}}catch(e){}}
setTimeout(flagsLoad,4000);

// survey: once, after your 3rd finished match
function surveyCard(){const pr=P.me&&!P.me.guest?prof(ME_EMAIL):null;if(!pr||(pr.games||0)<3||P.survey)return '';const v=S.sv??={ease:0,conf:'',add:''};
  return `<section class="card survey"><div class="ch"><h2>Quick question</h2><button class="wchide" data-a="svno">Not now</button></div>
  <p class="sub">You've played 3 matches. Three quick answers help shape Ton+.</p>
  <p class="lbl">How easy is scoring?</p><div class="segf five">${[1,2,3,4,5].map(n=>`<button data-a="svease" data-v="${n}" aria-pressed="${v.ease===n}">${n}</button>`).join('')}</div><p class="note svk"><span>1 = hard</span><span>5 = easy</span></p>
  <label class="obf"><span>Anything confusing?</span><textarea data-sv="conf" rows="2" placeholder="Optional">${esc(v.conf)}</textarea></label>
  <label class="obf"><span>What would you add?</span><textarea data-sv="add" rows="2" placeholder="Optional">${esc(v.add)}</textarea></label>
  <button class="btn" data-a="svsend" ${v.ease?'':'disabled'}>Send</button></section>`}

function deleteSheet(){const d=S.del;return `<div class="scrim" data-a="delx"></div><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="del-t" tabindex="-1"><div class="grab"></div><div class="shead"><h2 id="del-t">Delete my account</h2><button class="k q done" data-a="delx">Cancel</button></div>
  <p class="sub">This permanently removes your account, stats, ratings, duels and board scores. Matches you played with others stay on their records as "Former member". This can't be undone.</p>
  <label class="obf"><span>Your 4-digit PIN</span><input data-del="pin" type="password" inputmode="numeric" maxlength="4" value="${esc(d.pin||'')}" placeholder="••••"></label>
  ${d.err?`<p class="err" role="alert">${esc(d.err)}</p>`:''}
  <button class="btn danger" data-a="delgo" ${d.busy?'disabled':''}>${d.busy?'Deleting…':d.sure?'Tap again to delete forever':'Delete my account'}</button></div>`}

Object.assign(H,{
  svease(v){S.sv.ease=+v;render()},svno(){P.survey='skipped';saveP();render()},
  svsend(){const v=S.sv;P.survey='sent';saveP();count('feature:survey');S.sv=null;CEL={big:'Thanks!',sub:'Survey sent'};render();rpc('send_feedback',{p_body:`Survey · scoring ease ${v.ease}/5\nConfusing: ${v.conf||'–'}\nWould add: ${v.add||'–'}`,p_meta:{kind:'survey',ease:v.ease,email:ME_EMAIL||null,level:LVL(),v:VERSION_TAG}}).catch(()=>{})},
  delopen(){if(!cloudOK()){S.del={err:'Only club accounts can be deleted here. On this device, use Testing → Reset and start over.'}}else S.del={};render()},
  delx(){S.del=null;render()},
  async delgo(){const d=S.del;d.err='';if(!/^\d{4}$/.test(d.pin||'')){d.err='Enter your 4-digit PIN.';render();return}if(!d.sure){d.sure=1;render();return}d.busy=1;render();
    try{await rpc('delete_me',{p_device:devId(),p_pin:d.pin});const e=ME_EMAIL;delete P.profiles[e];delete P.accounts[e];P.myBot=null;P.badges=null;P.champs=null;P.survey=null;S.del=null;count('feature:account-deleted');localSignOut('deleted')}
    catch(x){d.busy=0;d.sure=0;d.err=isOff(x)?"You're offline. Try again when connected.":x.message;render()}}
});
document.addEventListener('input',e=>{const t=e.target;if(!t.matches)return;if(t.matches('[data-sv]')&&S.sv)S.sv[t.dataset.sv]=t.value;if(t.matches('[data-del]')&&S.del)S.del[t.dataset.del]=t.value});

// feedback screenshots: shrink to 1000px JPEG so they upload quickly, up to 3
function shrinkImg(file){return new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1000/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);res(cv.toDataURL('image/jpeg',.7))};im.onerror=()=>res(null);im.src=r.result};r.onerror=()=>res(null);r.readAsDataURL(file)})}
document.addEventListener('change',async e=>{const t=e.target;if(!t.matches||!t.matches('[data-fbimg]')||!S.fb)return;const f=S.fb;f.imgs=f.imgs||[];f.imgBusy=1;fbKeep&&fbKeep();render();
  for(const file of Array.prototype.slice.call(t.files||[],0,3-f.imgs.length)){const u=await shrinkImg(file);if(u)f.imgs.push(u)}f.imgBusy=0;render()});
