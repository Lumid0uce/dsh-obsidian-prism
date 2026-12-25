import sys, os, json, hashlib, re
from pathlib import Path
files = ['package.json','pnpm-lock.yaml','node_modules/.pnpm/lock.yaml']
plugin='dsh-obsidian-prism'
def sha(s): return hashlib.sha256(s).hexdigest()
def inspect(root):
    data=[(root/n).read_bytes() for n in files]
    source=json.loads(data[0])['dependencies'][plugin]
    assert source.startswith("link:")
    for s in data[1:]:
        block = re.findall(r'(?m)^      dsh-obsidian-prism:\r?\n        specifier: ([^\r\n]+)\r?\n        version: ([^\r\n]+)',s.decode())
        assert block==[(source,source)], block
    source=Path(source[5:]).resolve(strict=True)
    assert source.name==plugin
    return source,data
if __name__=='__main__':
    base=Path(sys.argv[1])
    path,data=inspect(base)
    for name,b in zip(files,data): print(name,sha(b))
    bundle=(path/'client.js').read_bytes()
    version=json.loads((path/'package.json').read_bytes())['version']
    print('source',path)
    print('version',version,'locks_match',True,'bundle_sha256',sha(bundle))
    print('outline_dom',b"index.className = 'op-outline-index'" in bundle,'outline_css',b"#op-prism-outline::before" in bundle,'hot_reload',b'createHostHotReloadBridge' in bundle)
    if len(sys.argv)>2:
        link=Path(sys.argv[2]).resolve(strict=True)
        print('link',link,'link_matches_config',link==path)
        assert link==path

