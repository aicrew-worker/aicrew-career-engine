import argparse,json
from pathlib import Path
from .core import validate_bundle,compare
from .vendor.aihawk import read_resume
p=argparse.ArgumentParser()
p.add_argument('--bundle',required=True)
p.add_argument('--resume',help='Optional local text/DOCX/PDF override read by adapted AIHawk reader')
a=p.parse_args()
b=json.loads(Path(a.bundle).read_text())
if a.resume: b['resume_text']=read_resume(Path(a.resume))
validate_bundle(b)
print(json.dumps([compare(b,j) for j in b['jobs']],ensure_ascii=False,indent=2))
