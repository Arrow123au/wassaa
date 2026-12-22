"""fetch.py WORK [id ...]: fetch the FSD50K clips that assets/sfx/CREDITS.txt lists (or the ids given; CC0 only) from the Hugging Face copy of the dataset."""
import sys,os,re,pickle,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from work import WORK
from concurrent.futures import ThreadPoolExecutor
D=WORK+'ext/fsd50k/';os.makedirs(D+'clips',exist_ok=True)
I=pickle.load(open(D+'idx.pkl','rb'))
if len(sys.argv)>1: ids=sys.argv[1:]
else: ids=[i for i in re.findall(r'freesound\.org/s/(\d+)',open(os.path.dirname(os.path.abspath(__file__))+'/../../assets/sfx/CREDITS.txt').read()) if i in I]
ids=list(dict.fromkeys(ids)); bad=[i for i in ids if i not in I]; print('not CC0/unknown:',bad)
def get(i):
    p=D+f'clips/{i}.wav'
    if os.path.exists(p) and os.path.getsize(p)>1000: return
    r=subprocess.run(['curl','-sSL','--fail','--retry','4','-m','90','-A','sfx-fetch/1.0','-o',p,f'https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/{I[i][0]}/{i}.wav'],capture_output=True,text=True)
    if r.returncode: print(i,r.stderr.strip()[:120])
with ThreadPoolExecutor(4) as ex: list(ex.map(get,[i for i in ids if i in I]))
print(len(os.listdir(D+'clips')))
