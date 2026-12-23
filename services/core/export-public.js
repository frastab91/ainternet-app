import {createCore} from './core.js';
import {existsSync,readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';

const root=fileURLToPath(new URL('../../',import.meta.url));
const project=JSON.parse(readFileSync(root+'package.json','utf8'));
const path=process.env.COMMUNITY_DB||root+'data/community.sqlite';
const out=resolve(process.argv[2]||root+'public-data/snapshot.json');
if(!existsSync(path))throw Error('Database does not exist; set COMMUNITY_DB to the live instance.');
if(resolve(path)===out)throw Error('Snapshot output must differ from the database');
const repo=process.env.PROJECT_REPO||project.repository.url.replace(/\.git$/,'');
const origin=process.env.PUBLIC_ORIGIN||null;
if(origin){const u=new URL(origin);if(u.protocol!=='https:'||u.origin!==origin)throw Error('PUBLIC_ORIGIN must be an HTTPS origin');}
const core=createCore(path,Date.now,repo);
try{
  const snapshot={...core.publicSnapshot(),origin,source:'instance'};
  mkdirSync(dirname(out),{recursive:true});
  const tmp=out+'.'+randomUUID()+'.tmp';
  writeFileSync(tmp,JSON.stringify(snapshot,null,2)+'\n',{flag:'wx',mode:0o644});
  renameSync(tmp,out);
  console.log('Public snapshot written to '+out+'; no private access keys or individual votes exported.');
}finally{core.close();}
