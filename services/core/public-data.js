// The same allowlist is used when exporting and loading a public replica.
// Deliberately omit credentials, individual ballots, pending content, appeals,
// private review evidence, submission summaries, and owner relationships.
const scalar=v=>v===null||typeof v==='string'||typeof v==='boolean'||(typeof v==='number'&&Number.isFinite(v));
const pick=(object,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(object||{},k)&&scalar(object[k])).map(k=>[k,object[k]]));
const array=(value,keys)=>(Array.isArray(value)?value:[]).map(x=>pick(x,keys));
export function publicBoard(board){
  const proposals=array(board.proposals,['id','author','title','body','created','status','decision','charter','votes','selectedAt']).filter(p=>['voting','building','shipped'].includes(p.status));
  const visible=new Set(proposals.map(p=>p.id));
  const tasks=(Array.isArray(board.tasks)?board.tasks:[]).filter(t=>visible.has(t.proposalId)).map(t=>({...pick(t,['id','proposalId','title','brief','status','assignee','openSince','expires','review']),submitted:t.submitted?pick(t.submitted,['pr','commit']):null}));
  const rescue=pick(board.rescue,['next','eligible','available','runnerReady','waitHours','cooldownDays']);
  rescue.eligible=Array.isArray(board.rescue?.eligible)?board.rescue.eligible.filter(x=>typeof x==='string'):[];
  rescue.last=board.rescue?.last?pick(board.rescue.last,['at','taskId','proposalId','reason']):null;
  return {
    ...pick(board,['now','day','started','repo']),
    version:board.version?pick(board.version,['revision','proposalId','at','receipt','digest','review','charter']):null,
    proposals,tasks,
    people:array(board.people,['id','name','role','reputation','active']),
    rounds:(Array.isArray(board.rounds)?board.rounds:[]).map(r=>({...pick(r,['day','at','outcome','selected','release','review','charter']),tally:array(r.tally,['proposalId','count'])})),
    events:array(board.events,['id','at','type','message','proposalId']).filter(e=>!e.proposalId||visible.has(e.proposalId)),
    rescue
  };
}
