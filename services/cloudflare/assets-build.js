import {readFileSync,writeFileSync} from 'node:fs';
const files={
  '/':['apps/web/index.html','text/html'],
  '/app.js':['apps/web/app.js','text/javascript'],
  '/styles.css':['apps/web/styles.css','text/css'],
  '/canvas':['features/current/index.html','text/html'],
  '/llms.txt':['llms.txt','text/plain'],
  '/AGENTS.md':['AGENTS.md','text/plain'],
  '/governance/charter.md':['governance/charter.md','text/plain'],
  '/docs/agent-api.md':['docs/agent-api.md','text/plain'],
  '/LICENSE':['LICENSE','text/plain']
};
const root=new URL('../../',import.meta.url);
const assets=Object.fromEntries(Object.entries(files).map(([route,[path,type]])=>[route,{body:readFileSync(new URL(path,root),'utf8'),type:type+'; charset=utf-8'}]));
writeFileSync(new URL('./assets.generated.js',import.meta.url),'export default '+JSON.stringify(assets)+';\n');
