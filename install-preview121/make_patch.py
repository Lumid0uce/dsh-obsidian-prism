import difflib, pathlib, sys
tx=pathlib.Path(sys.argv[1])
files=['package.json','pnpm-lock.yaml','node_modules/.pnpm/lock.yaml']
out=[]
for rel in files:
    a=(tx/'baseline-profile'/rel).read_text(encoding='utf-8').splitlines(True)
    b=(tx/'modified-profile'/rel).read_text(encoding='utf-8').splitlines(True)
    out.extend(difflib.unified_diff(a,b,fromfile='a/'+rel,tofile='b/'+rel,n=3))
(tx/'DIFF_FILE').write_text(''.join(out),encoding='utf-8')
