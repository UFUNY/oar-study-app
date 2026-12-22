import {randomBytes,scrypt,timingSafeEqual,createHash} from 'node:crypto';
import {promisify} from 'node:util';
const derive=promisify(scrypt);
export const digest=value=>createHash('sha256').update(value).digest('hex');
let deriving=0;
export async function passwordHash(password,salt,version='scrypt-v2'){
  if(deriving>=2){const error=Error('Account service is busy. Please try again.');error.status=503;throw error;}
  deriving++;
  try{return (await derive(password,salt,64,{N:version==='scrypt-v1'?16384:32768,r:8,p:version==='scrypt-v1'?1:3,maxmem:64*1024*1024})).toString('hex');}
  finally{deriving--;}
}
const cleanAttempt=(record)=>{
  if(!record||typeof record.id!=='string'||record.id.length>100||typeof record.correct!=='boolean'||!Number.isSafeInteger(record.at)||record.at<0)return null;
  if(record.assisted!==undefined&&typeof record.assisted!=='boolean')return null;
  if(record.choice!==undefined&&record.choice!==null&&(!Number.isInteger(record.choice)||record.choice<0||record.choice>3))return null;
  const value={id:record.id,correct:record.correct&&!record.assisted,at:record.at};
  if(record.assisted!==undefined)value.assisted=record.assisted;
  if(record.choice!==undefined)value.choice=record.choice;
  if(typeof record.session==='string'&&record.session.length<=100)value.session=record.session;
  if(typeof record.eventId==='string'&&/^[a-zA-Z0-9-]{16,100}$/.test(record.eventId))value.eventId=record.eventId;
  return value;
};
export function createApi({db,secure=false,origin=null,questionSubjects=new Map(),allowLocalHost=true,mailer=null,ownerBootstrap=null,buildId=null}){
  const guests=new Map();
  const cookie=(name,value,maxAge)=>`${name}=${value}; HttpOnly; SameSite=Strict; Path=/${maxAge===undefined?'':`; Max-Age=${maxAge}`}${secure?'; Secure':''}`;
  const isOwner=async user=>Boolean(user&&await db.get('SELECT user FROM owners WHERE user=?',user.id));
  const changed=result=>Number(result?.changes??result?.meta?.changes??0);
  const limited=async(keys,maximum,period=900000)=>{
    const window=Math.floor(Date.now()/period);
    for(const key of keys){
      const bucket=key+':'+window;
      await db.run('INSERT INTO auth_limits(bucket,attempts,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1',bucket,(window+1)*period);
      if((await db.get('SELECT attempts FROM auth_limits WHERE bucket=?',bucket)).attempts>maximum)return true;
    }
    return false;
  };
  const issueEmail=async(account,purpose)=>{
    const value=randomBytes(32).toString('hex'),hash=digest(value),now=Date.now();
    await db.batch([{sql:'DELETE FROM account_tokens WHERE user=? AND purpose=?',args:[account.id,purpose]},{sql:'INSERT INTO account_tokens(token_hash,user,purpose,email,expires,created_at) VALUES(?,?,?,?,?,?)',args:[hash,account.id,purpose,account.email,now+(purpose==='verify'?86400000:1800000),now]}]);
    try{await mailer.send({to:account.email,purpose,token:value});}
    catch{await db.run('DELETE FROM account_tokens WHERE token_hash=?',hash);throw Error('Email delivery is unavailable. Try again later.');}
  };
  const writeAttempts=async(user,records)=>{
    const cleaned=records.map(cleanAttempt);
    if(cleaned.some(row=>!row))throw Object.assign(Error('Invalid progress'),{status:400});
    for(let i=0;i<cleaned.length;i+=40){
      await db.batch(cleaned.slice(i,i+40).map(record=>({sql:'INSERT OR IGNORE INTO attempts(user,event_id,question_id,subject,correct,assisted,at,body) VALUES(?,?,?,?,?,?,?,?)',args:[user.id,record.eventId||digest(JSON.stringify(record)),record.id,questionSubjects.get(record.id)??null,record.correct?1:0,record.assisted?1:0,record.at,JSON.stringify(record)]})));
    }
    return cleaned;
  };
  const recent=async(user)=>{
    const rows=await db.all('SELECT body FROM attempts WHERE user=? ORDER BY sequence DESC LIMIT 500',user.id);
    return rows.reverse().map(row=>JSON.parse(row.body));
  };
  const stats=async(user)=>{
    const rows=await db.all('SELECT subject,COUNT(*) attempts,SUM(CASE WHEN assisted=0 THEN 1 ELSE 0 END) unassisted,SUM(assisted) assisted,SUM(CASE WHEN assisted=0 AND correct=1 THEN 1 ELSE 0 END) correct FROM attempts WHERE user=? GROUP BY subject',user.id);
    const subjects=[0,1,2].map(subject=>{const row=rows.find(r=>r.subject===subject)||{attempts:0,unassisted:0,assisted:0,correct:0};return {subject,attempts:Number(row.attempts),unassisted:Number(row.unassisted),assisted:Number(row.assisted),correct:Number(row.correct),accuracy:row.unassisted?Math.round(row.correct/row.unassisted*100):null};});
    const total=subjects.reduce((a,r)=>({attempts:a.attempts+r.attempts,unassisted:a.unassisted+r.unassisted,assisted:a.assisted+r.assisted,correct:a.correct+r.correct}),{attempts:0,unassisted:0,assisted:0,correct:0});
    const count=await db.get('SELECT COUNT(*) n FROM attempts WHERE user=?',user.id);
    return {...total,accuracy:total.unassisted?Math.round(total.correct/total.unassisted*100):null,subjects,historyTotal:Number(count.n)};
  };
  return async function handle(request,context={}){
    const headers=new Headers({'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",'Referrer-Policy':'same-origin'});
    if(secure)headers.set('Strict-Transport-Security','max-age=31536000');
    const send=(status,value)=>new Response(JSON.stringify(value),{status,headers});
    try{
      const url=new URL(request.url),now=Date.now();
      if(allowLocalHost&&!['localhost','127.0.0.1','[::1]'].includes(url.hostname))return send(403,{error:'Invalid host'});
      const expectedOrigin=origin||url.origin;
      if(request.headers.get('Origin')&&request.headers.get('Origin')!==expectedOrigin)return send(403,{error:'Origin rejected'});
      if(request.method==='POST'&&request.headers.get('Sec-Fetch-Site')==='cross-site')return send(403,{error:'Origin rejected'});
      if(!['GET','POST'].includes(request.method))return send(405,{error:'Method not allowed'});
      let body={};
      if(request.method==='POST'){
        const reader=request.body?.getReader();let raw='',size=0;
        if(reader){const decoder=new TextDecoder();for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>256000){await reader.cancel();return send(413,{error:'Request too large'});}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();}
        try{body=JSON.parse(raw||'{}');if(!body||typeof body!=='object'||Array.isArray(body))throw Error();}catch{return send(400,{error:'Invalid JSON'});}
      }
      const cookies=request.headers.get('Cookie')||'';
      const token=cookies.match(/(?:^|; )session=([^;]+)/)?.[1];
      const guestToken=cookies.match(/(?:^|; )guest=([^;]+)/)?.[1];
      const session=token&&await db.get('SELECT * FROM sessions WHERE token=? AND expires>?',digest(token),now);
      const user=session&&await db.get('SELECT * FROM users WHERE id=?',session.user);
      if(session)await db.run('UPDATE sessions SET seen=? WHERE token=?',now,session.token);
      if(url.pathname==='/api/auth-options')return send(200,{emailConfigured:Boolean(mailer)});
      if(url.pathname==='/api/operator/provision-owner'){
        // Permanently close first-owner bootstrap after provisioning, even if the
        // host briefly retains an old environment revision after secret removal.
        if(await db.get('SELECT user FROM owners LIMIT 1'))return send(404,{error:'Not found'});
        const byId=/^[a-f0-9]{32}$/.test(ownerBootstrap?.userId||''),byEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ownerBootstrap?.email||'');
        if(request.method!=='POST'||!ownerBootstrap||! /^[a-f0-9]{64}$/.test(ownerBootstrap.digest||'')||byId===byEmail||!Number.isSafeInteger(ownerBootstrap.expires)||ownerBootstrap.expires<now)return send(404,{error:'Not found'});
        const supplied=String(body.key||'');
        if(supplied.length!==64||!timingSafeEqual(Buffer.from(digest(supplied),'hex'),Buffer.from(ownerBootstrap.digest,'hex')))return send(403,{error:'Operator authorization required'});
        if(byEmail){
          if(!mailer)return send(503,{error:'Email must be configured before inviting an owner'});
          const email=ownerBootstrap.email.trim().toLowerCase(),username=String(body.username||'site_owner');
          if(!/^[a-zA-Z0-9_]{3,24}$/.test(username)||email.length>254)return send(400,{error:'Invalid owner account details'});
          if(await db.get('SELECT user FROM owners LIMIT 1'))return send(409,{error:'An owner is already provisioned'});
          if(await db.get('SELECT id FROM users WHERE email=? OR username=?',email,username))return send(409,{error:'Account already exists. The operator must select its exact account ID; email alone cannot promote it.'});
          const id=randomBytes(16).toString('hex'),salt=randomBytes(16).toString('hex'),hash=await passwordHash(randomBytes(32).toString('hex'),salt);
          const result=await db.batch([
            {sql:"INSERT INTO users(id,email,username,salt,hash,password_version,created_at,display_name) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM owners)",args:[id,email,username,salt,hash,'scrypt-v2',now,username]},
            {sql:'INSERT INTO owners(user) SELECT id FROM users WHERE id=? AND NOT EXISTS(SELECT 1 FROM owners)',args:[id]}
          ]);
          if(!changed(result[0]))return send(409,{error:'An owner is already provisioned'});
          // The random initial password is discarded; only the email recipient can set a usable password.
          try{await issueEmail({id,email},'reset');return send(200,{ok:true,invitation:'sent'});}
          catch{return send(200,{ok:true,invitation:'failed',message:'Owner reserved. Request password recovery after email delivery is restored.'});}
        }
        const target=await db.get('SELECT id FROM users WHERE id=?',ownerBootstrap.userId);
        if(!target)return send(409,{error:'The configured account does not exist'});
        // Explicit operator-selected ID, never OWNER_EMAIL or a public email claim.
        await db.run('INSERT OR IGNORE INTO owners(user) SELECT ? WHERE NOT EXISTS(SELECT 1 FROM owners)',target.id);
        if(!await isOwner(target))return send(409,{error:'An owner is already provisioned'});
        return send(200,{ok:true});
      }
      if(url.pathname==='/api/request-password-reset'){
        if(request.method!=='POST')return send(405,{error:'POST required'});
        if(!mailer)return send(503,{error:'Email recovery is not configured yet. Your existing password still works.'});
        const email=String(body.email||'').trim().toLowerCase();
        if(email.length>254)return send(400,{error:'Email is too long'});
        if(await limited(['recovery-ip:'+digest(context.ip||'unknown')],10)){headers.set('Retry-After','900');return send(429,{error:'Too many requests. Try again in 15 minutes.'});}
        const over=await limited(['recovery-email:'+digest(email)],3);
        const account=await db.get('SELECT * FROM users WHERE email=?',email);
        if(account&&!over){
          const delivery=issueEmail(account,'reset').catch(()=>console.error('Account email delivery failed'));
          if(context.waitUntil)context.waitUntil(delivery);else await delivery;
        }
        return send(200,{message:'If an account matches and the request is within its email limit, a password reset link will be sent. Check your inbox and spam folder.'});
      }
      if(url.pathname==='/api/reset-password'){
        if(request.method!=='POST')return send(405,{error:'POST required'});
        if(await limited(['reset-ip:'+digest(context.ip||'unknown')],10)){headers.set('Retry-After','900');return send(429,{error:'Too many requests. Try again in 15 minutes.'});}
        const value=String(body.token||''),password=String(body.password||'');
        if(typeof body.password!=='string')return send(400,{error:'Password must be text'});
        if(!/^[a-f0-9]{64}$/.test(value))return send(400,{error:'This reset link is invalid or expired. Request a new one.'});
        if(password.length<12||password.length>128)return send(400,{error:'Use a password of 12–128 characters'});
        const key=digest(value),row=await db.get("SELECT * FROM account_tokens WHERE token_hash=? AND purpose='reset' AND expires>?",key,now);
        if(!row)return send(400,{error:'This reset link is invalid or expired. Request a new one.'});
        const salt=randomBytes(16).toString('hex'),hash=await passwordHash(password,salt);
        const valid="EXISTS(SELECT 1 FROM account_tokens WHERE token_hash=? AND purpose='reset' AND expires>? AND user=users.id AND email=users.email)",completedAt=Date.now();
        const result=await db.batch([
          {sql:`UPDATE users SET salt=?,hash=?,password_version='scrypt-v2',email_verified_at=? WHERE id=? AND ${valid}`,args:[salt,hash,completedAt,row.user,key,completedAt]},
          {sql:"DELETE FROM sessions WHERE user=? AND EXISTS(SELECT 1 FROM account_tokens t JOIN users u ON u.id=t.user AND u.email=t.email WHERE t.token_hash=? AND t.purpose='reset' AND t.expires>?)",args:[row.user,key,completedAt]},
          {sql:'DELETE FROM account_tokens WHERE user=? AND EXISTS(SELECT 1 FROM account_tokens WHERE token_hash=? AND expires>?)',args:[row.user,key,completedAt]}
        ]);
        if(!changed(result[0]))return send(400,{error:'This reset link is invalid or expired. Request a new one.'});
        // Possession of the emailed reset link also proves control of that account email.
        if(mailer){const notice=mailer.send({to:row.email,purpose:'changed'}).catch(()=>console.error('Account security notification failed'));if(context.waitUntil)context.waitUntil(notice);else await notice;}
        return send(200,{ok:true,message:'Password updated. All previous sessions are signed out. Sign in with your new password.'});
      }
      if(['/api/register','/api/login'].includes(url.pathname)){
        if(request.method!=='POST')return send(405,{error:'POST required'});
        const email=String(body.email||'').trim().toLowerCase(),password=String(body.password||'');
        if(typeof body.email!=='string'||typeof body.password!=='string')return send(400,{error:'Email and password must be text'});
        if(email.length>254||password.length>128)return send(400,{error:'Email or password is too long'});
        // Do not trust forwarded IP headers in Node. The hosted adapter supplies the platform IP.
        const window=Math.floor(now/900000);
        for(const bucket of [`ip:${digest(context.ip||'unknown')}:${window}`,`account:${digest(email)}:${window}`]){
          await db.run('INSERT INTO auth_limits(bucket,attempts,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1',bucket,(window+1)*900000);
          const rate=await db.get('SELECT attempts FROM auth_limits WHERE bucket=?',bucket);
          if(rate.attempts>(bucket.startsWith('ip:')?30:15)){headers.set('Retry-After','900');return send(429,{error:'Too many attempts. Try again in 15 minutes.'});}
        }
        let account;
        if(url.pathname==='/api/register'){
          const username=String(body.username||'').trim();
          if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||! /^[a-zA-Z0-9_]{3,24}$/.test(username)||password.length<12)return send(400,{error:'Use a valid email, a 3–24 character username (letters, numbers, underscores), and a 12–128 character password.'});
          const salt=randomBytes(16).toString('hex'),hash=await passwordHash(password,salt);
          try{await db.run('INSERT INTO users(id,email,username,salt,hash,password_version,created_at,display_name) VALUES(?,?,?,?,?,?,?,?)',randomBytes(16).toString('hex'),email,username,salt,hash,'scrypt-v2',now,username);}catch(error){if(/UNIQUE|constraint/i.test(error.message))return send(409,{error:'Email or username unavailable'});throw error;}
          account=await db.get('SELECT * FROM users WHERE email=?',email);
        }else{
          account=await db.get('SELECT * FROM users WHERE email=?',email);
          const hash=await passwordHash(password,account?.salt||'unavailable-account-salt',account?.password_version||'scrypt-v2');
          if(!account||!timingSafeEqual(Buffer.from(hash,'hex'),Buffer.from(account.hash,'hex')))return send(401,{error:'Invalid email or password'});
          if(account.password_version!=='scrypt-v2'){
            const salt=randomBytes(16).toString('hex'),updated=await passwordHash(password,salt);
            const upgraded=await db.run('UPDATE users SET salt=?,hash=?,password_version=? WHERE id=? AND hash=?',salt,updated,'scrypt-v2',account.id,account.hash);
            if(!changed(upgraded))return send(401,{error:'Account credentials changed. Sign in again.'});
            account.hash=updated;
          }
        }
        if(guestToken)guests.delete(digest(guestToken));
        const value=randomBytes(32).toString('hex');
        const created=await db.run('INSERT INTO sessions(token,user,expires,seen) SELECT ?,id,?,? FROM users WHERE id=? AND hash=?',digest(value),now+604800000,now,account.id,account.hash);
        if(!changed(created))return send(401,{error:'Account credentials changed. Sign in again.'});
        headers.append('Set-Cookie',cookie('session',value,604800));
        let emailDelivery;
        if(url.pathname==='/api/register'){
          emailDelivery=mailer?'sent':'unavailable';
          if(mailer){try{await issueEmail(account,'verify');}catch{emailDelivery='failed';}}
        }
        return send(200,{username:account.username,...(emailDelivery?{emailDelivery}:{})});
      }
      if(url.pathname==='/api/me'){
        if(!user){
          for(const [key,seen]of guests)if(seen<now-300000)guests.delete(key);
          const value=guestToken&&/^[a-f0-9]{32}$/.test(guestToken)?guestToken:randomBytes(16).toString('hex');
          if(guests.size<10000)guests.set(digest(value),now);
          headers.append('Set-Cookie',cookie('guest',value));return send(200,null);
        }
        return send(200,{username:user.username,email:user.email,displayName:user.display_name||user.username,createdAt:user.created_at||null,emailVerified:Boolean(user.email_verified_at),progress:await recent(user),completed:JSON.parse(user.completed),owner:await isOwner(user),stats:await stats(user)});
      }
      if(url.pathname==='/api/health'){
        await db.get('SELECT COUNT(*) n FROM users');return send(200,{ok:true,storage:'persistent-database',...(buildId?{build:buildId}:{})});
      }
      if(!user)return send(401,{error:'Sign in first'});
      if(url.pathname==='/api/request-verification'){
        if(request.method!=='POST')return send(405,{error:'POST required'});
        if(user.email_verified_at)return send(200,{message:'Your email is already verified.'});
        if(!mailer)return send(503,{error:'Email delivery is not configured yet.'});
        if(await limited(['verify-user:'+user.id],3)){headers.set('Retry-After','900');return send(429,{error:'Too many requests. Try again in 15 minutes.'});}
        try{await issueEmail(user,'verify');}catch{return send(503,{error:'Email could not be sent. Try again later.'});}
        return send(200,{message:'Verification email sent. Check your inbox and spam folder. The new link replaces any earlier link.'});
      }
      if(url.pathname==='/api/verify-email'){
        if(request.method!=='POST')return send(405,{error:'POST required'});
        if(await limited(['verify-ip:'+digest(context.ip||'unknown')],30))return send(429,{error:'Too many attempts. Try again in 15 minutes.'});
        const value=String(body.token||'');
        if(!/^[a-f0-9]{64}$/.test(value))return send(400,{error:'This verification link is invalid or expired.'});
        const key=digest(value);
        const result=await db.batch([
          {sql:"UPDATE users SET email_verified_at=? WHERE id=? AND EXISTS(SELECT 1 FROM account_tokens WHERE token_hash=? AND user=users.id AND email=users.email AND purpose='verify' AND expires>?)",args:[now,user.id,key,now]},
          {sql:"DELETE FROM account_tokens WHERE token_hash=? AND user=? AND purpose='verify'",args:[key,user.id]}
        ]);
        if(!changed(result[0]))return send(400,{error:'This link is invalid, expired, or belongs to a different account. Sign in to the account that requested it.'});
        return send(200,{ok:true,message:'Email verified.'});
      }
      if(url.pathname==='/api/logout'&&request.method==='POST'){
        await db.run('DELETE FROM sessions WHERE token=?',session.token);headers.append('Set-Cookie',cookie('session','',0));return send(200,{ok:true});
      }
      if(url.pathname==='/api/profile'&&request.method==='POST'){
        const displayName=String(body.displayName||'').trim();
        if(displayName.length<2||displayName.length>60||/[\u0000-\u001f]/.test(displayName))return send(400,{error:'Display name must be 2–60 characters'});
        await db.run('UPDATE users SET display_name=? WHERE id=?',displayName,user.id);
        return send(200,{displayName});
      }
      if(url.pathname==='/api/progress'&&request.method==='POST'){
        const records=body.attempts??body.progress??[];
        if(!Array.isArray(records)||records.length>500)return send(400,{error:'Invalid progress'});
        const completed=body.completed??JSON.parse(user.completed);
        if(!Array.isArray(completed)||completed.length>100||completed.some(x=>typeof x!=='string'||x.length>200))return send(400,{error:'Invalid lesson completion'});
        await writeAttempts(user,records);
        await db.run('UPDATE users SET completed=? WHERE id=?',JSON.stringify([...new Set(completed)]),user.id);
        return send(200,{ok:true,stats:await stats(user)});
      }
      if(url.pathname==='/api/history'){
        const before=Number(url.searchParams.get('before')||Number.MAX_SAFE_INTEGER),limit=Number(url.searchParams.get('limit')||30);
        if(!Number.isSafeInteger(before)||before<1||!Number.isInteger(limit)||limit<1||limit>100)return send(400,{error:'Invalid history cursor'});
        const rows=await db.all('SELECT sequence,body FROM attempts WHERE user=? AND sequence<? ORDER BY sequence DESC LIMIT ?',user.id,before,limit+1);
        const page=rows.slice(0,limit);return send(200,{items:page.map(r=>({...JSON.parse(r.body),sequence:r.sequence})),nextCursor:rows.length>limit?page.at(-1).sequence:null});
      }
      if(url.pathname==='/api/reports'&&request.method==='POST'){
        if(typeof body.id!=='string'||!/^[a-zA-Z0-9-]{16,100}$/.test(body.id)||!Array.isArray(body.answers)||body.answers.length>200||!Number.isSafeInteger(body.completedAt))return send(400,{error:'Invalid session report'});
        const answers=body.answers.map(row=>row.unanswered?{id:String(row.id||'').slice(0,100),unanswered:true,correct:false,at:body.completedAt}:cleanAttempt(row));
        if(answers.some(a=>!a))return send(400,{error:'Invalid report answers'});
        const report={id:body.id,mode:body.mode==='exam'?'exam':'practice',completedAt:body.completedAt,answers};
        await db.run('INSERT OR IGNORE INTO study_reports(user,report_id,completed_at,body) VALUES(?,?,?,?)',user.id,body.id,body.completedAt,JSON.stringify(report));return send(200,{ok:true});
      }
      if(url.pathname==='/api/reports'){
        const rows=await db.all('SELECT body FROM study_reports WHERE user=? ORDER BY sequence DESC LIMIT 100',user.id);
        return send(200,{items:rows.map(row=>JSON.parse(row.body))});
      }
      if(url.pathname==='/api/dashboard'){
        if(!await isOwner(user))return send(403,{error:'Owner access required'});
        const registered=await db.get('SELECT COUNT(*) n FROM users'),active=await db.get('SELECT COUNT(DISTINCT user) n FROM sessions WHERE seen>? AND expires>?',now-300000,now);
        return send(200,{registered:Number(registered.n),active:Number(active.n),guests:[...guests.values()].filter(seen=>seen>now-300000).length});
      }
      return send(404,{error:'Not found'});
    }catch(error){if(error.status)return send(error.status,{error:error.message});console.error('API failure:',error.name);return send(500,{error:'Server error. Please try again.'});}
  };
}
