import json,glob,os,collections,html,re,sys
bad=collections.defaultdict(list)
for f in sorted(glob.glob('/tmp/aud/mx/*.json')):
  n=os.path.basename(f)[:-5]
  try:d=json.loads(html.unescape(open(f).read().split('\n')[0]))
  except: print(n,'NO DATA');continue
  for r in d:
    p=[]
    if r.get('err'):p.append('ERR '+r['err'][:60])
    if r.get('hx'):p.append(f"SIDEWAYS+{r['hx']}")
    if r.get('vy'):p.append(f"scroll+{r['vy']}")
    ov=[o for o in r.get('ov',[])];
    if r.get('nov'):p.append(f"OVERLAP:{ov}")
    cl=[c for c in r.get('clip',[]) if not c.startswith(('Leg ','Casual','Rated','Set '))]
    if cl:p.append(f"cut:{cl}")
    if r.get('noff'):p.append(f"OFF:{r['off']}")
    sm=[s for s in r.get('small',[]) if not s.startswith('i(') and not re.match(r'^\d',s)]
    if sm:p.append(f"small:{sm}")
    if p:bad[r['s']].append((n,p))
only=sys.argv[1:] 
for s,v in bad.items():
  if only and s not in only:continue
  print('==',s,len(v))
  for n,p in v:print('   ',n.ljust(13),' | '.join(p)[:200])
