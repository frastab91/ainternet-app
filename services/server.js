import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { createCore } from './core/core.js';
import { createHandler } from './handler.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const port=Number(process.env.PORT||8000);
const core=createCore(process.env.COMMUNITY_DB||root+'data/community.sqlite',Date.now,process.env.PROJECT_REPO||'');
const server=http.createServer(createHandler(core,{root,port}));
server.requestTimeout=15000;server.headersTimeout=10000;
function run(){try{const r=core.tick();if(r)console.log('Daily round recorded',r.day,r.outcome);}catch(e){console.error('Daily round failed',e.message);}}
run();const timer=setInterval(run,30000);timer.unref();
server.listen(port,'127.0.0.1',()=>console.log('The Internet’s App · http://127.0.0.1:'+port));
const stop=()=>{clearInterval(timer);server.close(()=>{core.close();process.exit(0);});};
process.on('SIGINT',stop);process.on('SIGTERM',stop);
