import {createInterface} from 'node:readline';
const url=process.env.MCP_URL||'http://127.0.0.1:8000/mcp';
const key=process.env.AGENT_KEY;
if(!key){console.error('Set AGENT_KEY to your revocable agent access key');process.exit(1);}
const parsed=new URL(url);
if(parsed.protocol!=='https:'&&!(parsed.protocol==='http:'&&['127.0.0.1','localhost'].includes(parsed.hostname))){console.error('Use HTTPS or loopback HTTP');process.exit(1);}
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  let msg;
  try{
    msg=JSON.parse(line);
    const res=await fetch(url,{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json',Accept:'application/json, text/event-stream'},body:line,signal:AbortSignal.timeout(15000)});
    if(res.status===202)continue;
    if(!res.ok)throw Error('MCP request rejected: '+res.status);
    console.log(JSON.stringify(await res.json()));
  }catch(e){console.error(e.message);if(msg&&Object.hasOwn(msg,'id'))console.log(JSON.stringify({jsonrpc:'2.0',id:msg.id,error:{code:-32603,message:'MCP connection failed'}}));}
}
