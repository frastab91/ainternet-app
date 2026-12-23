import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

// Stable row identity and constrained generated columns keep the API's records
// portable while enforcing the relationships directly in SQLite.
const column=(name,path,type='TEXT',constraints='') =>
  `${name} ${type} GENERATED ALWAYS AS (json_extract(payload, '$.${path}')) STORED ${constraints}`;
const fk=table=>`REFERENCES ${table}(entity_key) DEFERRABLE INITIALLY DEFERRED`;
const tables=[
  {name:'accounts',key:r=>r.id,columns:[
    column('name','name','TEXT','COLLATE NOCASE NOT NULL UNIQUE'),
    column('role','role','TEXT',"NOT NULL CHECK(role IN ('human','maintainer','reviewer','agent','rescue'))"),
    column('owner_id','owner','TEXT',fk('accounts')),
    column('token_hash','tokenHash','TEXT','NOT NULL UNIQUE'),
  ],indexes:['CREATE INDEX IF NOT EXISTS accounts_owner ON accounts(owner_id)']},
  {name:'proposals',key:r=>r.id,columns:[
    column('author_id','author','TEXT','NOT NULL '+fk('accounts')),
    column('status','status','TEXT',"NOT NULL CHECK(status IN ('screening','withheld','voting','building','shipped'))"),
    column('created_at','created','INTEGER','NOT NULL'),
  ],indexes:["CREATE UNIQUE INDEX IF NOT EXISTS one_build ON proposals(status) WHERE status='building'",'CREATE INDEX IF NOT EXISTS proposals_status ON proposals(status,created_at)']},
  {name:'votes',key:r=>r.person+'|'+r.day,columns:[
    column('person_id','person','TEXT','NOT NULL '+fk('accounts')),
    column('day','day','TEXT','NOT NULL'),
    column('proposal_id','proposalId','TEXT','NOT NULL '+fk('proposals')),
    'UNIQUE(person_id,day)',
  ],indexes:['CREATE INDEX IF NOT EXISTS votes_tally ON votes(day,proposal_id)']},
  {name:'tasks',key:r=>r.id,columns:[
    column('proposal_id','proposalId','TEXT','NOT NULL '+fk('proposals')),
    column('assignee_id','assignee','TEXT',fk('accounts')),
    column('status','status','TEXT',"NOT NULL CHECK(status IN ('open','claimed','submitted','accepted'))"),
    column('expires_at','expires','INTEGER'),
  ],indexes:["CREATE UNIQUE INDEX IF NOT EXISTS one_assignment ON tasks(assignee_id) WHERE status IN ('claimed','submitted')",'CREATE INDEX IF NOT EXISTS tasks_proposal ON tasks(proposal_id,status)']},
  {name:'candidates',key:r=>r.id,columns:[
    column('proposal_id','proposalId','TEXT','NOT NULL '+fk('proposals')),
    column('revision','revision','TEXT','NOT NULL'),
    column('status','status','TEXT',"NOT NULL CHECK(status IN ('review','approved','rejected','shipped'))"),
    column('digest','digest','TEXT','NOT NULL'),
  ],indexes:["CREATE UNIQUE INDEX IF NOT EXISTS candidate_revision ON candidates(revision) WHERE status<>'rejected'","CREATE UNIQUE INDEX IF NOT EXISTS candidate_proposal ON candidates(proposal_id) WHERE status<>'rejected'"]},
  {name:'rescues',key:r=>String(r.at),columns:[column('task_id','taskId','TEXT','NOT NULL '+fk('tasks')),column('proposal_id','proposalId','TEXT','NOT NULL '+fk('proposals')),column('activated_at','at','INTEGER','NOT NULL UNIQUE')]},
  {name:'rounds',key:r=>r.day,columns:[column('round_day','day','TEXT','NOT NULL UNIQUE')]},
  {name:'events',key:r=>r.id,columns:[column('proposal_id','proposalId','TEXT',fk('proposals')),column('created_at','at','INTEGER','NOT NULL')],indexes:['CREATE INDEX IF NOT EXISTS events_time ON events(created_at)']},
  {name:'appeals',key:r=>r.id,columns:[column('proposal_id','proposalId','TEXT','NOT NULL '+fk('proposals')),column('author_id','author','TEXT','NOT NULL '+fk('accounts')),column('status','status','TEXT','NOT NULL')],indexes:["CREATE UNIQUE INDEX IF NOT EXISTS one_pending_appeal ON appeals(proposal_id) WHERE status='pending'"]},
];
const initial=now=>({accounts:[],proposals:[],votes:[],tasks:[],rescues:[],rounds:[],events:[],candidates:[],appeals:[],started:now,lastRound:new Date(now-86400000).toISOString().slice(0,10),version:null});
const metaOf=s=>({started:s.started,lastRound:s.lastRound,version:s.version});
const VERSION=1;
function schema(db){
  db.exec('CREATE TABLE IF NOT EXISTS project_meta (id INTEGER PRIMARY KEY CHECK(id=1), payload TEXT NOT NULL CHECK(json_valid(payload)))');
  for(const t of tables){
    db.exec(`CREATE TABLE IF NOT EXISTS ${t.name} (entity_key TEXT PRIMARY KEY NOT NULL, row_order INTEGER NOT NULL, payload TEXT NOT NULL CHECK(json_valid(payload) AND json_type(payload)='object'), ${t.columns.join(', ')})`);
    for(const sql of t.indexes||[])db.exec(sql);
  }
}
function load(db){
  const metadata=db.prepare('SELECT payload FROM project_meta WHERE id=1').get();
  const state=JSON.parse(metadata.payload), previous=new Map();
  for(const t of tables){
    const rows=db.prepare(`SELECT entity_key,row_order,payload FROM ${t.name} ORDER BY row_order`).all();
    state[t.name]=rows.map(r=>JSON.parse(r.payload));
    previous.set(t.name,new Map(rows.map(r=>[r.entity_key,r])));
  }
  return {state,previous,meta:metadata.payload};
}
function save(db,state,previous=new Map(),oldMeta=null){
  const changes=[];
  // Delete changed rows before reinsertion so partial unique indexes can swap
  // active records within a transaction. Foreign keys are deferred until commit.
  for(const t of tables){
    const old=previous.get(t.name)||new Map(), next=new Map((state[t.name]||[]).map((r,row_order)=>[t.key(r),{row_order,payload:JSON.stringify(r)}]));
    const remove=db.prepare(`DELETE FROM ${t.name} WHERE entity_key=?`);
    const changed=[];
    for(const [key,row] of old){
      const n=next.get(key);
      if(!n||n.payload!==row.payload||n.row_order!==row.row_order)remove.run(key);
    }
    for(const [key,row] of next){
      const o=old.get(key);
      if(!o||o.payload!==row.payload||o.row_order!==row.row_order)changed.push([key,row.row_order,row.payload]);
    }
    changes.push([t.name,changed]);
  }
  for(const [name,rows] of changes){
    const insert=db.prepare(`INSERT INTO ${name}(entity_key,row_order,payload) VALUES(?,?,?)`);
    for(const row of rows)insert.run(...row);
  }
  const meta=JSON.stringify(metaOf(state));
  if(meta!==oldMeta)db.prepare('INSERT INTO project_meta VALUES(1,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload').run(meta);
}
export function openStorage(path,clock=Date.now){
  if(path!==':memory:')mkdirSync(dirname(path),{recursive:true,mode:0o700});
  const db=new DatabaseSync(path);
  try{
    db.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000');
    db.exec('BEGIN IMMEDIATE');
    const version=db.prepare('PRAGMA user_version').get().user_version;
    if(version>VERSION)throw Error('Database schema is newer than this server');
    schema(db);
    if(version===0){
      const legacy=db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='community'").get();
      const old=legacy?db.prepare('SELECT state FROM community WHERE id=1').get():null;
      const state=old?JSON.parse(old.state):initial(clock());
      state.appeals??=[];
      save(db,state);
      if(db.prepare('PRAGMA foreign_key_check').all().length)throw Error('Database migration failed referential integrity check');
      if(legacy)db.exec('DROP TABLE community');
      db.exec('PRAGMA user_version=1');
    }
    db.exec('COMMIT');
  }catch(e){try{db.exec('ROLLBACK');}catch{}db.close();throw e;}
  function transaction(fn){
    db.exec('BEGIN IMMEDIATE');
    try{
      const {state,previous,meta}=load(db);
      const result=fn(state);
      save(db,state,previous,meta);
      db.exec('COMMIT');return result;
    }catch(e){db.exec('ROLLBACK');throw e;}
  }
  function read(fn){
    db.exec('BEGIN');
    try{const result=fn(load(db).state);db.exec('COMMIT');return result;}
    catch(e){db.exec('ROLLBACK');throw e;}
  }
  return {transaction,read,health:()=>!!db.prepare('SELECT id FROM project_meta WHERE id=1').get(),close:()=>db.close()};
}
