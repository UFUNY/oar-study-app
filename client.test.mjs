import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {questions,summarizePractice} from './public/questions.js';
import {curriculum} from './public/curriculum.js';
import {teaching} from './public/teaching.js';
import {selectPracticeQuestions} from './public/bank.js';

// Exercise the actual client controller with a minimal DOM boundary, not a browser substitute.
async function desk(signedIn=true,options={}){
 const nodes=new Map(),listeners={},storage=new Map(),saved=new Map(),reports=new Map(),alerts=[];
 const profile={username:'client_fixture',displayName:'Fixture',email:'fixture@example.test',progress:[],completed:[],owner:false,emailVerified:Boolean(options.verified)};
 let offline=false,loggedIn=signedIn,largestBatch=0;
 function node(selector){if(!nodes.has(selector))nodes.set(selector,{innerHTML:'',textContent:'',hidden:false,dataset:{},value:'',elements:{username:{},password:{}},classList:{toggle(){}},focus(){},setAttribute(){},removeAttribute(){},showModal(){this.open=true;},close(){this.open=false;}});return nodes.get(selector);}
 const document={querySelector:node,querySelectorAll:selector=>selector==='#retry'?[node('#retry')]:[],addEventListener:(type,fn)=>listeners[type]=fn};
 const location={pathname:signedIn?'/app':'/',hash:options.hash||''};
 const window={history:{replaceState(a,b,path){location.pathname=path;location.hash='';}}};
 const sessionStorage={getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)};
 async function fetch(path,init){
  if(offline)throw Error('Offline fixture');
  const body=init?.body?JSON.parse(init.body):null;
  let data={ok:true};
  if(path==='/api/me')data=loggedIn?{...profile,progress:[...saved.values()].slice(-500)}:null;
  if(path==='/api/auth-options')data={emailConfigured:Boolean(options.email)};
  if(path==='/api/request-password-reset')data={message:'Request accepted'};
  if(path==='/api/reset-password'){loggedIn=false;data={message:'Password updated'};}
  if(path==='/api/progress'){
   largestBatch=Math.max(largestBatch,body.attempts.length);
   if(body.attempts.length>500)return {ok:false,json:async()=>({error:'Invalid progress'})};
   body.attempts.forEach(row=>saved.set(row.eventId,row));profile.completed=body.completed;
   data.stats=summarizePractice([...saved.values()]);
  }
  if(path==='/api/reports'&&body)reports.set(body.id,body);
  if(path==='/api/logout')loggedIn=false;
  return {ok:true,json:async()=>data};
 }
 const source=(await readFile('public/app.js','utf8')).replace(/^import .*;\r?\n/gm,'');
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const controller=await new AsyncFunction('document','window','location','sessionStorage','fetch','setInterval','clearInterval','alert','questions','curriculum','teaching','selectPracticeQuestions','summarizePractice','FormData',source+'\nreturn {buildSession,answer,current,finish,save,signOut,openAuth,navigate,restoreOutbox,get state(){return {me,saveError,pendingAnswers,pendingReports,session,progress};}};')(document,window,location,sessionStorage,fetch,()=>1,()=>{},message=>alerts.push(message),questions,curriculum,teaching,selectPracticeQuestions,summarizePractice,class{constructor(form){return new Map(Object.entries(form.values));}});
 return {controller,nodes,node,saved,reports,storage,alerts,location,listeners,setOffline:value=>offline=value,get largestBatch(){return largestBatch;}};
}
test('marketing and account modes hide the desk and require username only during registration',async()=>{
 const d=await desk(false);assert.match(d.node('#content').innerHTML,/Create free account/);assert.equal(d.node('#app-nav').hidden,true);
 d.controller.openAuth('register');assert.equal(d.node('#authform').elements.username.required,true);assert.equal(d.node('#auth-submit').value,'register');
 d.controller.openAuth('login');assert.equal(d.node('#authform').elements.username.required,false);assert.equal(d.node('#username-label').hidden,true);
 d.controller.navigate('practice');assert.equal(d.location.pathname,'/');
});
test('client saves answers and full reports, defers exam feedback, and blocks logout until retry succeeds',async()=>{
 const d=await desk();d.controller.buildSession(false,questions.filter(q=>q.s===0),5,0);
 await d.controller.answer(d.controller.current().a);assert.equal(d.saved.size,1);assert.match(d.node('#content').innerHTML,/Worked solution/);assert.equal(d.node('#retry').hidden,true);
 d.controller.finish();await d.controller.save();assert.equal(d.reports.size,1);assert.equal([...d.reports.values()][0].answers.filter(a=>a.unanswered).length,4);
 d.controller.buildSession(true);d.setOffline(true);await d.controller.answer(d.controller.current().a);
 assert.match(d.node('#content').innerHTML,/Answer recorded and locked/);assert.doesNotMatch(d.node('#content').innerHTML,/<h2>Worked solution<\/h2>/);assert.equal(d.node('#retry').hidden,false);
 await d.controller.signOut();assert.ok(d.controller.state.me);assert.equal(d.alerts.length,1);assert.ok(d.storage.has('oar-outbox-client_fixture'));
 d.setOffline(false);await d.controller.save();assert.equal(d.saved.size,2);assert.equal(d.node('#retry').hidden,true);assert.equal(d.node('#global-status').hidden,true);
 await d.controller.signOut();assert.equal(d.controller.state.me,null);assert.equal(d.location.pathname,'/');assert.match(d.node('#content').innerHTML,/Create free account/);
});
test('a recovered large offline outbox is saved in bounded batches without losing answers',async()=>{
 const d=await desk();const rows=Array.from({length:620},(_,i)=>({eventId:crypto.randomUUID(),id:'q0',correct:false,at:Date.now()+i}));
 d.storage.set('oar-outbox-client_fixture',JSON.stringify({attempts:rows,reports:[],completed:[]}));d.controller.restoreOutbox();await d.controller.save();
 assert.equal(d.saved.size,620);assert.equal(d.largestBatch,250);assert.equal(d.controller.state.pendingAnswers.length,0);assert.equal(d.storage.has('oar-outbox-client_fixture'),false);
});
test('recovery screens report unavailable email honestly, scrub link fragments and validate password confirmation',async()=>{
 const unavailable=await desk(false);unavailable.controller.openAuth('recover');assert.match(unavailable.node('#content').innerHTML,/awaiting email-provider setup/);
 const d=await desk(false,{email:true,hash:'#reset='+'a'.repeat(64)});assert.equal(d.location.hash,'');assert.equal(d.location.pathname,'/account');assert.match(d.node('#content').innerHTML,/Choose a new password/);
 const form={id:'reset-form',values:{password:'synthetic-pass-123',confirmation:'does-not-match'},querySelector:()=>({disabled:false})};
 await d.listeners.submit({target:form,preventDefault(){}});assert.match(d.node('#reset-status').textContent,/do not match/);
 form.values.confirmation=form.values.password;await d.listeners.submit({target:form,preventDefault(){}});assert.match(d.node('#content').innerHTML,/Password updated/);assert.match(d.node('#content').innerHTML,/Sign in/);
 const verify=await desk(false,{email:true,hash:'#verify='+'b'.repeat(64)});assert.match(verify.node('#content').innerHTML,/Sign in to verify/);
 const malformed=await desk(false,{hash:'#reset=bad'});assert.match(malformed.node('#content').innerHTML,/link is incomplete/);
});
