import {createCore} from './core.js';
import {fileURLToPath} from 'node:url';
const [role,...words]=process.argv.slice(2);
if(!role||!words.length){console.error('Usage: npm run account -- human|maintainer|reviewer|rescue "Display name"');process.exit(1);}
const db=createCore(process.env.COMMUNITY_DB||fileURLToPath(new URL('../../data/community.sqlite',import.meta.url)));
try{const result=db.provision(role,words.join(' '));console.log(JSON.stringify(result,null,2));console.log('Keep the access key private. It is shown only once.');}
catch(e){console.error(e.message);process.exitCode=1;}finally{db.close();}
