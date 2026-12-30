import fs from 'node:fs'; import path from 'node:path';
const root='dist', html=fs.readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.html'));
let bad=new Set, n=0, raw=0;
for(const f of html){const s=fs.readFileSync(path.join(root,f),'utf8');
 for(const m of s.matchAll(/(?:href|src)="(\/[^"#?]*)/g)){n++;const p=path.join(root,decodeURIComponent(m[1]));if(!(fs.existsSync(p)&&(fs.statSync(p).isFile()||fs.existsSync(path.join(p,'index.html')))))bad.add(f+' -> '+m[1])}
 if(/&gt; \[!|\[!(tip|note|warning)/i.test(s))raw++}
console.log({pages:html.length,links:n,broken:[...bad],rawCallouts:raw});
if (bad.size) process.exitCode = 1;
