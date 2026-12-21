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
export function createApi({db,secure=false,origin=null,questionSubjects=new Map(),allowLocalHost=true}){
  const guests=new Map();
  const cookie=(name,value,maxAge)=>`${name}=${value}; HttpOnly; SameSite=Strict; Path=/${maxAge===undefined?'':`; Max-Age=${maxAge}`}${secure?'; Secure':''}`;
  const isOwner=async user=>Boolean(user&&await db.get('SELECT user FROM owners WHERE user=?',user.id));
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
      if(['/api/register','/api/login'].includes(url.pathname)){
        if(request.method!=='POST')return send(405,{error:'POST required'});
        const email=String(body.email||'').trim().toLowerCase(),password=String(body.password||'');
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
            await db.run('UPDATE users SET salt=?,hash=?,password_version=? WHERE id=?',salt,updated,'scrypt-v2',account.id);
          }
        }
        if(guestToken)guests.delete(digest(guestToken));
        const value=randomBytes(32).toString('hex');
        await db.run('INSERT INTO sessions(token,user,expires,seen) VALUES(?,?,?,?)',digest(value),account.id,now+604800000,now);
        headers.append('Set-Cookie',cookie('session',value,604800));
        return send(200,{username:account.username});
      }
      if(url.pathname==='/api/me'){
        if(!user){
          for(const [key,seen]of guests)if(seen<now-300000)guests.delete(key);
          const value=guestToken&&/^[a-f0-9]{32}$/.test(guestToken)?guestToken:randomBytes(16).toString('hex');
          if(guests.size<10000)guests.set(digest(value),now);
          headers.append('Set-Cookie',cookie('guest',value));return send(200,null);
        }
        return send(200,{username:user.username,email:user.email,displayName:user.display_name||user.username,createdAt:user.created_at||null,emailVerified:false,progress:await recent(user),completed:JSON.parse(user.completed),owner:await isOwner(user),stats:await stats(user)});
      }
      if(url.pathname==='/api/health'){
        await db.get('SELECT COUNT(*) n FROM users');return send(200,{ok:true,storage:'persistent-database'});
      }
      if(!user)return send(401,{error:'Sign in first'});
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
