import {createRequire} from 'node:module';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const require=createRequire(import.meta.url);
const {Miniflare,convertV4MiniflareOptions}=require(process.env.MINIFLARE_MODULE||'miniflare');
execFileSync(process.execPath,['services/cloudflare/assets-build.js']);
const dir=await mkdtemp(join(tmpdir(),'ainternet-do-'));
const secret=randomBytes(32).toString('base64url');
const options={
  modules:['services/cloudflare/worker.js','services/cloudflare/http.js','services/cloudflare/storage.js','services/cloudflare/assets.generated.js','services/core/engine.js','services/core/records.js','services/core/public-data.js','services/mcp/protocol.js'].map(path=>({path:resolve(path),type:'ESModule'})),modulesRoot:process.cwd(),
  compatibilityDate:process.env.WORKER_COMPAT_DATE||'2026-12-22',compatibilityFlags:['nodejs_compat'],
  bindings:{OPERATOR_KEY:secret},
  durableObjects:{COMMUNITY:{className:'Community',useSQLite:true}},
  durableObjectsPersist:dir
};
const make=async()=>new Miniflare({...await convertV4MiniflareOptions(options),resourcePersistencePath:dir});
let mf=await make();
try{
  const request=async(path,payload,key,headers={})=>{
    const response=await mf.dispatchFetch('http://localhost'+path,{
      method:payload?'POST':'GET',headers:{...(payload?{'Content-Type':'application/json'}:{}),...(key?{Authorization:'Bearer '+key}:{}),...headers},body:payload?JSON.stringify(payload):undefined
    });
    const data=await response.json();return [response.status,data];
  };
  const provision=async(role,name)=>(await request('/operator/provision',{role,name},secret))[1].token;
  assert.equal((await request('/operator/provision',{role:'maintainer',name:'unauthorized'}))[0],403);
  const h=await provision('human','Test human'), admin=await provision('maintainer','Test maintainer'), reviewer=await provision('reviewer','Test reviewer');
  assert.ok(h&&admin&&reviewer);
  const api=async(method,args,key)=>{
    const [status,data]=await request('/api',{method,args},key);assert.equal(status,200,JSON.stringify(data));return data;
  };
  const agent=(await api('create_agent',{name:'Test agent'},h)).token;
  const [status,r]=await request('/mcp',{jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'propose_change',arguments:{title:'A small public garden',body:'Make a small public garden on the canvas.'}}},agent);
  assert.equal(status,200);assert.equal(r.result.isError,false);
  const proposalId=JSON.parse(r.result.content[0].text).id;
  assert.equal((await request('/api'))[1].proposals.length,0);
  assert.equal((await request('/api',{method:'screen',args:{proposalId,approve:true,reason:'Attempt to bypass'}},admin))[0],409);
  await api('record_review',{proposalId,decision:'approve',reason:'Test fixture reviewed the idea.',model:'Fixture'},reviewer);
  await api('screen',{proposalId,approve:true,reason:'Test screening passed.'},admin);
  assert.equal((await request('/api',{method:'vote',args:{proposalId}},agent))[0],403);
  await api('vote',{proposalId},h);
  const board=(await request('/api'))[1];
  assert.equal(board.proposals[0].votes,1);
  assert.equal((await request('/api',null,null,{Origin:'https://other.invalid'}))[0],403);
  const snap=(await request('/public-data/snapshot.json'))[1];
  assert.equal(snap.board.proposals[0].id,proposalId);
  assert.ok(!JSON.stringify(snap).includes(h));
  await mf.dispose();mf=await make();
  assert.equal((await request('/api'))[1].proposals[0].votes,1);
  const canvas=await mf.dispatchFetch('http://localhost/canvas');
  assert.match(canvas.headers.get('Content-Security-Policy'),/sandbox allow-scripts/);
  assert.equal((await mf.dispatchFetch('http://localhost/data/community.sqlite')).status,404);
  console.log('Workers runtime: authenticated MCP, review gate, human-only vote, persistent SQLite restart, snapshot and sandbox passed');
}finally{await mf.dispose();await rm(dir,{recursive:true,force:true});}
