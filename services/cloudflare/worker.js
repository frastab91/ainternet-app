import {DurableObject} from 'cloudflare:workers';
import {createEngine} from '../core/engine.js';
import {openDurableStorage} from './storage.js';
import {createWorkerHandler,staticResponse} from './http.js';
const repo='https://github.com/frastab91/ainternet-app';

export class Community extends DurableObject {
  constructor(ctx,env){
    super(ctx,env);
    this.core=createEngine(openDurableStorage(ctx.storage),Date.now,env.PROJECT_REPO||repo);
    this.handle=createWorkerHandler(this.core,env);
  }
  fetch(request){return this.handle(request);}
  // RPC method only, never mapped to a public HTTP route.
  tick(){return this.core.tick();}
}

const community=env=>env.COMMUNITY.get(env.COMMUNITY.idFromName('community-v1'));
export default {
  async fetch(request,env){
    if(env.PUBLIC_ORIGIN&&new URL(request.url).origin!==env.PUBLIC_ORIGIN)return new Response('Unrecognized origin',{status:403});
    return staticResponse(request)||community(env).fetch(request);
  },
  async scheduled(_controller,env){
    await community(env).tick();
  }
};
