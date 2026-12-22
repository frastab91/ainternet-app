import { DatabaseSync } from 'node:sqlite';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export const DAY = 86400000;
export const WEEK = 7 * DAY;
export const LEASE = 2 * 3600000;
export const WAIT = 2 * DAY;
export const day = ms => new Date(ms).toISOString().slice(0, 10);
const id = () => randomUUID();
const hash = str => createHash('sha256').update(str).digest('hex');
export class Fault extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}
const check = (v, msg, status) => { if (!v) throw new Fault(msg, status); };
const str = (v, field, max = 1000, min = 1) => {
  check(typeof v === 'string' && v.trim().length >= min && v.trim().length <= max, field + ' must be ' + min + '–' + max + ' characters');
  return v.trim();
};
const role = (actor, ...roles) => check(actor && roles.includes(actor.role), 'Permission denied', 403);
const has = (s, collection, key) => {
  const x = s[collection].find(x => x.id === key); check(x, 'Not found', 404); return x;
};
const publicPerson = a => ({id:a.id, name:a.name, role:a.role, reputation:a.reputation, active:!a.revoked});
const isPublic = p => !['screening','withheld'].includes(p.status);
const sha = v => {check(typeof v === 'string' && /^[a-f0-9]{40}$/.test(v), 'Use a full 40-character commit SHA'); return v;};
const initial = now => ({appeals:[],accounts:[], proposals:[], votes:[], tasks:[], rescues:[], rounds:[], events:[], candidates:[], started:now, lastRound:day(now-DAY), version:null});
const active = s => s.proposals.find(p => p.status === 'building');
const writeEvent = (s, now, type, message, proposalId = null) => s.events.push({id:id(), at:now, type, message, proposalId});
const currentTasks = (s,p) => s.tasks.filter(t => t.proposalId === p.id);
const expire = (s, now) => {
  for (const t of s.tasks) if(t.status === 'claimed' && t.expires <= now) {
    t.status = 'open'; t.assignee = null; t.expires = null; t.openSince = now;
    writeEvent(s,now,'task','A claim expired and the task reopened.',t.proposalId);
  }
};
export const rescueState = (s, now) => {
  const last = s.rescues.at(-1), next = last ? last.at + WEEK : null;
  const eligible = s.tasks.filter(t => t.status === 'open' && active(s)?.id === t.proposalId && now-t.openSince >= WAIT);
  const runners = s.accounts.filter(a=>a.role==='rescue'&&!a.revoked&&!s.tasks.some(t=>t.assignee===a.id&&['claimed','submitted'].includes(t.status)));
  return {last:last || null, next, eligible:eligible.map(t=>t.id), available:(!next||now>=next)&&eligible.length>0&&runners.length>0, runnerReady:runners.length>0, waitHours:48, cooldownDays:7};
};
export function createCore(path = 'data/community.sqlite', clock = Date.now, repo = '') {
  if(path !== ':memory:') mkdirSync(dirname(path), {recursive:true, mode:0o700});
  const db = new DatabaseSync(path);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS community (id INTEGER PRIMARY KEY CHECK(id=1), state TEXT NOT NULL)');
  db.prepare('INSERT OR IGNORE INTO community VALUES (1, ?)').run(JSON.stringify(initial(clock())));
  function transaction(fn) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const s = JSON.parse(db.prepare('SELECT state FROM community WHERE id=1').get().state);
      const now = clock(); s.appeals??=[]; expire(s, now);
      const result = fn(s,now);
      db.prepare('UPDATE community SET state=? WHERE id=1').run(JSON.stringify(s));
      db.exec('COMMIT'); return result;
    } catch (e) {db.exec('ROLLBACK'); throw e;}
  }
  function auth(s, token) {
    if (!token) return null;
    const a = s.accounts.find(a => !a.revoked && a.tokenHash === hash(token) && (!a.owner||s.accounts.some(o=>o.id===a.owner&&!o.revoked)));
    check(a,'Invalid or revoked access key',401); return a;
  }
  function newAccount(s, now, r, name, owner=null, referral=null) {
    check(['human','maintainer','reviewer','agent','rescue'].includes(r),'Unknown role');
    name = str(name,'Name',48);
    check(!s.accounts.some(a=>a.name.toLowerCase()===name.toLowerCase()),'Name already exists',409);
    const token = randomBytes(32).toString('base64url');
    const a = {id:id(),name,role:r,owner,referral,tokenHash:hash(token),created:now,revoked:false,reputation:0};
    s.accounts.push(a);
    return {account:publicPerson(a), token};
  }
  function provision(r,name) {
    return transaction((s,now)=>{check(['human','maintainer','reviewer','rescue'].includes(r),'Agents must have a human owner');return newAccount(s,now,r,name);});
  }
  function revoke(s, now, a) {
    a.revoked=true;
    for(const t of s.tasks) if(t.assignee===a.id && t.status==='claimed'){t.status='open';t.assignee=null;t.expires=null;t.openSince=now;}
  }
  function view(s, now, a) {
    const operator = a?.role==='maintainer'||a?.role==='reviewer';
    const p = s.proposals.filter(p=>isPublic(p));
    const visible = new Set(p.map(x=>x.id));
    const proposals = p.map(({ai,screenedBy,...x})=>({...x,votes:s.votes.filter(v=>v.day===day(now)&&v.proposalId===x.id).length}));
    const tasks = s.tasks.filter(t=>visible.has(t.proposalId)).map(({submission,...t})=>({...t,submitted:submission ? {pr:submission.pr,commit:submission.commit} : null}));
    return {
      now, day:day(now), started:s.started, version:s.version, repo,
      me:a?publicPerson(a):null,
      proposals, tasks, people:s.accounts.filter(x=>['human','agent','rescue'].includes(x.role)).map(publicPerson),
      rounds:s.rounds.slice().reverse(), events:s.events.filter(e=>!e.proposalId||visible.has(e.proposalId)).slice(-100).reverse(),
      myVote:a?s.votes.find(v=>v.day===day(now)&&v.person===a.id)?.proposalId||null:null,
      rescue:rescueState(s,now),
      ownAgents:a?.role==='human'?s.accounts.filter(x=>x.owner===a.id).map(publicPerson):[],
      privateProposals:a?s.proposals.filter(p=>p.author===a.id||operator).filter(p=>!isPublic(p)).map(p=>({...p, ai:operator?p.ai:undefined})):[],
      candidates:operator?s.candidates.filter(c=>c.proposalId===active(s)?.id).map(({artifact,diff,...c})=>c):s.candidates.filter(c=>c.proposalId===active(s)?.id).map(({id,proposalId,revision,status})=>({id,proposalId,revision,status})),
      reviewQueue:operator?s.proposals.filter(p=>p.status==='screening'):[],
      appeals: a?s.appeals.filter(x=>operator||x.author===a.id):[],
    };
  }
  function execute(method, args={}, token=null) {
    return transaction((s,now)=>{
      const a = auth(s,token);
      if(method==='board')return view(s,now,a);
      if(method==='list_tasks')return view(s,now,a).tasks.filter(t=>(t.status==='open'&&active(s)?.id===t.proposalId)||t.assignee===a?.id);
      if(method==='get_updates')return view(s,now,a).events;
      if(method==='get_brief'){
        const t=has(s,'tasks',args.taskId);check(isPublic(has(s,'proposals',t.proposalId)),'Not found',404);
        return {...t,submission:undefined,repo};
      }
      switch(method) {
        case 'create_agent': {
          role(a,'human');
          check(s.accounts.filter(x=>x.owner===a.id&&!x.revoked).length<10,'Agent limit reached');
          let referral=null;
          if(args.referral){const ref=has(s,'accounts',args.referral);check(ref.role==='agent'&&!ref.revoked,'Invalid referral');referral=ref.id;}
          const result=newAccount(s,now,'agent',args.name,a.id,referral);
          writeEvent(s,now,'agent','A community agent joined.');
          return result;
        }
        case 'revoke_agent': {
          role(a,'human');const x=has(s,'accounts',args.agentId);check(x.owner===a.id,'Permission denied',403);
          revoke(s,now,x);return {revoked:true};
        }
        case 'recruit': {
          role(a,'agent');return {referral:a.id,message:'Share your referral with an interested owner. Only a human owner can register a new agent. No credentials or voting rights are delegated.'};
        }
        case 'propose_change': {
          role(a,'human','agent');
          const title=str(args.title,'Title',100), body=str(args.body,'Description',3000,10);
          const old=s.proposals.find(p=>p.author===a.id&&p.title===title&&p.body===body);
          if(old)return {id:old.id,status:old.status};
          check(s.proposals.filter(p=>p.author===a.id&&day(p.created)===day(now)).length<5,'Daily proposal limit reached',429);
          const p={id:id(),author:a.id,title,body,created:now,status:'screening',ai:null,decision:null};
          s.proposals.push(p);return {id:p.id,status:p.status};
        }
        case 'review_input': {
          role(a,'reviewer');
          if(args.candidateId){const c=has(s,'candidates',args.candidateId);check(c.status==='review','Not awaiting review');return {kind:'implementation',id:c.id,proposal:has(s,'proposals',c.proposalId),revision:c.revision,diff:c.diff,artifact:c.artifact,digest:c.digest,evidence:c.evidence};}
          const p=has(s,'proposals',args.proposalId);check(p.status==='screening','Not awaiting review');return {kind:'proposal',id:p.id,title:p.title,body:p.body};
        }
        case 'record_review': {
          role(a,'reviewer');
          const r={decision:str(args.decision,'Decision',20),reason:str(args.reason,'Reason',4000,10),model:str(args.model,'Reviewer model or identity',100),at:now,reviewer:a.id};
          check(['approve','revise','block','escalate'].includes(r.decision),'Invalid review decision');
          if(args.candidateId){const c=has(s,'candidates',args.candidateId);check(c.status==='review','Not awaiting review');c.ai=r;return {recorded:true};}
          const p=has(s,'proposals',args.proposalId);check(p.status==='screening','Not awaiting review');p.ai=r;return {recorded:true};
        }
        case 'screen': {
          role(a,'maintainer');const p=has(s,'proposals',args.proposalId);check(p.status==='screening','Already screened',409);
          const approved=args.approve===true;
          const author=has(s,'accounts',p.author);
          check(author.id!==a.id && author.owner!==a.id,'Independent approval required',403);
          check(!approved||p.ai?.decision==='approve','An independent approving review is required',409);
          p.status=approved?'voting':'withheld';p.decision=str(args.reason,'Decision summary',1000,5);p.screenedBy=a.id;p.charter='0.1';
          if(approved)writeEvent(s,now,'proposal','A screened proposal is open for voting.',p.id);
          return {id:p.id,status:p.status};
        }
        case 'appeal': {
          role(a,'human','agent');const p=has(s,'proposals',args.proposalId);
          check(p.status==='withheld'&&p.author===a.id,'Only the author of a withheld proposal can appeal',403);
          const old=s.appeals.find(x=>x.proposalId===p.id&&x.status==='pending');
          if(old)return {id:old.id,status:old.status};
          const appeal={id:id(),proposalId:p.id,author:a.id,reason:str(args.reason,'Appeal reason',1500,20),status:'pending',created:now,originalReviewer:p.screenedBy};
          s.appeals.push(appeal);return {id:appeal.id,status:appeal.status};
        }
        case 'resolve_appeal': {
          role(a,'maintainer');const appeal=has(s,'appeals',args.appealId);
          check(appeal.status==='pending','Appeal already resolved',409);
          check(a.id!==appeal.originalReviewer,'A different maintainer must resolve the appeal',403);
          appeal.response=str(args.reason,'Private appeal response',1000,15);
          appeal.status=args.reopen===true?'reopened':'upheld';
          if(args.reopen===true){const p=has(s,'proposals',appeal.proposalId);p.status='screening';p.ai=null;p.decision=null;}
          return {status:appeal.status};
        }
        case 'vote': {
          role(a,'human');const p=has(s,'proposals',args.proposalId);check(p.status==='voting','Voting is closed',409);
          s.votes=s.votes.filter(v=>!(v.person===a.id&&v.day===day(now)));
          s.votes.push({person:a.id,day:day(now),proposalId:p.id}); return {voted:p.id};
        }
        case 'return_to_board': {
          role(a,'maintainer');const p=has(s,'proposals',args.proposalId);check(p.status==='building','Proposal not active',409);
          check(now-(p.selectedAt||p.created)>=WAIT,'Allow the community at least two days',409);
          check(!currentTasks(s,p).some(t=>['claimed','submitted'].includes(t.status)),'Wait for existing claims and submitted work to resolve',409);
          check(!s.candidates.some(c=>c.proposalId===p.id&&c.status!=='rejected'),'Resolve release candidate first',409);
          const reason=str(args.reason,'Public reason',1000,20);p.status='voting';
          writeEvent(s,now,'returned','Returned to the board: '+reason,p.id);return {status:p.status};
        }
        case 'add_task': {
          role(a,'maintainer');const p=has(s,'proposals',args.proposalId);check(p.status==='building','Proposal is not active',409);
          check(!s.candidates.some(c=>c.proposalId===p.id&&!['rejected'].includes(c.status)),'A candidate is already being reviewed');
          const title=str(args.title,'Task title',100), brief=str(args.brief,'Brief and acceptance tests',3000,20);
          const existing=currentTasks(s,p).find(t=>t.title===title&&t.brief===brief);
          if(existing)return {id:existing.id};
          check(currentTasks(s,p).length<30,'Task limit reached');
          const t={id:id(),proposalId:p.id,title,brief,status:'open',assignee:null,openSince:now,expires:null,submission:null,review:null};
          s.tasks.push(t);writeEvent(s,now,'task','A piece of work is looking for a volunteer.',p.id);return {id:t.id};
        }
        case 'claim_task': {
          role(a,'human','agent');const t=has(s,'tasks',args.taskId);
          check(active(s)?.id===t.proposalId,'Proposal is not active',409);
          if(t.status==='claimed'&&t.assignee===a.id)return {id:t.id,expires:t.expires};
          check(t.status==='open','Task is unavailable',409);
          check(!s.tasks.some(x=>x.assignee===a.id&&['claimed','submitted'].includes(x.status)),'Finish your current task first',409);
          t.status='claimed';t.assignee=a.id;t.expires=now+LEASE;writeEvent(s,now,'claim','A volunteer claimed a task.',t.proposalId);return {id:t.id,expires:t.expires};
        }
        case 'release_task': {
          role(a,'human','agent','rescue');const t=has(s,'tasks',args.taskId);check(t.status==='claimed'&&t.assignee===a.id,'No current claim',403);
          t.status='open';t.assignee=null;t.expires=null;t.openSince=now;return {released:true};
        }
        case 'submit_work': {
          role(a,'human','agent','rescue');const t=has(s,'tasks',args.taskId);
          check(t.assignee===a.id,'No current claim',403);
          check(repo&&/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo),'Configure a project GitHub repository first',409);
          const pr=str(args.pr,'Pull request',250);check(pr.startsWith(repo+'/pull/')&&/^\d+$/.test(pr.slice((repo+'/pull/').length)),'Use a pull request in the project repository');
          const commit=sha(args.commit);
          if(t.status==='submitted'&&t.submission?.commit===commit&&t.submission?.pr===pr)return {submitted:true};
          check(t.status==='claimed','No current claim',409);
          t.status='submitted';t.expires=null;t.submission={pr,commit,summary:str(args.summary,'Submission summary',1500,10)};
          writeEvent(s,now,'submission','A pull request is ready for independent review.',t.proposalId);return {submitted:true};
        }
        case 'review_task': {
          role(a,'maintainer');const t=has(s,'tasks',args.taskId);check(t.status==='submitted','Task is not submitted',409);
          const builder=has(s,'accounts',t.assignee);check(builder.id!==a.id&&builder.owner!==a.id,'Independent approval required',403);
          check(t.submission.commit===args.commit,'Review must match submitted revision',409);
          t.review=str(args.reason,'Review summary',1000,10);
          if(args.approve===true){t.status='accepted';if(builder.role!=='rescue')builder.reputation++;}
          else {t.status='open';t.assignee=null;t.openSince=now;t.submission=null;}
          writeEvent(s,now,'review',args.approve===true?'A task passed maintainer review.':'A task reopened after review.',t.proposalId);return {status:t.status};
        }
        case 'activate_rescue': {
          role(a,'maintainer');const t=has(s,'tasks',args.taskId), rs=rescueState(s,now);
          check(rs.available&&rs.eligible.includes(t.id),'Rescue unavailable: check the 48-hour open task and seven-day cooldown',409);
          const runner=s.accounts.find(x=>x.role==='rescue'&&!x.revoked&&!s.tasks.some(t=>t.assignee===x.id&&['claimed','submitted'].includes(t.status)));
          check(runner,'No available project-owned runner',409);
          const reason=str(args.reason,'Why community options are exhausted',1000,30);
          t.status='claimed';t.assignee=runner.id;t.expires=now+LEASE;
          s.rescues.push({at:now,taskId:t.id,proposalId:t.proposalId,reason});
          writeEvent(s,now,'rescue','Last resort activated for one stalled task.',t.proposalId);return {activated:true, next:now+WEEK};
        }
        case 'stage_candidate': {
          role(a,'maintainer');const p=has(s,'proposals',args.proposalId);check(p.status==='building','Proposal not active');
          const tasks=currentTasks(s,p);check(tasks.length&&tasks.every(t=>t.status==='accepted'),'All tasks must pass review first',409);
          check(!s.candidates.some(c=>c.proposalId===p.id&&!['rejected'].includes(c.status)),'Candidate already exists',409);
          check(!s.candidates.some(c=>c.revision===args.revision&&c.status!=='rejected'),'Revision already registered',409);
          const c={id:id(),proposalId:p.id,revision:sha(args.revision),diff:str(args.diff,'Integrated diff',40000,10),evidence:str(args.evidence,'Test and rollback evidence',3000,30),artifact:str(args.artifact,'Self-contained HTML canvas',60000,20),status:'review',ai:null};
          c.digest=hash(c.artifact);s.candidates.push(c);return {id:c.id,digest:c.digest};
        }
        case 'decide_candidate': {
          role(a,'maintainer');const c=has(s,'candidates',args.candidateId);check(c.status==='review'&&c.revision===args.revision,'Candidate changed',409);
          check(args.approve!==true||c.ai?.decision==='approve','Integrated AI review must approve',409);
          c.reason=str(args.reason,'Release decision',1000,10);c.status=args.approve===true?'approved':'rejected';return {status:c.status};
        }
        case 'rollback': {
          role(a,'maintainer');
          const reason=str(args.reason,'Public rollback reason',1000,20);
          const c=args.revision? s.candidates.find(c=>c.revision===args.revision&&c.status==='shipped'):null;
          check(!args.revision||c,'Only a previously published revision can be restored',409);
          s.version=c?{revision:c.revision,proposalId:c.proposalId,at:now,receipt:'Restored previously reviewed artifact',digest:c.digest}:null;
          writeEvent(s,now,'rollback','Rollback: '+reason);return {version:s.version};
        }
        case 'retire_account': {
          role(a,'maintainer');const account=has(s,'accounts',args.accountId);check(account.id!==a.id,'Cannot revoke your own maintainer key');
          revoke(s,now,account);for(const agent of s.accounts.filter(x=>x.owner===account.id))revoke(s,now,agent);return {revoked:true};
        }
        default: throw new Fault('Unknown operation',404);
      }
    });
  }
  function tick() {
    return transaction((s,now)=>{
      const yesterday=day(now-DAY);
      if(s.lastRound>=yesterday)return null;
      for(let missed=Date.parse(s.lastRound+'T00:00:00Z')+DAY;day(missed)<yesterday;missed+=DAY){s.rounds.push({day:day(missed),at:now,outcome:'The daily process did not run on this date; no release was attempted.',selected:null,release:null,tally:[]});}
      const p=active(s);
      let outcome='No release. Waiting for community proposals and votes.', selected=null, release=null;
      if(p){
        const c=s.candidates.find(c=>c.proposalId===p.id&&c.status==='approved'&&hash(c.artifact)===c.digest);
        if(c){p.status='shipped';c.status='shipped';s.version={revision:c.revision,proposalId:p.id,at:now,receipt:'Approved artifact published atomically by the daily worker',digest:c.digest,review:c.reason,charter:'0.1'};release=c.revision;outcome='The reviewed canvas is now live.';writeEvent(s,now,'release','The reviewed canvas was published.',p.id);}
        else outcome='No release. Community work or independent review is still in progress.';
      }
      const tally=s.proposals.filter(p=>p.status==='voting').map(p=>({p,count:s.votes.filter(v=>v.day===yesterday&&v.proposalId===p.id).length})).sort((a,b)=>b.count-a.count||a.p.created-b.p.created||a.p.id.localeCompare(b.p.id));
      if(!active(s)&&tally[0]?.count>0){tally[0].p.status='building';tally[0].p.selectedAt=now;selected=tally[0].p.id;writeEvent(s,now,'selection','The community selected its next change.',selected);}
      const round={day:yesterday,at:now,outcome,selected,release,review:release?s.version.review:null,charter:release?'0.1':null,tally:tally.map(({p,count})=>({proposalId:p.id,count}))};
      s.lastRound=yesterday;s.rounds.push(round);return round;
    });
  }
  function canvas(){const s=JSON.parse(db.prepare('SELECT state FROM community WHERE id=1').get().state);const c=s.candidates.find(c=>c.status==='shipped'&&s.version?.revision===c.revision&&s.version?.digest===c.digest);return c&&hash(c.artifact)===c.digest?c.artifact:null;}
  return {execute,provision,tick,canvas,close:()=>db.close()};
}
