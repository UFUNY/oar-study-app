// Operator helper: the raw one-time key stays in this process, never in argv or a file.
import {randomBytes,createHash} from 'node:crypto';
const origin=process.env.SITE_ORIGIN;
if(!origin||new URL(origin).protocol!=='https:'||new URL(origin).origin!==origin)throw Error('Set SITE_ORIGIN to the exact HTTPS site origin.');
const key=randomBytes(32).toString('hex'),expires=Date.now()+600000;
console.log(JSON.stringify({digest:createHash('sha256').update(key).digest('hex'),expires}));
console.error('Configure the temporary owner settings and deploy. Then type provision to continue. The raw key is never displayed.');
const command=await new Promise((resolve,reject)=>{
 let value='';const terminal=process.stdin.isTTY;
 const timeout=setTimeout(()=>finish(Error('Owner setup expired. Remove temporary hosted settings.')),600000);
 const finish=error=>{clearTimeout(timeout);process.stdin.off('data',receive);process.stdin.off('end',ended);if(terminal)process.stdin.setRawMode(false);process.stdin.pause();error?reject(error):resolve(value.trim());};
 const receive=chunk=>{value+=chunk;if(value.includes('\u0003'))finish(Error('Owner setup cancelled'));else if(/[\r\n]/.test(value))finish();};
 const ended=()=>finish(Error('No provisioning command received'));
 if(terminal)process.stdin.setRawMode(true);process.stdin.setEncoding('utf8');process.stdin.on('data',receive);process.stdin.once('end',ended);process.stdin.resume();
});
if(command!=='provision'||Date.now()>=expires)throw Error('Owner provisioning was not confirmed before expiry.');
const response=await fetch(origin+'/api/operator/provision-owner',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,username:process.env.OWNER_USERNAME||'site_owner'}),signal:AbortSignal.timeout(30000)});
const result=await response.json();
console.log(JSON.stringify({status:response.status,...result}));
if(!response.ok)process.exitCode=1;
console.error('Remove OWNER_PROVISION_DIGEST, OWNER_ACCOUNT_ID, OWNER_PROVISION_EMAIL and OWNER_PROVISION_EXPIRES, then redeploy.');
