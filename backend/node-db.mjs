import {DatabaseSync} from 'node:sqlite';
import {mkdir,readFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {digest} from './api.mjs';
export async function openDatabase(directory='.data',questionSubjects=new Map()){
  const folder=resolve(directory);await mkdir(folder,{recursive:true});
  const connection=new DatabaseSync(join(folder,'app.sqlite'));
  connection.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
  const schema=await readFile(new URL('../drizzle/0000_accounts_history.sql',import.meta.url),'utf8');
  connection.exec(schema.replaceAll('--> statement-breakpoint',''));
  const fields=new Set(connection.prepare('PRAGMA table_info(users)').all().map(row=>row.name));
  for(const [name,type] of [['completed',"TEXT NOT NULL DEFAULT '[]'"],['password_version',"TEXT NOT NULL DEFAULT 'scrypt-v1'"],['display_name',"TEXT NOT NULL DEFAULT ''"],['created_at','INTEGER NOT NULL DEFAULT 0']])if(!fields.has(name))connection.exec(`ALTER TABLE users ADD COLUMN ${name} ${type}`);
  // Apply the appended recovery migration once, including on existing preview databases.
  if(!fields.has('email_verified_at')){
    const recovery=await readFile(new URL('../drizzle/0001_account_recovery.sql',import.meta.url),'utf8');
    connection.exec('BEGIN IMMEDIATE');
    try{connection.exec(recovery.replaceAll('--> statement-breakpoint',''));connection.exec('COMMIT');}catch(error){connection.exec('ROLLBACK');throw error;}
  }
  // Import previously saved local records without deleting or truncating the legacy column.
  const insert=connection.prepare('INSERT OR IGNORE INTO attempts(user,event_id,question_id,subject,correct,assisted,at,body) VALUES(?,?,?,?,?,?,?,?)');
  connection.exec('BEGIN IMMEDIATE');
  try{for(const user of connection.prepare('SELECT id,progress FROM users').all()){
    let records=[];try{records=JSON.parse(user.progress);}catch{}
    for(const record of records){
      if(!record||typeof record.id!=='string'||typeof record.correct!=='boolean'||!Number.isSafeInteger(record.at))continue;
      const value={id:record.id,correct:record.correct&&!record.assisted,at:record.at};
      if(record.assisted!==undefined)value.assisted=record.assisted;
      if(record.choice!==undefined)value.choice=record.choice;
      if(typeof record.session==='string')value.session=record.session;
      if(typeof record.eventId==='string')value.eventId=record.eventId;
      insert.run(user.id,value.eventId||digest(JSON.stringify(value)),value.id,questionSubjects.get(value.id)??null,value.correct?1:0,value.assisted?1:0,value.at,JSON.stringify(value));
    }
  }connection.exec('COMMIT');}catch(error){connection.exec('ROLLBACK');throw error;}
  return {
    connection,
    get:async(sql,...args)=>connection.prepare(sql).get(...args),
    all:async(sql,...args)=>connection.prepare(sql).all(...args),
    run:async(sql,...args)=>connection.prepare(sql).run(...args),
    batch:async(queries)=>{connection.exec('BEGIN IMMEDIATE');try{const result=queries.map(q=>connection.prepare(q.sql).run(...q.args));connection.exec('COMMIT');return result;}catch(error){connection.exec('ROLLBACK');throw error;}}
  };
}
