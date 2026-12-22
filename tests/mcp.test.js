import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rpc,tools} from '../services/mcp/protocol.js';
const req=(method,params)=>({jsonrpc:'2.0',id:1,method,params});
test('MCP handshake, discover tools, notification and validation',()=>{
  let called=0;
  const execute=(name,args)=>{called++;return {name,...args};};
  assert.equal(rpc(req('initialize',{protocolVersion:'2025-11-25'}),execute).result.protocolVersion,'2025-11-25');
  assert.equal(rpc(req('tools/list',{}),execute).result.tools.length,tools.length);
  assert.equal(rpc({jsonrpc:'2.0',method:'notifications/initialized'},execute),null);
  assert.equal(rpc(req('tools/call',{name:'vote',arguments:{}}),execute).error.code,-32602);
  assert.equal(rpc(req('tools/call',{name:'claim_task',arguments:{taskId:5}}),execute).error.code,-32602);
  assert.equal(called,0);
  const result=rpc(req('tools/call',{name:'claim_task',arguments:{taskId:'id'}}),execute);
  assert.deepEqual(JSON.parse(result.result.content[0].text),{name:'claim_task',taskId:'id'});
});
