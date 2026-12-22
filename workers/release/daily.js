// The server invokes the same transactional operation every 30 seconds.
// An external scheduler can invoke this command against a stopped or running local instance.
import {createCore} from '../../services/core/core.js';
import {fileURLToPath} from 'node:url';
const core=createCore(process.env.COMMUNITY_DB||fileURLToPath(new URL('../../data/community.sqlite',import.meta.url)));
try{console.log(JSON.stringify(core.tick()));}finally{core.close();}
