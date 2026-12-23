import {test} from 'node:test';
import assert from 'node:assert/strict';
import {serverConfig} from '../services/config.js';
test('explicit public configuration fails closed without a durable database and trusted TLS proxy',()=>{
  assert.equal(serverConfig({}).host,'127.0.0.1');
  assert.throws(()=>serverConfig({NODE_ENV:'production'}),/Production requires/);
  assert.throws(()=>serverConfig({PUBLIC_ORIGIN:'http://example.org'}),/HTTPS/);
  assert.throws(()=>serverConfig({PUBLIC_ORIGIN:'https://example.org'}),/TRUST_PROXY/);
  assert.throws(()=>serverConfig({PUBLIC_ORIGIN:'https://example.org',TRUST_PROXY:'1'}),/durable/);
  assert.deepEqual(serverConfig({PUBLIC_ORIGIN:'https://example.org',TRUST_PROXY:'1',COMMUNITY_DB:'/data/community.sqlite'}),{host:'0.0.0.0',port:8000,publicOrigin:'https://example.org',trustedProxy:true});
});
