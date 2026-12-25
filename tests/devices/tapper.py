#!/usr/bin/env python3
# Taps thousands of random buttons in real Chrome and reports crashes, empty pages, "undefined" or "NaN" on the screen,
# and text that sits on other text, is cut off or runs off the side (overlap.js, once for every kind of page it lands on).
# Usage: node tests/run.js calc && (cd tests/.build && python3 -m http.server 8099 &) && python3 tests/devices/tapper.py [taps] [seed]
import sys,json,time,os
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 4000;SEED=int(sys.argv[2]) if len(sys.argv)>2 else 1;now=int(time.time()*1000)
def P(games,**k):
    pr={'games':games,'wins':games//2,'xPts':501*games,'xDarts':27*games,'bestAvg':61.2,'hiOut':96,'t180':1,'t100':9,'cMarks':60*games,'cDarts':90*games,'bob27':120,'mlog':[{'t':now-(games-i)*36e5,'k':'x01' if i%3 else 'cricket','w':i%2,'pts':501,'darts':27,'marks':40,'opp':['a@x.com' if i%2 else 'bot']} for i in range(min(games,40))]} if games else {'games':0,'wins':0,'mlog':[]}
    return {'profiles':{'t@x.com':pr},'log':[],'dlog':{},'accounts':{'t@x.com':{'name':'Tess','no':3,'pin':'1234','me':True},'a@x.com':{'name':'Amy','no':4,'remote':1},'b@x.com':{'name':'Ben','no':5,'remote':1}},'recent':['a@x.com','b@x.com'],'me':{'email':'t@x.com','name':'Tess','level':'intermediate'},'seenVer':'99',**k}
WHO=[('new member',P(0),390,844),('regular',P(40,survey='sent',a2hsDone=1),412,915),('small phone',P(12),360,640),('tiny phone',P(40,survey='sent',a2hsDone=1),320,568),('on its side',P(40,survey='sent'),844,390),('tablet',P(40),820,1180),('visitor',{},390,844)]
JS="""async([N,seed,LOOK])=>{let looks=0;const seen=window.__seen??=new Set();let s=seed*7919+1;const rnd=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff},bad={},kinds={},slow={};const note=(k,x)=>{bad[k]=bad[k]||x};
window.addEventListener('error',e=>note('error '+e.message,last.slice(-5).join(' > ')));window.addEventListener('unhandledrejection',e=>note('promise '+(e.reason&&e.reason.message||e.reason),last.slice(-5).join(' > ')));const last=[];
const skip=/^(signout|sodo|delgo|share|copy|a2hs|gsign|fbshot|frsend|invite|cardshare|pcshare)/;
for(let i=0;i<N;i++){const over=document.querySelector('.bpop,.rankup,#tour')||[...document.querySelectorAll('#app .sheet')].pop(),root=over||document.body;
 let b=[...root.querySelectorAll('[data-a]')].filter(x=>!x.disabled&&x.tagName!=='A'&&!skip.test(x.dataset.a)&&!x.closest('#side')&&x.getClientRects().length);
 if(!b.length)b=[...document.querySelectorAll('.tabs [data-a]')];const e=b[Math.floor(rnd()*b.length)],k=e.dataset.a;kinds[k]=1;last.push(k+(e.dataset.v?':'+e.dataset.v.slice(0,12):''));if(last.length>40)last.shift();
 if(e.matches('input:not([type=checkbox]),textarea')){e.value=['','7','Zed','x@y.com'][Math.floor(rnd()*4)];e.dispatchEvent(new Event('input',{bubbles:true}))}
 const t=performance.now();try{e.click()}catch(x){note('threw '+x.message,last.slice(-5).join(' > '))}const d=performance.now()-t;if(d>250)slow[k]=Math.max(slow[k]||0,Math.round(d));
 const a=document.querySelector('#app');if(a.innerHTML.length<150)note('empty page',last.slice(-5).join(' > '));
 const tx=a.textContent+((document.getElementById('side')||{}).textContent||''),m=tx.match(/.{0,24}(undefined|NaN|\\[object|Infinity|null).{0,16}/);if(m&&!/annull/.test(m[0]))note('shows "'+m[0].trim()+'"',last.slice(-5).join(' > '));
 const top=document.querySelector('.bpop,.rankup,#tour')||[...document.querySelectorAll('#app .sheet')].pop()||a,sig=[...new Set([...top.querySelectorAll('*')].map(x=>x.tagName+'.'+(typeof x.className==='string'?x.className:'')))].sort().join();if(!seen.has(sig)&&looks<LOOK){seen.add(sig);looks++;for(const x of window.__overlap(top))note(x,last.slice(-4).join(' > '))}
 if(i%25===0)await new Promise(r=>setTimeout(r,rnd()<.1?60:0))}
return {bad,kinds:Object.keys(kinds).length,slow}}"""
total=0
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for name,p,w,h in WHO:
        c=br.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);g=c.new_page()
        g.add_init_script("try{speechSynthesis.speak=()=>{}}catch(e){};window.open=()=>null;window.confirm=()=>true;navigator.vibrate=()=>true;if(!localStorage.getItem('tps.v3')&&%s)localStorage.setItem('tps.v3',%s)"%(json.dumps(bool(p)),json.dumps(json.dumps(p))))
        g.add_init_script(path=os.path.join(os.path.dirname(os.path.abspath(__file__)),'overlap.js'));g.route('**/rest/v1/**',lambda r:r.fulfill(status=503,body='{}'));g.route('**/api/**',lambda r:r.fulfill(status=200,content_type='application/json',body='{}'))
        g.goto('http://localhost:8099/app.html');g.wait_for_timeout(600);t=time.time();n=0;bad={};kinds=0;slow={}
        while n<N: # a page that reloads itself (join, sign in) starts a new round
            try:r=g.evaluate(JS,[min(1000,N-n),SEED*100+n//1000,600]);bad.update(r['bad']);kinds=max(kinds,r['kinds']);slow.update(r['slow'])
            except Exception as e:
                if 'navigation' not in str(e) and 'destroyed' not in str(e):bad['stopped '+str(e)[:160]]=''
                g.wait_for_timeout(500)
            n+=1000
        total+=len(bad);print(f'{name} {w}x{h}: {N} taps, {time.time()-t:.0f}s, {kinds}+ kinds of button, {len(bad)} problems',('slow '+str(slow)) if slow else '',flush=True);[print('   ',k,'|',v) for k,v in bad.items()];c.close()
    br.close()
print('problems',total);sys.exit(1 if total else 0)
