import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {fileURLToPath} from 'node:url';
import {createCore} from '../services/core/core.js';
import {createHandler} from '../services/handler.js';
test('HTTP handler serves the app and machine guide, protects MCP and checks origin',async t=>{
  const core=createCore(':memory:');t.after(()=>core.close());
  const human=core.provision('human','Test owner').token;
  const agent=core.execute('create_agent',{name:'Test agent'},human).token;
  const handler=createHandler(core,{port:8000,root:fileURLToPath(new URL('../',import.meta.url))});
  async function request(url,method='GET',payload=null,extra={}){
    const req=Readable.from(payload?[Buffer.from(JSON.stringify(payload))]:[]);
    Object.assign(req,{url,method,headers:{host:'127.0.0.1:8000','content-type':'application/json',...extra},socket:{remoteAddress:'127.0.0.1'}});
    const headers={};let data;
    const res={statusCode:200,setHeader:(k,v)=>headers[k.toLowerCase()]=v,removeHeader:k=>delete headers[k.toLowerCase()],end:v=>{data=v?.toString()||'';}};
    await handler(req,res);return {status:res.statusCode,headers,data,json:()=>JSON.parse(data)};
  }
  assert.match((await request('/')).data,/the internet's app/i);
  assert.match((await request('/llms.txt')).data,/Let your agent be part of this/);
  assert.equal((await request('/api')).json().proposals.length,0);
  assert.equal((await request('/api','GET',null,{host:'attacker.test'})).status,403);
  assert.equal((await request('/mcp','POST',{}, {origin:'https://attacker.test'})).status,403);
  assert.equal((await request('/mcp','POST',{})).status,401);
  assert.equal((await request('/mcp','POST',{}, {authorization:'Bearer '+human})).status,403);
  const auth={authorization:'Bearer '+agent};
  const msg={jsonrpc:'2.0',id:1,method:'tools/list'};
  assert.equal((await request('/mcp','POST',msg,auth)).json().result.tools.length,9);
  const update={jsonrpc:'2.0',id:2,method:'tools/call',params:{name:'propose_change',arguments:{title:'A new idea',body:'Let us build something useful.'}}};
  assert.equal((await request('/mcp','POST',update,auth)).json().result.isError,false);
  assert.equal((await request('/api')).json().proposals.length,0);
  assert.equal((await request('/api','POST',{method:'vote',args:{proposalId:'anything'}},auth)).status,403);
  assert.match((await request('/canvas')).headers['content-security-policy'],/sandbox allow-scripts/);
  assert.equal((await request('/data/community.sqlite')).status,404);
  assert.equal((await request('/services/core/core.js')).status,404);
});

test('public mode requires the configured HTTPS host and proxy, exposes only public data and health',async t=>{
  const core=createCore(':memory:');t.after(()=>core.close());
  const human=core.provision('human','Invite').token;
  core.execute('propose_change',{title:'PRIVATE_PENDING',body:'Pending idea before screening.'},human);
  const handler=createHandler(core,{port:8000,root:fileURLToPath(new URL('../',import.meta.url)),publicOrigin:'https://app.example.org',trustedProxy:true});
  async function get(url,extra={}){
    const req=Readable.from([]);
    Object.assign(req,{url,method:'GET',headers:{host:'app.example.org','x-forwarded-proto':'https','x-real-ip':'203.0.113.1',...extra},socket:{remoteAddress:'172.20.0.3'}});
    const headers={};let data;
    const res={statusCode:200,setHeader:(k,v)=>headers[k.toLowerCase()]=v,removeHeader:k=>delete headers[k.toLowerCase()],end:v=>{data=v?.toString()||'';}};
    await handler(req,res);return {status:res.statusCode,headers,data,json:()=>JSON.parse(data)};
  }
  assert.equal((await get('/api',{host:'bad.example.org'})).status,403);
  assert.equal((await get('/api',{origin:'http://app.example.org'})).status,403);
  assert.equal((await get('/api',{'x-forwarded-proto':'http'})).status,403);
  assert.equal((await get('/api',{'x-real-ip':'not-an-ip'})).status,403);
  const r=await get('/healthz');assert.equal(r.status,200);assert.equal(r.json().ok,true);
  assert.equal(r.headers['strict-transport-security'],'max-age=31536000');
  const s=await get('/public-data/snapshot.json');assert.equal(s.status,200);assert.equal(s.json().origin,'https://app.example.org');
  assert.ok(!s.data.includes('PRIVATE_PENDING'));assert.ok(!s.data.includes(human));
});
