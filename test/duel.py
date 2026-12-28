# reads what test/duel.cjs printed (one file for each class) and shows how often a rating was right: python3 test/duel.py <files…>
import json,sys
R=[]
for f in sys.argv[1:]:
    R+=json.loads(open(f).read())
for rank in (0,2,3):
  for lo,hi in ((1,3),(4,7),(8,12),(13,20),(21,30),(31,40),(41,50)):
    out=[]
    for a,b in ((.0,.7),(.7,1.05),(1.05,1.5),(1.5,2),(2,2.7),(2.7,4),(4,99)):
        Q=[r for r in R if r[0]==rank and lo<=r[3]<=hi and a<=r[6]/r[4]<b]
        d=sorted(r[7] for r in Q)
        out.append('%.1f-%.1f n%-2d %3d%% %.2f'%(a,b,len(Q),100*sum(r[5]=='lost' for r in Q)/len(Q),d[len(d)//2]) if Q else ' '*20)
    print('rank %d L%2d-%2d '%(rank,lo,hi)+' | '.join(out))

