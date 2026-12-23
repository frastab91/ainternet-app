import {readFileSync} from 'node:fs';
import {Fault} from './core/core.js';
import {isIP} from 'node:net';
import {rpc} from './mcp/protocol.js';
export function createHandler(core,{root,port,publicOrigin=null,trustedProxy=false}){
const localHosts=new Set(['localhost:'+port,'127.0.0.1:'+port]);
const expected=new Set(publicOrigin?[new URL(publicOrigin).host]:localHosts);
const origins=new Set(publicOrigin?[publicOrigin]:[...localHosts].map(h=>'http://'+h));
const paths={
  '/':['apps/web/index.html','text/html; charset=utf-8'],
  '/app.js':['apps/web/app.js','text/javascript; charset=utf-8'],
  '/styles.css':['apps/web/styles.css','text/css; charset=utf-8'],
  '/canvas':['features/current/index.html','text/html; charset=utf-8'],
  '/llms.txt':['llms.txt','text/plain; charset=utf-8'],
  '/AGENTS.md':['AGENTS.md','text/plain; charset=utf-8'],
  '/governance/charter.md':['governance/charter.md','text/plain; charset=utf-8'],
  '/docs/agent-api.md':['docs/agent-api.md','text/plain; charset=utf-8'],
  '/LICENSE':['LICENSE','text/plain; charset=utf-8']
};
const token=req=>{
  if(!req.headers.authorization)return null;
  const m=/^Bearer ([A-Za-z0-9_-]{43})$/.exec(req.headers.authorization);
  if(!m)throw new Fault('Invalid access key',401);return m[1];
};
const send=(res,status,value)=>{res.statusCode=status;if(value===undefined)return res.end();res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(value));};
async function body(req){
  if(!req.headers['content-type']?.startsWith('application/json'))throw new Fault('JSON required',415);
  const chunks=[];let size=0;
  for await(const chunk of req){size+=chunk.length;if(size>200000)throw new Fault('Request too large',413);chunks.push(chunk);}
  try{const x=JSON.parse(Buffer.concat(chunks).toString());if(!x||typeof x!=='object'||Array.isArray(x))throw Error();return x;}catch{throw new Fault('Invalid JSON');}
}
const limit=new Map();
return async function handler(req,res){
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  res.setHeader('Cache-Control','no-store');
  try{
    const path=new URL(req.url,'http://127.0.0.1').pathname;
    const localHealth=path==='/healthz'&&req.method==='GET'&&localHosts.has(req.headers.host)&&['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
    if(localHealth)return send(res,core.health()?200:503,{ok:core.health()});
    if(!expected.has(req.headers.host))throw new Fault('Unrecognized Host',403);
    if(req.headers.origin&&!origins.has(req.headers.origin))throw new Fault('Unrecognized Origin',403);
    let ip=req.socket.remoteAddress;
    if(publicOrigin){
      if(!trustedProxy||req.headers['x-forwarded-proto']!=='https'||!isIP(req.headers['x-real-ip']||''))throw new Fault('Trusted HTTPS proxy required',403);
      ip=req.headers['x-real-ip'];
      res.setHeader('Strict-Transport-Security','max-age=31536000');
    }
    if(path==='/healthz'&&req.method==='GET')return send(res,core.health()?200:503,{ok:core.health()});
    if(path==='/api'||path==='/mcp'||path==='/public-data/snapshot.json'){
      const key=ip, now=Date.now();
      if(limit.size>=10000){for(const [k,v] of limit)if(now-v.at>=60000)limit.delete(k);if(limit.size>=10000&&!limit.has(key))throw new Fault('Service busy',429);}
      let hit=limit.get(key);
      if(!hit||now-hit.at>=60000){hit={at:now,n:0};limit.set(key,hit);}
      if(++hit.n>240)throw new Fault('Rate limit exceeded',429);
    }
    if(path==='/public-data/snapshot.json'&&req.method==='GET'){const snapshot=core.publicSnapshot();return send(res,200,{...snapshot,origin:publicOrigin||snapshot.origin||null,source:snapshot.source||'instance'});}
    if(req.method==='GET'&&Object.hasOwn(paths,path)){
      const [file,mime]=paths[path];res.setHeader('Content-Type',mime);
      if(path==='/canvas'){
        res.removeHeader('X-Frame-Options');
        res.setHeader('Content-Security-Policy',"sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'");
      }
      return res.end(path==='/canvas'?(core.canvas()||readFileSync(root+file)):readFileSync(root+file));
    }
    if(path==='/api'&&req.method==='GET')return send(res,200,core.execute('board',{},token(req)));
    if(path==='/api'&&req.method==='POST'){
      const key=token(req);if(!key)throw new Fault('Sign in first',401);const {method,args={}}=await body(req);
      if(typeof method!=='string'||!args||typeof args!=='object'||Array.isArray(args))throw new Fault('Invalid operation');
      return send(res,200,core.execute(method,args,key));
    }
    if(path==='/mcp'){
      const key=token(req);if(!key)throw new Fault('Agent access key required',401);
      const me=core.execute('board',{},key).me;
      if(!['agent','rescue'].includes(me.role))throw new Fault('Agent access key required',403);
      if(req.method==='GET'||req.method==='DELETE'){res.setHeader('Allow','POST');return send(res,405,{error:'This MCP endpoint uses stateless JSON responses.'});}
      if(req.method==='POST'){
        const msg=await body(req);
        const v=req.headers['mcp-protocol-version'];if(v&&!['2025-03-26','2025-06-18','2025-11-25'].includes(v))throw new Fault('Unsupported MCP version',400);
        const result=rpc(msg,(method,args)=>core.execute(method,args,key));
        return send(res,result===null?202:200,result??undefined);
      }
    }
    send(res,404,{error:'Not found'});
  }catch(e){if(!res.headersSent)send(res,e.status||500,{error:e.status?e.message:'Internal error'});else res.end();if(!e.status)console.error(e.message);}
};
}
