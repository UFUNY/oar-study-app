import assert from 'node:assert/strict';
const base='http://127.0.0.1:4173';
let cookie='';async function call(path,body){const r=await fetch(base+'/api/'+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',cookie},body:body?JSON.stringify(body):undefined});if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return [r.status,await r.json()];}
assert.equal((await fetch(base)).status,200);
assert.equal((await call('dashboard'))[0],401);
const suffix=Date.now();assert.equal((await call('register',{email:`test${suffix}@example.com`,username:`test${suffix}`,password:'test-password-long-123'}))[0],200);
assert.equal((await call('dashboard'))[0],403);
const progress=[{id:'q0',correct:true,at:Date.now()}];assert.equal((await call('progress',{progress}))[0],200);assert.deepEqual((await call('me'))[1].progress,progress);
await call('logout',{});assert.equal((await call('me'))[1],null);
assert.equal((await call('login',{email:`test${suffix}@example.com`,password:'incorrect-password'}))[0],401);
assert.equal((await call('login',{email:`test${suffix}@example.com`,password:'test-password-long-123'}))[0],200);assert.deepEqual((await call('me'))[1].progress,progress);await call('logout',{});
console.log('PASS: preview, registration, login, logout, saved progress, owner authorization. Test account retained in local database.');
