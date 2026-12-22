import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes,randomUUID} from 'node:crypto';
import {openDatabase} from './backend/node-db.mjs';
import {createApi,digest,passwordHash} from './backend/api.mjs';
import {createMailer} from './backend/mail.mjs';
const password='Synthetic-old-password-123',newPassword='Synthetic-new-password-456';
async function fixture(){
 const dir=await mkdtemp(join(tmpdir(),'oar-recovery-')),db=await openDatabase(dir,new Map([['q0',0]])),messages=[],pending=[];
 let fail=false;
 const mailer={send:async message=>{if(fail)throw Error('Provider unavailable');messages.push(message);}};
 let api=createApi({db,mailer,secure:true,origin:'https://study.example.test',allowLocalHost:false});
 const client=()=>{let cookie='';return async(path,body)=>{
  const response=await api(new Request('https://study.example.test/api/'+path,{method:body?'POST':'GET',headers:{cookie,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined}),{ip:'synthetic-fixture',waitUntil:promise=>pending.push(promise)});
  const value=response.headers.get('Set-Cookie');if(value?.startsWith('session='))cookie=value.split(';')[0];
  const result={status:response.status,data:await response.json(),headers:response.headers};await Promise.all(pending.splice(0));return result;
 };};
 return {db,client,messages,setFail:value=>fail=value,configure:options=>api=createApi({db,mailer,...options,secure:true,origin:'https://study.example.test',allowLocalHost:false}),close:async()=>{db.connection.close();await rm(dir,{recursive:true,force:true});}};
}
test('verification is account-bound, expiring, single-use and rotated on resend',async()=>{
 const f=await fixture();try{
  const a=f.client(),b=f.client(),guest=f.client();await a('register',{email:'one@example.test',username:'verify_one',password});const initial=f.messages.at(-1).token;
  assert.equal((await a('me')).data.emailVerified,false);assert.equal((await guest('verify-email',{token:initial})).status,401);
  await b('register',{email:'two@example.test',username:'verify_two',password});assert.equal((await b('verify-email',{token:initial})).status,400);
  assert.equal((await a('request-verification',{})).status,200);const rotated=f.messages.at(-1).token;assert.notEqual(initial,rotated);
  assert.equal((await a('verify-email',{token:initial})).status,400);
  await f.db.run('UPDATE account_tokens SET expires=0 WHERE token_hash=?',digest(rotated));assert.equal((await a('verify-email',{token:rotated})).status,400);
  await a('request-verification',{});const valid=f.messages.at(-1).token;
  assert.equal((await a('verify-email',{token:valid})).status,200);assert.equal((await a('me')).data.emailVerified,true);
  assert.equal((await a('verify-email',{token:valid})).status,400);
  const count=f.messages.length;await a('request-verification',{});assert.equal(f.messages.length,count);
  await a('logout',{});await a('login',{email:'one@example.test',password});assert.equal((await a('me')).data.emailVerified,true);
 }finally{await f.close();}
});
test('reset proves email control, revokes all sessions, preserves history and allows only one concurrent use',async()=>{
 const f=await fixture();try{
  const a=f.client(),b=f.client(),guest=f.client(),email='reset@example.test';await a('register',{email,username:'reset_user',password});
  const verify=f.messages.at(-1).token;await b('login',{email,password});await a('progress',{attempts:[{eventId:randomUUID(),id:'q0',correct:true,at:Date.now()}],completed:['Lesson']});
  const known=await guest('request-password-reset',{email}),unknown=await guest('request-password-reset',{email:'missing@example.test'});assert.deepEqual(known.data,unknown.data);assert.equal(known.status,unknown.status);
  const token=f.messages.at(-1).token,row=await f.db.get("SELECT * FROM account_tokens WHERE purpose='reset'");assert.equal(row.token_hash,digest(token));assert.notEqual(row.token_hash,token);
  assert.equal((await guest('reset-password',{token:verify,password:newPassword})).status,400);
  assert.equal((await guest('reset-password',{token,password:'short'})).status,400);
  await f.db.run('UPDATE account_tokens SET expires=0 WHERE token_hash=?',digest(token));assert.equal((await guest('reset-password',{token,password:newPassword})).status,400);
  await guest('request-password-reset',{email});const current=f.messages.at(-1).token;
  const result=await Promise.all([guest('reset-password',{token:current,password:newPassword}),guest('reset-password',{token:current,password:newPassword})]);assert.deepEqual(result.map(r=>r.status).sort(),[200,400]);
  assert.equal((await a('me')).data,null);assert.equal((await b('me')).data,null);assert.equal((await guest('reset-password',{token:current,password:newPassword})).status,400);
  assert.equal((await a('login',{email,password})).status,401);assert.equal((await a('login',{email,password:newPassword})).status,200);
  const restored=(await a('me')).data;assert.equal(restored.emailVerified,true);assert.equal(restored.stats.historyTotal,1);assert.deepEqual(restored.completed,['Lesson']);
  assert.equal((await f.db.get('SELECT COUNT(*) n FROM account_tokens')).n,0);
 }finally{await f.close();}
});
test('email failure, missing configuration and repeated requests fail safely',async()=>{
 const f=await fixture();try{
  const a=f.client(),guest=f.client();await a('register',{email:'limits@example.test',username:'email_limits',password});
  f.setFail(true);assert.equal((await a('request-verification',{})).status,503);assert.equal((await f.db.get('SELECT COUNT(*) n FROM account_tokens')).n,0);
  assert.equal((await guest('request-password-reset',{email:'limits@example.test'})).status,200);assert.equal((await f.db.get('SELECT COUNT(*) n FROM account_tokens')).n,0);
  for(let i=0;i<3;i++)await a('request-verification',{});assert.equal((await a('request-verification',{})).status,429);
  for(let i=0;i<10;i++)await guest('request-password-reset',{email:'missing@example.test'});assert.equal((await guest('request-password-reset',{email:'missing@example.test'})).status,429);
  f.configure({mailer:null});assert.equal((await guest('auth-options')).data.emailConfigured,false);assert.equal((await guest('request-password-reset',{email:'limits@example.test'})).status,503);
 }finally{await f.close();}
});
test('a password reset wins over an already-running login and legacy hash upgrade',async()=>{
 for(const legacy of [false,true]){
  const f=await fixture();try{
   const a=f.client(),guest=f.client(),email='race@example.test';await a('register',{email,username:'race_user',password});
   if(legacy){const row=await f.db.get('SELECT * FROM users WHERE email=?',email);await f.db.run('UPDATE users SET hash=?,password_version=? WHERE id=?',await passwordHash(password,row.salt,'scrypt-v1'),'scrypt-v1',row.id);}
   await guest('request-password-reset',{email});const token=f.messages.at(-1).token;let triggered=false;
   const wrapper={...f.db,run:async(sql,...args)=>{
    const target=legacy?sql.startsWith('UPDATE users SET salt=?,hash=?,password_version=?'):sql.startsWith('INSERT INTO sessions');
    if(target&&!triggered){triggered=true;assert.equal((await guest('reset-password',{token,password:newPassword})).status,200);}
    return f.db.run(sql,...args);
   }};
   f.configure({db:wrapper});assert.equal((await a('login',{email,password})).status,401);assert.ok(triggered);assert.equal((await a('login',{email,password:newPassword})).status,200);
  }finally{await f.close();}
 }
});
test('hosted owner provisioning needs an unexpired operator secret and exact account ID',async()=>{
 const f=await fixture();try{
  const a=f.client(),b=f.client(),operator=f.client();await a('register',{email:'operator@example.test',username:'owner_target',password});await b('register',{email:'other@example.test',username:'ordinary_user',password});
  assert.equal((await operator('operator/provision-owner',{key:'x'})).status,404);
  const target=await f.db.get('SELECT id FROM users WHERE username=?','owner_target'),other=await f.db.get('SELECT id FROM users WHERE username=?','ordinary_user'),key=randomBytes(32).toString('hex'),config={digest:digest(key),userId:target.id,expires:Date.now()+600000};
  f.configure({ownerBootstrap:config});assert.equal((await b('dashboard')).status,403);assert.equal((await a('dashboard')).status,403);
  assert.equal((await operator('operator/provision-owner',{key:'a'.repeat(64)})).status,403);assert.equal((await operator('operator/provision-owner',{key})).status,200);
  assert.equal((await a('me')).data.owner,true);assert.equal((await a('dashboard')).data.registered,2);assert.equal((await b('dashboard')).status,403);
  f.configure({ownerBootstrap:{...config,userId:other.id}});assert.equal((await operator('operator/provision-owner',{key})).status,404);assert.equal((await b('me')).data.owner,false);
  f.configure({ownerBootstrap:{...config,expires:0}});assert.equal((await operator('operator/provision-owner',{key})).status,404);
  f.configure({ownerBootstrap:null});assert.equal((await operator('operator/provision-owner',{key})).status,404);
 }finally{await f.close();}
});
test('email adapters pin HTTPS links and send only to the requested recipient without exposing provider errors',async()=>{
 assert.equal(createMailer(),null);assert.throws(()=>createMailer({provider:'brevo',apiKey:'fixture',from:'sender@example.test',appOrigin:'http://unsafe.example'}));
 for(const provider of ['brevo','resend']){
  const calls=[],token=randomBytes(32).toString('hex');const mailer=createMailer({provider,apiKey:'synthetic-key',from:'sender@example.test',appOrigin:'https://study.example.test',fetcher:async(url,init)=>{calls.push({url,init});return {ok:true};}});
  await mailer.send({to:'recipient@example.test',purpose:'reset',token});const body=JSON.parse(calls[0].init.body),text=body.text||body.textContent;
  assert.match(text,/https:\/\/study\.example\.test\/account#reset=/);assert.ok(text.includes(token));assert.equal(calls[0].init.redirect,'error');
  assert.equal(provider==='brevo'?body.to[0].email:body.to[0],'recipient@example.test');assert.equal('html' in body,false);
 }
 const broken=createMailer({provider:'brevo',apiKey:'fixture',from:'sender@example.test',appOrigin:'https://study.example.test',fetcher:async()=>({ok:false})});await assert.rejects(()=>broken.send({to:'x@example.test',purpose:'verify',token:'fixture'}),/Email delivery unavailable/);
});
test('operator can invite a fresh owner by email without knowing their password; public accounts cannot claim the invitation',async()=>{
 const f=await fixture();try{
  const key=randomBytes(32).toString('hex'),config={digest:digest(key),email:'invited@example.test',expires:Date.now()+600000};f.configure({ownerBootstrap:config});const operator=f.client();
  assert.equal((await operator('operator/provision-owner',{key:'x'.repeat(64)})).status,403);
  const result=await operator('operator/provision-owner',{key,username:'invited_owner'});assert.equal(result.status,200);assert.equal(result.data.invitation,'sent');
  const token=f.messages.at(-1).token,owner=f.client();assert.equal((await owner('reset-password',{token,password:newPassword})).status,200);
  assert.equal((await owner('login',{email:config.email,password:newPassword})).status,200);assert.equal((await owner('me')).data.owner,true);assert.equal((await owner('dashboard')).data.registered,1);
  assert.equal((await operator('operator/provision-owner',{key,username:'another_owner'})).status,404);
 }finally{await f.close();}
 const f2=await fixture();try{
  const user=f2.client(),key=randomBytes(32).toString('hex');await user('register',{email:'claimed@example.test',username:'public_claim',password});
  f2.configure({ownerBootstrap:{digest:digest(key),email:'claimed@example.test',expires:Date.now()+600000}});
  assert.equal((await user('operator/provision-owner',{key,username:'new_owner'})).status,409);assert.equal((await user('me')).data.owner,false);
 }finally{await f2.close();}
});
