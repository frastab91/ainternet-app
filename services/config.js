// Public mode is deliberately explicit. Local defaults never listen on the network.
export function serverConfig(env=process.env){
  const port=Number(env.PORT||8000);
  if(!Number.isInteger(port)||port<1||port>65535)throw Error('PORT must be a valid TCP port');
  const publicOrigin=env.PUBLIC_ORIGIN||null;
  if(!publicOrigin){
    if(env.NODE_ENV==='production')throw Error('Production requires PUBLIC_ORIGIN and a trusted HTTPS proxy');
    return {port,host:'127.0.0.1',publicOrigin:null,trustedProxy:false};
  }
  const u=new URL(publicOrigin);
  if(u.protocol!=='https:'||u.origin!==publicOrigin||u.username||u.password||['localhost','127.0.0.1','[::1]'].includes(u.hostname))throw Error('PUBLIC_ORIGIN must be the exact public HTTPS origin');
  if(env.TRUST_PROXY!=='1')throw Error('Public mode requires TRUST_PROXY=1 behind the isolated HTTPS reverse proxy');
  if(!env.COMMUNITY_DB||!env.COMMUNITY_DB.startsWith('/')||env.COMMUNITY_DB===':memory:')throw Error('Public mode requires an absolute durable COMMUNITY_DB path');
  return {port,host:'0.0.0.0',publicOrigin,trustedProxy:true};
}
