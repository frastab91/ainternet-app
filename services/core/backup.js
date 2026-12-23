import {DatabaseSync,backup} from 'node:sqlite';
import {existsSync,chmodSync,mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const source=resolve(process.env.COMMUNITY_DB||fileURLToPath(new URL('../../data/community.sqlite',import.meta.url)));
const target=process.argv[2]&&resolve(process.argv[2]);
if(!target||target===source||existsSync(target)||!existsSync(source))throw Error('Usage: npm run backup -- /private/path/unique-backup.sqlite (existing source required)');
mkdirSync(dirname(target),{recursive:true,mode:0o700});
process.umask(0o077);
const db=new DatabaseSync(source,{readOnly:true});
try{await backup(db,target);chmodSync(target,0o600);console.log('Private consistent backup created. Do not commit or share it.');}finally{db.close();}
