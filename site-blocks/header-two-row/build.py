import json
css=open('/home/user/tr/tr.css').read().replace('\n','')
js='\n'.join(l.strip() for l in open('/home/user/tr/tr.js').read().split('\n')).replace('</','<\\/')
blk=open('/home/user/tr/block.js').read()
import re
blk=re.sub(r'const TR_CSS = .*;\n',lambda m:'const TR_CSS = '+json.dumps(css)+';\n',blk,1)
blk=re.sub(r'const TR_JS = .*;\n',lambda m:'const TR_JS = '+json.dumps(js)+';\n',blk,1)
open('/home/user/tr/block.js','w').write(blk);print(len(blk))
