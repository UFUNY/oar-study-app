import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
const password='Synthetic-test-password-123';
async function start(cwd){
  const child=spawn(process.execPath,[resolve('server.mjs')],{cwd,env:{...process.env,NODE_ENV:'development',PORT:'4176',HOST:'127.0.0.1',DATA_DIR:join(cwd,'data')},stdio:['ignore','pipe','pipe']});
  await new Promise((ok,no)=>{child.stdout.once('data',ok);child.once('error',no);child.once('exit',code=>no(Error('Test server exited '+code)));});
  return child;
}
async function stop(child){const ended=new Promise(ok=>child.once('exit',ok));child.kill();await ended;}
function client(){let cookie='';return async(path,body)=>{const response=await fetch('http://127.0.0.1:4176/api/'+path,{method:body?'POST':'GET',headers:{cookie,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});const value=response.headers.get('set-cookie');if(value?.startsWith('session='))cookie=value.split(';')[0];return {status:response.status,data:await response.json()};};}
test('profiles and complete history survive restart, concurrent saves, logout and another device',async()=>{
  const cwd=await mkdtemp(join(tmpdir(),'oar-history-test-'));let child=await start(cwd);
  try{
    const a=client(),b=client();
    assert.equal((await a('register',{email:'one@example.test',username:'one_user',password})).status,200);
    const profile=(await a('me')).data;assert.equal(profile.email,'one@example.test');assert.equal(profile.emailVerified,false);assert.ok(profile.createdAt>0);
    assert.equal((await a('profile',{displayName:'Study One'})).status,200);
    const rows=Array.from({length:530},(_,i)=>({eventId:randomUUID(),id:'q0',correct:i%2===0,assisted:false,choice:i%2===0?1:0,at:Date.now()+i,session:'history-session-123456'}));
    for(let i=0;i<rows.length;i+=250)assert.equal((await a('progress',{attempts:rows.slice(i,i+250),completed:['Fractions, decimals and signed arithmetic']})).status,200);
    assert.equal((await a('me')).data.progress.length,500);assert.equal((await a('me')).data.stats.historyTotal,530);
    await a('progress',{attempts:rows.slice(0,20)});assert.equal((await a('me')).data.stats.historyTotal,530);
    const extras=[0,1].map(i=>({eventId:randomUUID(),id:'q1',correct:true,at:Date.now()+1000+i}));
    await Promise.all(extras.map(row=>a('progress',{attempts:[row]})));assert.equal((await a('me')).data.stats.historyTotal,532);
    const report={id:randomUUID(),mode:'exam',completedAt:Date.now(),answers:[rows[0],{id:'q1',unanswered:true}]};assert.equal((await a('reports',report)).status,200);
    assert.equal((await a('reports')).data.items.length,1);
    assert.equal((await b('register',{email:'two@example.test',username:'two_user',password})).status,200);
    assert.deepEqual((await b('history')).data.items,[]);assert.deepEqual((await b('reports')).data.items,[]);assert.equal((await b('dashboard')).status,403);
    await stop(child);child=await start(cwd);
    const restored=(await a('me')).data;assert.equal(restored.displayName,'Study One');assert.equal(restored.stats.historyTotal,532);assert.equal(restored.completed.length,1);
    assert.equal((await a('reports')).data.items[0].id,report.id);
    const all=[];let cursor;do{const page=(await a('history?limit=100'+(cursor?'&before='+cursor:''))).data;all.push(...page.items);cursor=page.nextCursor;}while(cursor);
    assert.equal(all.length,532);assert.equal(new Set(all.map(row=>row.eventId)).size,532);
    await a('logout',{});assert.equal((await a('history')).status,401);assert.equal((await a('me')).data,null);
    const otherDevice=client();assert.equal((await otherDevice('login',{email:'one@example.test',password})).status,200);
    assert.equal((await otherDevice('me')).data.displayName,'Study One');assert.equal((await otherDevice('me')).data.stats.historyTotal,532);
    assert.equal((await otherDevice('profile',{displayName:'x'})).status,400);
    const landing=await fetch('http://127.0.0.1:4176/');assert.equal(landing.status,200);assert.match(await landing.text(),/theme\.js/);
    assert.equal((await fetch('http://127.0.0.1:4176/app')).status,200);assert.equal((await fetch('http://127.0.0.1:4176/theme.js')).status,200);
  }finally{await stop(child);await rm(cwd,{recursive:true,force:true});}
});

test('packaged hosted Worker serves assets and persists isolated profiles/history through its D1 adapter',async()=>{
  await import('./hosting/build.mjs');
  const {openDatabase}=await import('./backend/node-db.mjs');const {questions}=await import('./public/questions.js');
  const cwd=await mkdtemp(join(tmpdir(),'oar-worker-test-'));const db=await openDatabase(cwd,new Map(questions.map(q=>[q.id,q.s])));
  try{
    const source=await readFile('dist/server/index.js','utf8');const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
    const d1={prepare(sql){return {sql,args:[],bind(...args){return {...this,args};},first(){return db.get(this.sql,...this.args);},async all(){return {results:await db.all(this.sql,...this.args)};},run(){return db.run(this.sql,...this.args);}};},batch(statements){return db.batch(statements.map(s=>({sql:s.sql,args:s.args})));}};
    let cookie='';const waits=[],env={DB:d1};
    const call=async(path,body)=>{const request=new Request('https://study.example.test'+path,{method:body?'POST':'GET',headers:{Cookie:cookie,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1'},body:body?JSON.stringify(body):undefined});const response=await worker.fetch(request,env,{waitUntil:p=>waits.push(p)});const set=response.headers.get('set-cookie');if(set?.startsWith('session='))cookie=set.split(';')[0];return {response,data:response.headers.get('content-type')?.includes('application/json')?await response.json():await response.text()};};
    assert.equal((await call('/')).response.status,200);assert.equal((await call('/theme.js')).response.status,200);
    const registered=await call('/api/register',{email:'worker@example.test',username:'worker_user',password});assert.equal(registered.response.status,200);assert.match(registered.response.headers.get('set-cookie'),/Secure/);
    const row={eventId:randomUUID(),id:'q0',correct:true,choice:1,at:Date.now()};assert.equal((await call('/api/progress',{attempts:[row],completed:[]})).response.status,200);
    await call('/api/profile',{displayName:'Hosted Test'});await call('/api/logout',{});assert.equal((await call('/api/history')).response.status,401);
    assert.equal((await call('/api/login',{email:'worker@example.test',password})).response.status,200);
    const profile=(await call('/api/me')).data;assert.equal(profile.displayName,'Hosted Test');assert.equal(profile.stats.historyTotal,1);
    assert.equal((await call('/api/history')).data.items[0].eventId,row.eventId);
    assert.equal((await call('/api/auth-options')).data.emailConfigured,false);
    Object.assign(env,{MAIL_PROVIDER:'brevo',MAIL_API_KEY:'synthetic',MAIL_FROM:'sender@example.test',APP_ORIGIN:'https://study.example.test'});
    assert.equal((await call('/api/auth-options')).data.emailConfigured,true);delete env.MAIL_API_KEY;
    assert.equal((await call('/api/auth-options')).data.emailConfigured,false);
    const account=await db.get('SELECT id FROM users WHERE username=?','worker_user');
    Object.assign(env,{OWNER_ACCOUNT_ID:account.id,OWNER_PROVISION_DIGEST:'0'.repeat(64),OWNER_PROVISION_EXPIRES:String(Date.now()+600000)});
    assert.equal((await call('/api/operator/provision-owner',{key:'invalid'})).response.status,403);
    delete env.OWNER_ACCOUNT_ID;delete env.OWNER_PROVISION_DIGEST;delete env.OWNER_PROVISION_EXPIRES;
    assert.equal((await call('/api/operator/provision-owner',{key:'invalid'})).response.status,404);
    await Promise.all(waits);
  }finally{db.connection.close();await rm(cwd,{recursive:true,force:true});}
});
