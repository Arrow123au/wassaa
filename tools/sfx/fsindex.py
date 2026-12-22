"""fsindex.py WORK: rebuild WORK/ext/fsd50k/idx.pkl (CC0 clips only) from the metadata files of the dataset. --check compares with the existing index."""
import json,csv,pickle,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from work import WORK
D=WORK+'ext/fsd50k/';I={}
for sp in('dev','eval'):
    L={r['fname']:r['labels'] for r in csv.DictReader(open(D+sp+'.csv'))}
    for k,v in json.load(open(D+f'{sp}_clips_info_FSD50K.json')).items():
        if 'publicdomain/zero/1.0' in v['license']:I[k]=(sp,v['title'],v['uploader'],v['description'],v['tags'],L.get(k,''))
if '--check' in sys.argv:
    o=pickle.load(open(D+'idx.pkl','rb'));print(len(I),len(o),set(I)==set(o),all(I[k][:3]==tuple(o[k][:3]) for k in o if k in I))
    s=json.load(open(WORK+'stage_b/sources.json'));print('stage sources not CC0 in metadata:',[k for k in s if k[2:] not in I])
else:pickle.dump(I,open(D+'idx.pkl','wb'));print(len(I),'CC0 clips')
