#!/usr/bin/env python3
# The scoreboard you get when the phone lies on its side: every game on every phone shape, plain and with a notch.
# Nothing may be cut off, overlap or slide under the bottom line. Run by tests/devices/run.sh (needs the page server on 8099)
import json,sys
from playwright.sync_api import sync_playwright
P={'profiles':{},'log':[],'dlog':{},'accounts':{'t@x.com':{'name':'Tess','no':3,'pin':'1234','me':True}},'me':{'email':'t@x.com','name':'Tess','level':'intermediate'},'seenVer':'99','a2hsDone':1}
NM="T.S.cc=null;T.S.dr=null;T.S.match=null;const mk=(g,pl,o)=>{T.begin(T.newMatch({game:g,players:pl,pbot:pl.map(()=>null),pemail:pl.map(()=>''),legs:3,rated:false,...(o||{})}));T.S.match.pending=null;T.S.view='game';T.render();return T.S.match};"
TM="T.S.match=null;T.begin(T.newMatch({game:'%s',mode:'teams',teams:[{name:'Team 1',members:['Jamie','Beatrice'],bots:[null,null],emails:['','']},{name:'The Flying Flights of Oxford',members:['Cal','Dee'],bots:[null,null],emails:['','']}],legs:3,rated:false}));T.S.match.pending=null;T.S.view='game';const m=T.S.match;"
CASES={'501':NM+"const m=mk('501',['Jamie','Mike']);m.rem=[501,170];m.turn=1;T.render()",'501 low':NM+"const m=mk('501',['Jamie','Mike']);m.rem=[2,170];T.render()",'501x3':NM+"const m=mk('501',['Jamie','Maximilian von Hohenberg','Big Lou']);m.rem=[401,456,136];m.turn=2;T.render()",'501x4':NM+"const m=mk('501',['Jamie','Mike','Big Lou','Dana']);m.rem=[401,456,136,388];m.turn=2;T.render()",
'teams':TM%'501'+"m.rem=[501,161];m.turn=1;T.render()",'cricket':NM+"T.P.crAuto=false;const m=mk('cricket',['Jamie','Maximilian']);m.mk=[[3,2,1,0,3,0,1],[3,3,0,1,0,0,2]];m.cp=[340,157];T.render()",'cricket3':NM+"const m=mk('cricket',['Jamie','Mike','Zoe']);m.mk=[[3,2,1,0,3,0,1],[3,3,0,1,0,0,2],[1,0,0,3,0,0,0]];m.cp=[340,157,32];T.render()",'cricket4':NM+"const m=mk('cricket',['Jamie','Mike','Zoe','Maximilian']);m.mk=[[3,2,1,0,3,0,1],[3,3,0,1,0,0,2],[1,0,0,3,0,0,0],[3,3,3,3,3,3,3]];m.cp=[340,157,32,400];T.render()",
'cricket teams':TM%'cricket'+"m.mk=[[3,2,1,0,3,0,1],[3,3,0,1,0,0,2]];m.cp=[340,157];T.render()",'killer2':NM+"const m=mk('killer',['Jamie','Mike']);m.lives=[3,1];T.render()",'killer4':NM+"const m=mk('killer',['Jamie','Mike','Big Lou','Dana']);m.lives=[3,1,0,2];m.kil=[true,false,false,true];T.render()",
'koth':"T.S.match=null;const s=T.S.setup;s.game='koth';s.mode='single';const m=T.newMatch({game:'koth',players:['Jamie','Mike','Zoe'],pbot:[null,null,null],pemail:['','',''],legs:1,kpts:2,kst:501,rated:false});T.begin(m);T.S.view='game';const g=T.S.match;g.pending=null;T.S.match=g;if(g.koth&&g.koth.king==null)g.koth.king=0;T.S.match.rem=[601,140];T.S.match.turn=1;T.render()"}
JS="""()=>{const s=document.getElementById('side');if(!s)return ['no board'];const o=[],F=s.querySelector('footer').getBoundingClientRect(),W=innerWidth,H=innerHeight;
if(document.documentElement.scrollWidth>W+1)o.push('page wider');if(Math.abs(F.bottom-H)>1)o.push('footer at '+F.bottom+' of '+H);
s.querySelectorAll('.sc').forEach((c,i)=>{const r=c.getBoundingClientRect();[...c.children].forEach(k=>{const rg=document.createRange();rg.selectNodeContents(k);const q=rg.getBoundingClientRect();if(!q.width)return;const cut=getComputedStyle(k).overflow==='hidden';if(!cut&&(q.left<r.left-1||q.right>r.right+1))o.push(i+' '+k.tagName+' "'+k.textContent.slice(0,14)+'" sticks out '+Math.round(Math.max(r.left-q.left,q.right-r.right)));if(q.bottom>F.top+2)o.push(i+' '+k.tagName+' "'+k.textContent.slice(0,14)+'" under the footer '+Math.round(q.bottom-F.top))});
const k=[...c.children].filter(x=>x.tagName!=='I');for(let j=1;j<k.length;j++){const a=k[j-1].getBoundingClientRect(),b=k[j].getBoundingClientRect();if(b.top<a.bottom-4)o.push(i+' '+k[j].tagName+' over '+k[j-1].tagName+' by '+Math.round(a.bottom-b.top))}});
s.querySelectorAll('.sg span,.sg i').forEach(c=>{const v=c.querySelector('svg');if(v&&v.getBoundingClientRect().height>c.getBoundingClientRect().height+1)o.push('mark taller than its row')});
return [...new Set(o)]}"""
SZ=[(568,320),(640,360),(667,375),(740,360),(780,360),(812,375),(844,390),(852,393),(896,414),(915,412),(932,430),(960,440),(882,344),(1024,480)]
bad=0
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for notch in (0,59):
        for w,h in SZ:
            if notch and w<812 or notch and h<360:continue # phones that small have no notch
            c=br.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=True,is_mobile=True);p=c.new_page();p.on('pageerror',lambda e:print('ERR',e))
            p.add_init_script("window.setInterval=()=>0;try{speechSynthesis.speak=()=>{}}catch(e){};if(!localStorage.getItem('tps.v3'))localStorage.setItem('tps.v3',%s)"%json.dumps(json.dumps(P)))
            p.route('**/api/**',lambda r:r.fulfill(status=200,content_type='application/json',body='{}'));p.goto('http://localhost:8099/app.html');p.wait_for_timeout(400)
            p.add_style_tag(content='.cel,.rankup,.coachtip{display:none!important}'+('#side{padding-left:59px!important;padding-right:59px!important}#side footer{padding-bottom:21px!important}' if notch else ''));p.evaluate("()=>Promise.all(['600','700'].map(w=>document.fonts.load(w+' 40px Barlow Condensed')).concat([document.fonts.load('500 14px Barlow')]))")
            for n,js in CASES.items():
                p.evaluate("()=>{const T=__T;%s}"%js);r=p.evaluate(JS)
                if r:bad+=1;print(' ',w,h,'notch' if notch else '',n,r)
            c.close()
    br.close()
print(f'== on its side: {len(CASES)} games, {len(SZ)} phones, {bad} problems');sys.exit(1 if bad else 0)
