import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

import {initial,schema,load,save} from './records.js';
const VERSION=1;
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
