# fetch.py <saved job text> name1 name2 ...  (in job order)
import re,sys,subprocess
t=open(sys.argv[1]).read();jobs=re.split(r'(?=^Job vjob_)',t,flags=re.M)[1:]
for j,n in zip(jobs,sys.argv[2:]):
    st=re.search(r'\): (\w+)\.',j).group(1);ch=re.search(r'Charged: (\d+)',j);u=re.search(r'\): (https://\S+&dl=1)',j);a=re.search(r'file_\w+',j)
    print(n,st,'charged',ch and ch.group(1),a and a.group(0))
    if u: subprocess.run(['curl','-sS','-m','60','-o',n,u.group(1)],check=True)
