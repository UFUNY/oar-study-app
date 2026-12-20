import assert from 'node:assert/strict';
const base=process.env.PREVIEW_URL||'http://127.0.0.1:4173';
for(const file of ['','app.js','questions.js','bank.js','extended.js','curriculum.js','teaching.js','style.css','gears.svg']){
  const response=await fetch(base+'/'+file);
  assert.equal(response.status,200,file);
  assert.ok((await response.text()).length>0,file);
}
console.log('PASS: preview and all frontend modules/artwork. No accounts created.');
