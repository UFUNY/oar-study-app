import {readFile,mkdir,writeFile,cp} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {questions} from '../public/questions.js';
const root=resolve(new URL('..',import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const source=await readFile(new URL('../backend/mail.mjs',import.meta.url),'utf8')+'\n'+await readFile(new URL('../backend/api.mjs',import.meta.url),'utf8');
const files=['index.html','app.js','style.css','theme.js','curriculum.js','questions.js','bank.js','extended.js','teaching.js','gears.svg'];
const assets=Object.fromEntries(await Promise.all(files.map(async name=>['/'+name,await readFile(new URL('../public/'+name,import.meta.url),'utf8')])));
const subjects=questions.map(question=>[question.id,question.s]);
const buildId=createHash('sha256').update(source).update(await readFile(new URL('./build.mjs',import.meta.url))).update(JSON.stringify(assets)).digest('hex').slice(0,12);
const worker=source+`\nconst buildId=${JSON.stringify(buildId)};\nconst assets=${JSON.stringify(assets)};\nconst questionSubjects=new Map(${JSON.stringify(subjects)});\n`+`
const apiCache=new WeakMap();
export default {
 async fetch(request,env,ctx){
  const url=new URL(request.url);
  if(url.pathname.startsWith('/api/')){
   if(!env.DB)return new Response(JSON.stringify({error:'Database is not configured'}),{status:503,headers:{'Content-Type':'application/json'}});
   // Some hosting updates preserve the DB binding identity. Never retain revoked
   // credentials or an old mail configuration just because that binding is unchanged.
   const config=[env.MAIL_PROVIDER,env.MAIL_API_KEY,env.MAIL_FROM,env.APP_ORIGIN,env.OWNER_PROVISION_DIGEST,env.OWNER_ACCOUNT_ID,env.OWNER_PROVISION_EMAIL,env.OWNER_PROVISION_EXPIRES,url.origin];
   const cached=apiCache.get(env.DB);let api=cached?.api;
   if(!cached||config.some((value,i)=>value!==cached.config[i])){
    const db={get:async(sql,...args)=>env.DB.prepare(sql).bind(...args).first(),all:async(sql,...args)=>(await env.DB.prepare(sql).bind(...args).all()).results,run:async(sql,...args)=>env.DB.prepare(sql).bind(...args).run(),batch:async queries=>env.DB.batch(queries.map(q=>env.DB.prepare(q.sql).bind(...q.args)))};
    const mailer=createMailer({provider:env.MAIL_PROVIDER,apiKey:env.MAIL_API_KEY,from:env.MAIL_FROM,appOrigin:env.APP_ORIGIN});
    const ownerBootstrap=env.OWNER_PROVISION_DIGEST?{digest:env.OWNER_PROVISION_DIGEST,userId:env.OWNER_ACCOUNT_ID,email:env.OWNER_PROVISION_EMAIL,expires:Number(env.OWNER_PROVISION_EXPIRES)}:null;
    api=createApi({db,secure:true,origin:url.origin,questionSubjects,allowLocalHost:false,mailer,ownerBootstrap,buildId});apiCache.set(env.DB,{api,config});
   }
   if(Math.random()<.01&&ctx?.waitUntil)ctx.waitUntil(env.DB.batch([env.DB.prepare('DELETE FROM sessions WHERE expires<?').bind(Date.now()),env.DB.prepare('DELETE FROM auth_limits WHERE expires<?').bind(Date.now()),env.DB.prepare('DELETE FROM account_tokens WHERE expires<?').bind(Date.now())]));
   return api(request,{ip:request.headers.get('CF-Connecting-IP')||'unknown',waitUntil:promise=>ctx.waitUntil(promise)});
  }
  const path=['/','/app','/account'].includes(url.pathname)?'/index.html':url.pathname;
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
  const body=assets[path];if(body===undefined)return new Response('Not found',{status:404});
  const ext=path.split('.').at(-1),types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',svg:'image/svg+xml'};
  return new Response(request.method==='HEAD'?null:body,{headers:{'Content-Type':types[ext]||'text/plain','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Strict-Transport-Security':'max-age=31536000','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"}});
 }
};
`;
await mkdir(new URL('../dist/server/',import.meta.url),{recursive:true});
await mkdir(new URL('../dist/.openai/',import.meta.url),{recursive:true});
await writeFile(new URL('../dist/server/index.js',import.meta.url),worker);
await cp(new URL('../.openai/hosting.json',import.meta.url),new URL('../dist/.openai/hosting.json',import.meta.url));
const module=await import('data:text/javascript;base64,'+Buffer.from(worker).toString('base64'));
if(typeof module.default?.fetch!=='function')throw Error('Worker must export fetch');
console.log('Built dependency-free Worker '+buildId+' with '+files.length+' assets and persistent DB API.');
