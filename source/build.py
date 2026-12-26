import os
for src in ('tallital.py','light.py'):
 path=os.path.join(os.path.dirname(os.path.abspath(__file__)),src)
 with open(path,encoding='utf-8-sig') as f:exec(compile(f.read(),path,'exec'))
