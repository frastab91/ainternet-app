import {initial,schema,load,save} from '../core/records.js';

// The shared schema and state machine remain identical on Node and Workers.
export function openDurableStorage(storage,clock=Date.now){
  const sql=storage.sql;
  const db={
    exec:statement=>sql.exec(statement),
    prepare:statement=>({
      all:(...args)=>sql.exec(statement,...args).toArray(),
      get:(...args)=>sql.exec(statement,...args).toArray()[0],
      run:(...args)=>sql.exec(statement,...args).toArray()
    })
  };
  storage.transactionSync(()=>{
    schema(db);
    if(!db.prepare('SELECT id FROM project_meta WHERE id=1').get())save(db,initial(clock()));
  });
  return {
    transaction:fn=>storage.transactionSync(()=>{
      // The shared writer temporarily removes changed rows before reinsertion.
      db.exec('PRAGMA defer_foreign_keys=ON');
      const {state,previous,meta}=load(db);
      const result=fn(state);
      save(db,state,previous,meta);
      return result;
    }),
    read:fn=>storage.transactionSync(()=>fn(load(db).state)),
    health:()=>!!db.prepare('SELECT id FROM project_meta WHERE id=1').get(),
    close:()=>{}
  };
}
