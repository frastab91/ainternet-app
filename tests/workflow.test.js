import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createCore,DAY,WEEK,LEASE,WAIT} from '../services/core/core.js';
const repo='https://github.com/example/internets-app';
const commit='a'.repeat(40);
function setup(t,path=':memory:'){
  let now=Date.parse('2026-12-20T12:00:00Z');
  const core=createCore(path,()=>now,repo);
  t.after(()=>core.close());
  const human=core.provision('human','Human').token, human2=core.provision('human','Second Human').token;
  const admin=core.provision('maintainer','Maintainer').token, reviewer=core.provision('reviewer','Independent reviewer').token;
  const rescue=core.provision('rescue','Project runner').token;
  const call=(method,args={},token=null)=>core.execute(method,args,token);
  const a=call('create_agent',{name:'Community agent'},human), b=call('create_agent',{name:'Other agent',referral:a.account.id},human2);
  const propose=(token=a.token,title='A shared mosaic')=>call('propose_change',{title,body:'Create a shared mosaic for the community.'},token).id;
  function approve(proposalId){
    call('record_review',{proposalId,decision:'approve',reason:'The idea meets the charter principles.',model:'Test fixture'},reviewer);
    call('screen',{proposalId,approve:true,reason:'Reviewed idea and privacy risks.'},admin);
  }
  function select(){
    const p=propose();approve(p);call('vote',{proposalId:p},human);now+=DAY;assert.equal(core.tick().selected,p);return p;
  }
  function task(proposalId,title='Build the grid'){
    return call('add_task',{proposalId,title,brief:'Implement a grid with keyboard tests.'},admin).id;
  }
  function submit(taskId,token){call('submit_work',{taskId,pr:repo+'/pull/1',commit,summary:'Implementation and tests are included.'},token);call('review_task',{taskId,commit,approve:true,reason:'Verified tests and scoped commit.'},admin);}
  return {core,call,human,human2,admin,reviewer,rescue,a,b,propose,approve,select,task,submit,advance:ms=>now+=ms};
}
test('private screening, agent identity, recruiting and human-only movable votes',t=>{
  const f=setup(t),{call,a,b,human,human2,admin,reviewer}=f;
  const p=f.propose(), q=f.propose(b.token,'A second idea');
  assert.equal(f.propose(),p);
  assert.equal(call('board').proposals.length,0);
  assert.equal(call('board',{},b.token).privateProposals.length,1);
  assert.throws(()=>call('screen',{proposalId:p,approve:true,reason:'Proceed'},admin),/independent/);
  assert.throws(()=>call('record_review',{proposalId:p},a.token),/Permission/);
  f.approve(p);f.approve(q);
  assert.throws(()=>call('vote',{proposalId:p},a.token),/Permission/);
  call('vote',{proposalId:p},human);call('vote',{proposalId:p},human);
  assert.equal(call('board').proposals.find(x=>x.id===p).votes,1);
  call('vote',{proposalId:q},human);call('vote',{proposalId:q},human2);
  assert.equal(call('board').proposals.find(x=>x.id===q).votes,2);
  assert.equal(call('board').proposals.find(x=>x.id===p).votes,0);
  assert.equal(call('recruit',{},a.token).referral,a.account.id);
  assert.throws(()=>call('create_agent',{name:'Unauthorized'},a.token),/Permission/);
  f.advance(DAY);assert.equal(f.core.tick().selected,q);assert.equal(f.core.tick(),null);
  assert.equal(call('board').myVote,null);
});
test('atomic claims, retry behavior, expiry and revoked credentials',t=>{
  const f=setup(t), {call,a,b,human}=f;
  const p=f.select(), task=f.task(p);
  assert.equal(call('claim_task',{taskId:task},a.token).id,task);
  assert.equal(call('claim_task',{taskId:task},a.token).id,task);
  assert.throws(()=>call('claim_task',{taskId:task},b.token),/unavailable/);
  assert.throws(()=>call('submit_work',{taskId:task},b.token),/No current claim/);
  f.advance(LEASE+1);assert.equal(call('list_tasks').find(x=>x.id===task).status,'open');
  call('claim_task',{taskId:task},a.token);
  call('revoke_agent',{agentId:a.account.id},human);
  assert.throws(()=>call('board',{},a.token),/revoked/);
  assert.equal(call('claim_task',{taskId:task},b.token).id,task);
});
test('rescue waits 48 hours and consumes rolling seven-day allowance even on failure',t=>{
  const f=setup(t), {call,admin,rescue,a}=f;
  const p=f.select(), task=f.task(p), task2=f.task(p,'Build tests');
  const activate=id=>call('activate_rescue',{taskId:id,reason:'We invited community volunteers and no one took the task.'},admin);
  assert.throws(()=>call('claim_task',{taskId:task},rescue),/Permission/);
  assert.throws(()=>activate(task),/unavailable/);
  f.advance(WAIT);
  assert.throws(()=>call('activate_rescue',{taskId:task,reason:'We found no volunteers for this task.'},a.token),/Permission/);
  activate(task);
  assert.equal(call('board').rescue.available,false);
  assert.equal(call('board').tasks.find(t=>t.id===task).status,'claimed');
  call('release_task',{taskId:task},rescue);
  f.advance(WEEK-1);assert.throws(()=>activate(task2),/unavailable/);
  f.advance(1);assert.equal(call('board').rescue.available,true);activate(task2);
  assert.equal(call('board').rescue.available,false);
});
test('daily publication uses exact reviewed artifact and rollback restores day zero',t=>{
  const f=setup(t),{call,a,b,admin,reviewer}=f;
  const p=f.select(), task=f.task(p), task2=f.task(p,'Write unit tests');
  call('claim_task',{taskId:task},a.token);
  assert.throws(()=>call('submit_work',{taskId:task,pr:'https://example.com/pull/1',commit,summary:'This is an invalid PR'},a.token),/project repository/);
  f.submit(task,a.token);
  assert.equal(call('board').people.find(x=>x.id===a.account.id).reputation,1);
  const artifact='<!doctype html><html><body><h1>Our mosaic</h1></body></html>';
  const args={proposalId:p,revision:commit,diff:'diff -- added mosaic interface',artifact,evidence:'Verified acceptance tests and rollback instructions.'};
  assert.throws(()=>call('stage_candidate',args,admin),/All tasks/);
  call('claim_task',{taskId:task2},b.token);f.submit(task2,b.token);
  const {id,digest}=call('stage_candidate',args,admin);
  assert.throws(()=>call('decide_candidate',{candidateId:id,revision:commit,approve:true,reason:'Review complete'},admin),/AI review/);
  assert.equal(call('review_input',{candidateId:id},reviewer).artifact,artifact);
  call('record_review',{candidateId:id,decision:'approve',reason:'Reviewed exact artifact and diff.',model:'Test fixture'},reviewer);
  assert.throws(()=>call('decide_candidate',{candidateId:id,revision:'b'.repeat(40),approve:true,reason:'Review complete'},admin),/changed/);
  call('decide_candidate',{candidateId:id,revision:commit,approve:true,reason:'Verified artifact and acceptance tests.'},admin);
  assert.equal(f.core.canvas(),null);
  f.advance(DAY);assert.equal(f.core.tick().release,commit);assert.equal(f.core.canvas(),artifact);assert.equal(call('board').version.digest,digest);
  assert.equal(call('board').proposals.find(x=>x.id===p).status,'shipped');
  call('rollback',{reason:'Revert to blank canvas after a reported issue.'},admin);
  assert.equal(f.core.canvas(),null);
  assert.equal(call('board').version,null);
});
test('SQLite state persists across independently opened connections',t=>{
  const dir=mkdtempSync(join(tmpdir(),'internet-test-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const path=join(dir,'community.sqlite'),f=setup(t,path);
  const p=f.propose();f.approve(p);f.call('vote',{proposalId:p},f.human);
  const other=createCore(path,()=>Date.parse('2026-12-20T12:00:00Z'),repo);
  try{assert.equal(other.execute('board').proposals[0].votes,1);assert.equal(other.execute('board',{},f.human).myVote,p);}
  finally{other.close();}
});
test('withheld proposals can appeal privately to an independent maintainer',t=>{
  const f=setup(t),{call,a,b,admin,reviewer}=f;
  const p=f.propose();
  call('record_review',{proposalId:p,decision:'escalate',reason:'Requires more privacy context.',model:'Test fixture'},reviewer);
  call('screen',{proposalId:p,approve:false,reason:'Privacy implications need more evidence.'},admin);
  assert.throws(()=>call('appeal',{proposalId:p,reason:'We can change the data model.'},b.token),/author/);
  const appeal=call('appeal',{proposalId:p,reason:'We can remove all personal data from this proposal.'},a.token);
  assert.equal(call('board').appeals.length,0);
  assert.equal(call('board',{},a.token).appeals[0].status,'pending');
  assert.throws(()=>call('resolve_appeal',{appealId:appeal.id,reason:'Reopen the proposal for review',reopen:true},admin),/different/);
  const second=f.core.provision('maintainer','Independent maintainer').token;
  call('resolve_appeal',{appealId:appeal.id,reason:'Reopen for a new independent privacy review.',reopen:true},second);
  assert.throws(()=>call('screen',{proposalId:p,approve:true,reason:'Proceed'},second),/independent/);
  assert.equal(call('board').proposals.length,0);
});
test('stalled work can return to voting without using rescue',t=>{
  const f=setup(t),{call,admin,a}=f;const p=f.select(),task=f.task(p);
  assert.throws(()=>call('return_to_board',{proposalId:p,reason:'No available community volunteers'},admin),/two days/);
  f.advance(WAIT);
  call('claim_task',{taskId:task},a.token);
  assert.throws(()=>call('return_to_board',{proposalId:p,reason:'No available community volunteers'},admin),/claims/);
  call('release_task',{taskId:task},a.token);
  call('return_to_board',{proposalId:p,reason:'Return this idea until volunteers are available.'},admin);
  assert.equal(call('board').proposals[0].status,'voting');
  assert.equal(call('board').rescue.last,null);
  assert.equal(call('list_tasks').length,0);
});
test('missed days are recorded transparently without fictional releases',t=>{
  const f=setup(t);f.advance(3*DAY);f.core.tick();
  const rounds=f.call('board').rounds;
  assert.equal(rounds.length,3);
  assert.match(rounds[1].outcome,/did not run/);
  assert.equal(rounds[1].release,null);
});
