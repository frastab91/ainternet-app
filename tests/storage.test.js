import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {mkdtempSync,rmSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createCore,DAY} from '../services/core/core.js';
import {openSnapshot} from '../services/core/snapshot.js';
import {publicBoard} from '../services/core/public-data.js';

test('legacy single-row database migrates with accounts, votes and proposals intact',t=>{
  const dir=mkdtempSync(join(tmpdir(),'internet-migration-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const path=join(dir,'community.sqlite'),now=Date.parse('2026-12-23T12:00:00Z');
  const db=new DatabaseSync(path);const token='legacy-test-token';
  db.exec('CREATE TABLE community (id INTEGER PRIMARY KEY CHECK(id=1), state TEXT NOT NULL)');
  const account={id:'human-1',name:'A contributor',role:'human',owner:null,referral:null,tokenHash:createHash('sha256').update(token).digest('hex'),created:now,revoked:false,reputation:0};
  const proposal={id:'proposal-1',author:account.id,title:'A shared mosaic',body:'A public community idea.',created:now,status:'voting',ai:null,decision:'Reviewed.'};
  const vote={person:account.id,day:'2026-12-23',proposalId:proposal.id};
  db.prepare('INSERT INTO community VALUES (1,?)').run(JSON.stringify({accounts:[account],proposals:[proposal],votes:[vote],tasks:[],rescues:[],rounds:[],events:[],candidates:[],started:now,lastRound:'2026-12-22',version:null}));db.close();
  const core=createCore(path,()=>now);t.after(()=>core.close());
  assert.equal(core.execute('board',{},token).myVote,proposal.id);
  assert.equal(core.execute('board').proposals[0].votes,1);
  const verify=new DatabaseSync(path);
  try{
    assert.equal(verify.prepare('PRAGMA user_version').get().user_version,1);
    assert.equal(verify.prepare('SELECT count(*) AS n FROM accounts').get().n,1);
    assert.equal(verify.prepare('SELECT count(*) AS n FROM proposals').get().n,1);
    assert.equal(verify.prepare('SELECT count(*) AS n FROM votes').get().n,1);
    assert.equal(verify.prepare("SELECT name FROM sqlite_master WHERE name='community'").get(),undefined);
    assert.deepEqual(verify.prepare('PRAGMA foreign_key_check').all(),[]);
    assert.throws(()=>verify.prepare('INSERT INTO votes(entity_key,row_order,payload) VALUES(?,?,?)').run('duplicate',1,JSON.stringify(vote)),/UNIQUE/);
  }finally{verify.close();}
});
test('public snapshot omits keys, withheld proposals, appeals, voter identities and private data; replica is read-only',t=>{
  const dir=mkdtempSync(join(tmpdir(),'internet-snapshot-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
  let now=Date.parse('2026-12-23T12:00:00Z');
  const repo='https://github.com/example/public-app';
  const core=createCore(':memory:',()=>now,repo);t.after(()=>core.close());
  const human=core.provision('human','Public contributor').token;
  const voter=core.provision('human','Private voter').token;
  const admin=core.provision('maintainer','Operator').token;
  const reviewer=core.provision('reviewer','Reviewer').token;
  const agent=core.execute('create_agent',{name:'Public agent'},human);
  const {id:proposalId}=core.execute('propose_change',{title:'Shared garden',body:'Build a shared garden.'},agent.token);
  core.execute('record_review',{proposalId,decision:'approve',reason:'PRIVATE_MODEL_EVIDENCE',model:'test'},reviewer);
  core.execute('screen',{proposalId,approve:true,reason:'Public decision'},admin);
  core.execute('vote',{proposalId},voter);
  const hidden=core.execute('propose_change',{title:'PRIVATE_PROPOSAL',body:'Private idea content.'},human).id;
  core.execute('screen',{proposalId:hidden,approve:false,reason:'Withheld privately'},admin);
  core.execute('appeal',{proposalId:hidden,reason:'PRIVATE_APPEAL_ARGUMENT that must never leave the database.'},human);
  const snapshot=core.publicSnapshot(),json=JSON.stringify(snapshot);
  assert.equal(snapshot.board.proposals[0].votes,1);
  assert.equal(snapshot.board.people.some(p=>p.name==='Private voter'),false);
  for(const secret of [human,voter,admin,reviewer,agent.token,'tokenHash','PRIVATE_PROPOSAL','PRIVATE_APPEAL_ARGUMENT','PRIVATE_MODEL_EVIDENCE','Private voter'])assert.ok(!json.includes(secret),secret);
  // Even an extra raw credential accidentally returned by a future view cannot
  // pass through the public row allowlist.
  const clean=publicBoard({...snapshot.board,people:[{id:'p',name:'Agent',role:'agent',tokenHash:'secret'}],votes:[{person:'secret'}],privateProposals:[{body:'secret'}]});
  assert.ok(!JSON.stringify(clean).includes('secret'));
  const file=join(dir,'snapshot.json');writeFileSync(file,json);
  const replica=openSnapshot(file);
  assert.equal(replica.execute('board').readOnly,true);
  assert.equal(replica.execute('board').proposals[0].title,'Shared garden');
  assert.equal(replica.canvas(),null);
  assert.throws(()=>replica.execute('propose_change',{},agent.token),/read-only/);
});
