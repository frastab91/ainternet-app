import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {Fault} from './core.js';
import {publicBoard} from './public-data.js';

export function openSnapshot(path){
  const snapshot=JSON.parse(readFileSync(path,'utf8'));
  if(snapshot.schema!==1||!Number.isFinite(snapshot.exportedAt)||!snapshot.board||!Number.isFinite(snapshot.board.now)||!Number.isFinite(snapshot.board.started)||!Array.isArray(snapshot.board.proposals)||!Array.isArray(snapshot.board.tasks))throw Error('Unsupported public snapshot');
  const board=publicBoard(snapshot.board);
  const canvas=snapshot.canvas;
  if(!board.version&&canvas!==null)throw Error('Snapshot includes an unpublished canvas');
  if(board.version&&(typeof canvas!=='string'||createHash('sha256').update(canvas).digest('hex')!==board.version.digest))throw Error('Public snapshot artifact digest mismatch');
  let origin=null;if(snapshot.origin){const u=new URL(snapshot.origin);if(u.protocol!=='https:'||u.origin!==snapshot.origin)throw Error('Invalid live snapshot origin');origin=u.origin;}
  const safeSnapshot={schema:1,exportedAt:snapshot.exportedAt,origin,source:snapshot.source==='instance'?'instance':'day-zero-template',board,canvas};
  const state={...board,readOnly:true,sourceOrigin:origin,snapshotAt:snapshot.exportedAt,
    me:null,myVote:null,ownAgents:[],privateProposals:[],candidates:[],reviewQueue:[],appeals:[]};
  const onlyRead=(method,args,token)=>{
    if(token)throw new Fault('Public snapshot is read-only.',403);
    if(method==='board')return state;
    if(method==='list_tasks')return state.tasks.filter(t=>t.status==='open');
    if(method==='get_updates')return state.events;
    throw new Fault('Public snapshot is read-only. Connect to the live app to participate.',403);
  };
  return {execute:onlyRead,canvas:()=>canvas||null,publicSnapshot:()=>safeSnapshot,health:()=>true,tick:()=>null,close:()=>{}};
}
