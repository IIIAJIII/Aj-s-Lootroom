"""Weekly price update for the standalone site: runs update_prices.py and merges the result into site/data/prices.json."""
import json,os,subprocess,sys,tempfile
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';f=R+'site/data/prices.json';t=tempfile.mkdtemp()
subprocess.run([sys.executable,'-I',R+'update_prices.py',t],check=True);L=json.load(open(f))
for p in L:
    n=json.load(open(f"{t}/{p['set']}.json"))
    if len(n['p'])<.8*len(p['p']):sys.exit('te weinig prijzen voor '+p['set']+', er is niets gewijzigd')
    p.update({**n,'p':{**p['p'],**n['p']}})
json.dump(L,open(f,'w'),ensure_ascii=False);print({p['set']:(p['asOf'],len(p['p'])) for p in L})
