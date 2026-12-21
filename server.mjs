import http from 'node:http';
import {Readable} from 'node:stream';
import {readFile} from 'node:fs/promises';
import {createApi} from './backend/api.mjs';
import {openDatabase} from './backend/node-db.mjs';
import {createMailer} from './backend/mail.mjs';
import {questions} from './public/questions.js';
const production=process.env.NODE_ENV==='production';
let origin=null;
if(production){try{const value=new URL(process.env.APP_ORIGIN);if(value.protocol!=='https:'||value.origin!==process.env.APP_ORIGIN)throw Error();origin=value.origin;}catch{throw Error('Production requires APP_ORIGIN with HTTPS and no path or trailing slash.');}}
const port=Number(process.env.PORT||3000),host=process.env.HOST||'127.0.0.1';
if(!['127.0.0.1','0.0.0.0'].includes(host))throw Error('HOST must be 127.0.0.1 or explicitly 0.0.0.0 for a hosted container.');
const questionSubjects=new Map(questions.map(q=>[q.id,q.s]));
const db=await openDatabase(process.env.DATA_DIR||'.data',questionSubjects);
const api=createApi({db,secure:production,origin,questionSubjects,allowLocalHost:!production,mailer:createMailer({provider:process.env.MAIL_PROVIDER,apiKey:process.env.MAIL_API_KEY,from:process.env.MAIL_FROM,appOrigin:process.env.APP_ORIGIN})});
const files={'/':'index.html','/app':'index.html','/account':'index.html','/app.js':'app.js','/style.css':'style.css','/theme.js':'theme.js','/curriculum.js':'curriculum.js','/questions.js':'questions.js','/extended.js':'extended.js','/teaching.js':'teaching.js','/bank.js':'bank.js','/gears.svg':'gears.svg'};
const types={js:'text/javascript; charset=utf-8',html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',svg:'image/svg+xml'};
const headers={'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",'Cache-Control':'no-store','Referrer-Policy':'same-origin'};
const server=http.createServer({maxHeaderSize:16384,requestTimeout:30000},async(req,res)=>{
  try{
    const url=new URL(req.url,'http://'+req.headers.host);
    if(!production&&!['localhost','127.0.0.1','[::1]'].includes(url.hostname)){res.writeHead(403,headers);return res.end('Invalid host');}
    if(url.pathname.startsWith('/api/')){
      const requestHeaders=new Headers();for(const [key,value]of Object.entries(req.headers))if(value!==undefined)requestHeaders.set(key,Array.isArray(value)?value.join(', '):value);
      const request=new Request(url,{method:req.method,headers:requestHeaders,...(['GET','HEAD'].includes(req.method)?{}:{body:Readable.toWeb(req),duplex:'half'})});
      const response=await api(request,{ip:req.socket.remoteAddress,waitUntil:promise=>promise.catch(()=>{})});
      res.statusCode=response.status;for(const [key,value]of response.headers)if(key!=='set-cookie')res.setHeader(key,value);
      const cookies=response.headers.getSetCookie();if(cookies.length)res.setHeader('Set-Cookie',cookies);
      return res.end(Buffer.from(await response.arrayBuffer()));
    }
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,headers);return res.end('Method not allowed');}
    const file=files[url.pathname];if(!file){res.writeHead(404,headers);return res.end('Not found');}
    const body=await readFile(new URL('./public/'+file,import.meta.url));
    res.writeHead(200,{...headers,'Content-Type':types[file.split('.').at(-1)]});res.end(req.method==='HEAD'?undefined:body);
  }catch(error){console.error('HTTP failure:',error.name);if(!res.headersSent)res.writeHead(500,headers);res.end('Server error');}
});
setInterval(()=>{db.run('DELETE FROM sessions WHERE expires<?',Date.now()).catch(()=>{});db.run('DELETE FROM auth_limits WHERE expires<?',Date.now()).catch(()=>{});db.run('DELETE FROM account_tokens WHERE expires<?',Date.now()).catch(()=>{});},60000).unref();
server.listen(port,host,()=>console.log(`OAR Study: http://${host}:${port}`));
