import json,sys,html,re
s=sys.stdin.read();m=re.search(r'<pre id="o">(.*?)</pre>',s,re.S)
if not m: print('  NO DATA');sys.exit()
for r in json.loads(html.unescape(m.group(1))):
  if r.get('i') is None: continue
  flag=[]
  if 'hole' in r and not r.get('holeOn'): flag.append('SPOTLIGHT OFF-SCREEN')
  if r.get('cardOn') is False: flag.append('CARD OFF-SCREEN')
  if r.get('cover'): flag.append('CARD COVERS TARGET %dpx'%r['cover'])
  print(' ',r['i']+1,r.get('view','').ljust(8),(r.get('title') or '')[:26].ljust(27),'spot' if 'hole' in r else 'none','|',' '.join(flag) or 'ok')
