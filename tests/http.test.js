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
