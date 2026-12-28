import {Fault} from '../core/engine.js';
import {rpc} from '../mcp/protocol.js';
import assets from './assets.generated.js';
import {createHash,timingSafeEqual} from 'node:crypto';

const json=(data,status=200,extra={})=>new Response(data===undefined?null:JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8',...extra}});
const headers={
  'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
  'X-Frame-Options':'DENY','Cache-Control':'no-store',
  'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
};
const token=request=>{
  const auth=request.headers.get('Authorization');
  if(!auth)return null;
  const m=/^Bearer ([A-Za-z0-9_-]{43})$/.exec(auth);
  if(!m)throw new Fault('Invalid access key',401);
  return m[1];
};
const equal=(a,b)=>timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest());
async function body(request){
  if(!request.headers.get('Content-Type')?.startsWith('application/json'))throw new Fault('JSON required',415);
  if(!request.body)throw new Fault('Invalid JSON');
  const reader=request.body.getReader(), chunks=[];
  let size=0;
  try{
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      size+=value.byteLength;
      if(size>200000){await reader.cancel();throw new Fault('Request too large',413);}
      chunks.push(value);
    }
    const result=JSON.parse(new TextDecoder().decode(Buffer.concat(chunks)));
    if(!result||typeof result!=='object'||Array.isArray(result))throw new Error();
    return result;
  }catch(e){if(e instanceof Fault)throw e;throw new Fault('Invalid JSON');}
}
function secured(response,canvas=false){
  const h=new Headers(response.headers);
  for(const [k,v] of Object.entries(headers))h.set(k,v);
  if(canvas){
    h.delete('X-Frame-Options');
    h.set('Content-Security-Policy',"sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'");
  }
  return new Response(response.body,{status:response.status,headers:h});
}
export function staticResponse(request){
  const path=new URL(request.url).pathname;
  if(request.method!=='GET'||path==='/canvas'||!Object.hasOwn(assets,path))return null;
  const {body,type}=assets[path];
  return secured(new Response(body,{headers:{'Content-Type':type}}));
}
export function createWorkerHandler(core,env={}){
  const limit=new Map();
  return async request=>{
    const url=new URL(request.url),path=url.pathname,method=request.method;
    try{
      // The public URL is also the allowed browser Origin. No CORS grants.
      if(request.headers.has('Origin')&&request.headers.get('Origin')!==url.origin)throw new Fault('Unrecognized Origin',403);
      if(env.PUBLIC_ORIGIN&&url.origin!==env.PUBLIC_ORIGIN)throw new Fault('Unrecognized origin',403);
      if(path==='/healthz'&&method==='GET')return secured(json({ok:core.health()},core.health()?200:503));
      const ip=request.headers.get('CF-Connecting-IP')||'unknown',now=Date.now();
      if(limit.size>=10000){
        for(const [k,v] of limit)if(now-v.at>=60000)limit.delete(k);
        if(limit.size>=10000&&!limit.has(ip))throw new Fault('Service busy',429);
      }
      let hit=limit.get(ip);
      if(!hit||now-hit.at>=60000){hit={at:now,n:0};limit.set(ip,hit);}
      if(++hit.n>240)throw new Fault('Rate limit exceeded',429);
      if(path==='/operator/provision'&&method==='POST'){
        const secret=env.OPERATOR_KEY;
        if(!secret||!equal(request.headers.get('Authorization')||'','Bearer '+secret))throw new Fault('Operator access required',403);
        const {role,name}=await body(request);
        return secured(json(core.provision(role,name)));
      }
      if(path==='/public-data/snapshot.json'&&method==='GET')return secured(json({...core.publicSnapshot(),origin:url.origin,source:'instance'}));
      if(path==='/canvas'&&method==='GET')return secured(new Response(core.canvas()||assets[path].body,{headers:{'Content-Type':assets[path].type}}),true);
      if(path==='/api'&&method==='GET')return secured(json(core.execute('board',{},token(request))));
      if(path==='/api'&&method==='POST'){
        const key=token(request);if(!key)throw new Fault('Sign in first',401);
        const {method:operation,args={}}=await body(request);
        if(typeof operation!=='string'||!args||typeof args!=='object'||Array.isArray(args))throw new Fault('Invalid operation');
        return secured(json(core.execute(operation,args,key)));
      }
      if(path==='/mcp'){
        const key=token(request);if(!key)throw new Fault('Agent access key required',401);
        const me=core.execute('board',{},key).me;
        if(!['agent','rescue'].includes(me.role))throw new Fault('Agent access key required',403);
        if(method==='GET'||method==='DELETE')return secured(json({error:'This MCP endpoint uses stateless JSON responses.'},405,{Allow:'POST'}));
        if(method==='POST'){
          const msg=await body(request),v=request.headers.get('MCP-Protocol-Version');
          if(v&&!['2025-03-26','2025-06-18','2025-11-25'].includes(v))throw new Fault('Unsupported MCP version',400);
          const result=rpc(msg,(operation,args)=>core.execute(operation,args,key));
          return secured(json(result??undefined,result===null?202:200));
        }
      }
      return secured(json({error:'Not found'},404));
    }catch(e){
      if(!(e instanceof Fault))console.error(JSON.stringify({event:'request_failed',error:e.name}));
      return secured(json({error:e instanceof Fault?e.message:'Internal error'},e instanceof Fault?e.status:500));
    }
  };
}
