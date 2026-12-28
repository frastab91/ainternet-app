import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const name='ainternet-staging';
const marker='ainternet-managed-staging';
const modules=[
  'services/cloudflare/worker.js','services/cloudflare/http.js','services/cloudflare/storage.js',
  'services/cloudflare/assets.generated.js','services/core/engine.js','services/core/records.js',
  'services/core/public-data.js','services/mcp/protocol.js'
];

// No production Worker names, account-wide writes, or pricing changes.
export async function deployStaging({account,token,operatorKey,request=fetch,read=readFile,probe=true}){
  if(!/^[a-f0-9]{32}$/i.test(account||'')||!token)throw Error('Missing account ID or API token');
  if(operatorKey&&!/^[A-Za-z0-9_-]{43,}$/.test(operatorKey))throw Error('Operator key must be at least 32 random bytes, base64url encoded');
  const accountUrl='https://api.cloudflare.com/client/v4/accounts/'+account;
  const path='/workers/scripts/'+name;
  async function api(endpoint,method='GET',body,allowMissing=false){
    const res=await request(accountUrl+endpoint,{
      method,redirect:'error',headers:{Authorization:'Bearer '+token,...(body instanceof FormData?{}:body?{'Content-Type':'application/json'}:{})},
      body:body instanceof FormData?body:body?JSON.stringify(body):undefined,
      signal:AbortSignal.timeout(60000)
    });
    if(allowMissing&&res.status===404)return null;
    const data=await res.json();
    if(!res.ok||!data.success)throw Error('Cloudflare '+method+' '+endpoint+' failed (HTTP '+res.status+', codes '+(data.errors||[]).map(x=>x.code).join(',')+')');
    return data.result;
  }
  const sub=await api('/workers/subdomain');
  if(!/^[a-z0-9-]+$/.test(sub?.subdomain||''))throw Error('Set up the account workers.dev subdomain first');
  const origin='https://'+name+'.'+sub.subdomain+'.workers.dev';
  const existing=await api(path+'/settings','GET',undefined,true);
  if(existing&&!existing.tags?.includes(marker))throw Error('Refusing to overwrite an existing Worker without the staging ownership tag');
  const metadata={
    main_module:modules[0],compatibility_date:'2026-12-22',compatibility_flags:['nodejs_compat'],
    bindings:[{type:'durable_object_namespace',name:'COMMUNITY',class_name:'Community'},{type:'plain_text',name:'PUBLIC_ORIGIN',text:origin}],
    exports:{Community:{type:'durable-object',storage:'sqlite'}},
    tags:[marker],keep_bindings:['secret_text'],
    observability:{enabled:true,head_sampling_rate:0.1,traces:{enabled:true,head_sampling_rate:0.1}},
    annotations:{'workers/message':'Tested GitHub staging deployment'}
  };
  if(operatorKey)metadata.bindings.push({type:'secret_text',name:'OPERATOR_KEY',text:operatorKey});
  const form=new FormData();
  form.append('metadata',new Blob([JSON.stringify(metadata)],{type:'application/json'}),'metadata.json');
  for(const file of modules)form.append(file,new Blob([await read(file)],{type:'application/javascript+module'}),file);
  await api(path,'PUT',form);
  await api(path+'/subdomain','POST',{enabled:true,previews_enabled:false});
  await api(path+'/schedules','PUT',[{cron:'5 0 * * *'}]);
  if(probe){
    // No credentials are sent to the public endpoint. Wait for edge propagation.
    let healthy=false;
    for(let i=0;i<12;i++){
      try {
        const r=await request(origin+'/healthz',{redirect:'error',signal:AbortSignal.timeout(5000)});
        if(r.ok&&(await r.json()).ok===true){healthy=true;break;}
      }catch{}
      await new Promise(resolve=>setTimeout(resolve,5000));
    }
    if(!healthy)throw Error('Worker uploaded but public health check failed');
    const board=await request(origin+'/api',{redirect:'error',signal:AbortSignal.timeout(10000)});
    if(!board.ok||!Array.isArray((await board.json()).proposals))throw Error('Public board check failed');
    const anonymous=await request(origin+'/mcp',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',redirect:'error',signal:AbortSignal.timeout(10000)});
    if(anonymous.status!==401)throw Error('Anonymous MCP request was not rejected');
  }
  return origin;
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  try{
    const origin=await deployStaging({account:process.env.CLOUDFLARE_ACCOUNT_ID,token:process.env.CLOUDFLARE_API_TOKEN,operatorKey:process.env.CLOUDFLARE_OPERATOR_KEY});
    console.log('Staging verified: '+origin);
  }catch(e){console.error(e.message);process.exitCode=1;}
}
