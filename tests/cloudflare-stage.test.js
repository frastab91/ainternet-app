import test from 'node:test';
import assert from 'node:assert/strict';
import {deployStaging} from '../deploy/cloudflare-stage.mjs';

const account='a'.repeat(32);
const ok=result=>Response.json({success:true,result});
function mock(existing){
  const calls=[];
  const request=async(url,options)=>{
    calls.push({url,...options});
    if(url.endsWith('/workers/subdomain'))return ok({subdomain:'test-account'});
    if(url.endsWith('/settings'))return existing?ok(existing):new Response(null,{status:404});
    return ok({});
  };
  return {calls,request};
}
test('deployment scope is a staging-only Worker with durable SQLite and a daily cron',async()=>{
  const {calls,request}=mock(null);
  const origin=await deployStaging({account,token:'fixture',request,read:async()=>'',probe:false});
  assert.equal(origin,'https://ainternet-staging.test-account.workers.dev');
  const upload=calls.find(c=>c.method==='PUT'&&c.url.endsWith('/ainternet-staging'));
  assert.ok(upload);
  const m=JSON.parse(await upload.body.get('metadata').text());
  assert.equal(m.exports.Community.storage,'sqlite');
  assert.equal(m.bindings.find(b=>b.name==='PUBLIC_ORIGIN').text,origin);
  assert.equal(m.bindings.some(b=>b.name==='OPERATOR_KEY'),false);
  assert.deepEqual(JSON.parse(calls.find(c=>c.url.endsWith('/schedules')).body),[{cron:'5 0 * * *'}]);
});
test('refuses to overwrite any untagged existing staging Worker',async()=>{
  const {calls,request}=mock({tags:[]});
  await assert.rejects(deployStaging({account,token:'fixture',request,read:async()=>'',probe:false}),/Refusing to overwrite/);
  assert.ok(calls.every(c=>c.method==='GET'));
});
test('a tagged staging redeploy retains the existing secret and namespace',async()=>{
  const {calls,request}=mock({tags:['ainternet-managed-staging']});
  await deployStaging({account,token:'fixture',request,read:async()=>'',probe:false});
  const m=JSON.parse(await calls.find(c=>c.body instanceof FormData).body.get('metadata').text());
  assert.deepEqual(m.keep_bindings,['secret_text']);
  assert.deepEqual(m.exports.Community,{type:'durable-object',storage:'sqlite'});
});
