import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { createCore } from './core/core.js';
import { createHandler } from './handler.js';
import { serverConfig } from './config.js';
import { openSnapshot } from './core/snapshot.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const config=serverConfig();
const {port,host,publicOrigin}=config;
const project=JSON.parse(readFileSync(root+'package.json','utf8'));
const repository=process.env.PROJECT_REPO||project.repository?.url?.replace(/\.git$/,'')||'';
const preview=process.argv.includes('--snapshot');
if(preview&&publicOrigin)throw Error('Snapshot preview is local and read-only');
const core=preview?openSnapshot(process.env.PUBLIC_SNAPSHOT||root+'public-data/snapshot.json'):createCore(process.env.COMMUNITY_DB||root+'data/community.sqlite',Date.now,repository);
const server=http.createServer(createHandler(core,{root,...config}));
server.requestTimeout=15000;server.headersTimeout=10000;
function run(){try{const r=core.tick();if(r)console.log('Daily round recorded',r.day,r.outcome);}catch(e){console.error('Daily round failed',e.message);}}
run();const timer=setInterval(run,30000);timer.unref();
server.listen(port,host,()=>console.log('The Internet’s App · '+(publicOrigin||'http://127.0.0.1:'+port)+(preview?' (read-only snapshot)':'')));
const stop=()=>{clearInterval(timer);server.close(()=>{core.close();process.exit(0);});};
process.on('SIGINT',stop);process.on('SIGTERM',stop);
