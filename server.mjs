import http from 'node:http';
import {randomBytes,scryptSync,timingSafeEqual,createHash} from 'node:crypto';
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
await mkdir('.data',{recursive:true});
const db=new DatabaseSync('.data/app.sqlite'); db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE,username TEXT UNIQUE,salt TEXT,hash TEXT,progress TEXT DEFAULT \'[]\'); CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user TEXT,expires INTEGER,seen INTEGER);');
const production=process.env.NODE_ENV==='production', port=Number(process.env.PORT||3000);
const digest=t=>createHash('sha256').update(t).digest('hex');
const limits=new Map();
const server=http.createServer(async(req,res)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self'; script-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");res.setHeader('Cache-Control','no-store');
const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data));};
try{const url=new URL(req.url,'http://localhost');
if(!url.pathname.startsWith('/api/')){const file={'/':'index.html','/app.js':'app.js','/style.css':'style.css'}[url.pathname];if(!file)return send(404,{error:'Not found'});res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');return res.end(await readFile('public/'+file));}
if(req.method==='POST' && (req.headers['sec-fetch-site']==='cross-site'||(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)))return send(403,{error:'Origin rejected'});
const token=(req.headers.cookie||'').match(/(?:^|; )session=([^;]+)/)?.[1];const session=token&&db.prepare('SELECT * FROM sessions WHERE token=? AND expires>?').get(digest(token),Date.now());const user=session&&db.prepare('SELECT * FROM users WHERE id=?').get(session.user);if(session)db.prepare('UPDATE sessions SET seen=? WHERE token=?').run(Date.now(),session.token);
let body={};if(req.method==='POST'){let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>50000)return send(413,{error:'Request too large'});}try{body=JSON.parse(raw||'{}');}catch{return send(400,{error:'Invalid JSON'});}}
if(['/api/register','/api/login'].includes(url.pathname)){const key=req.socket.remoteAddress;const now=Date.now();let bucket=limits.get(key);if(!bucket||bucket.until<now){bucket={count:0,until:now+900000};limits.set(key,bucket);}if(++bucket.count>30)return send(429,{error:'Too many attempts. Try again in 15 minutes.'});if(req.method!=='POST')return send(405,{error:'POST required'});
const email=String(body.email||'').trim().toLowerCase(), password=String(body.password||'');let account;
if(url.pathname.endsWith('register')){const username=String(body.username||'').trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||! /^[a-zA-Z0-9_]{3,24}$/.test(username)||password.length<12||password.length>128)return send(400,{error:'Use a valid email, a 3–24 character username (letters, numbers, underscores), and a 12–128 character password.'});const salt=randomBytes(16).toString('hex');try{db.prepare('INSERT INTO users(id,email,username,salt,hash) VALUES(?,?,?,?,?)').run(randomBytes(16).toString('hex'),email,username,salt,scryptSync(password,salt,64).toString('hex'));}catch{return send(409,{error:'Email or username unavailable'});}account=db.prepare('SELECT * FROM users WHERE email=?').get(email);
}else{account=db.prepare('SELECT * FROM users WHERE email=?').get(email);const hash=scryptSync(password.slice(0,128),account?.salt||'dummy-salt',64);if(!account||!timingSafeEqual(hash,Buffer.from(account.hash,'hex')))return send(401,{error:'Invalid email or password'});}
const value=randomBytes(32).toString('hex');db.prepare('INSERT INTO sessions VALUES(?,?,?,?)').run(digest(value),account.id,Date.now()+604800000,Date.now());res.setHeader('Set-Cookie',`session=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800${production?'; Secure':''}`);return send(200,{username:account.username});}
if(url.pathname==='/api/me')return send(200,user?{username:user.username,progress:JSON.parse(user.progress),owner:user.email===process.env.OWNER_EMAIL?.toLowerCase()}:null);
if(!user)return send(401,{error:'Sign in first'});
if(url.pathname==='/api/logout'&&req.method==='POST'){db.prepare('DELETE FROM sessions WHERE token=?').run(session.token);res.setHeader('Set-Cookie','session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return send(200,{ok:true});}
if(url.pathname==='/api/progress'&&req.method==='POST'){if(!Array.isArray(body.progress)||body.progress.length>500||body.progress.some(x=>typeof x.id!=='string'||typeof x.correct!=='boolean'||!Number.isFinite(x.at)))return send(400,{error:'Invalid progress'});db.prepare('UPDATE users SET progress=? WHERE id=?').run(JSON.stringify(body.progress),user.id);return send(200,{ok:true});}
if(url.pathname==='/api/dashboard'){if(user.email!==process.env.OWNER_EMAIL?.toLowerCase())return send(403,{error:'Owner access required'});return send(200,{registered:db.prepare('SELECT count(*) n FROM users').get().n,active:db.prepare('SELECT count(DISTINCT user) n FROM sessions WHERE seen>? AND expires>?').get(Date.now()-300000,Date.now()).n});}send(404,{error:'Not found'});
}catch(e){console.error(e.message);send(500,{error:'Server error'});}});
server.listen(port,'127.0.0.1',()=>console.log(`OAR Study: http://localhost:${port}`));
