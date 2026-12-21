import {test} from 'node:test';
import assert from 'node:assert/strict';
import {summarizePractice} from './public/questions.js';
const bank=[{id:'math',s:0},{id:'reading',s:1},{id:'mechanical',s:2}];
test('home chart reports no accuracy for untouched subjects',()=>{
  const data=summarizePractice([],bank);
  assert.equal(data.accuracy,null);assert.equal(data.attempts,0);
  assert.deepEqual(data.subjects.map(s=>s.accuracy),[null,null,null]);
});
test('home chart excludes assisted reviews and weights overall accuracy by attempts',()=>{
  const records=[{id:'math',correct:true},{id:'math',correct:false},{id:'math',correct:false,assisted:true},...Array.from({length:4},()=>({id:'reading',correct:true})),{id:'mechanical',correct:false,assisted:true}];
  const data=summarizePractice(records,bank);
  assert.equal(data.attempts,8);assert.equal(data.unassisted,6);assert.equal(data.correct,5);assert.equal(data.assisted,2);assert.equal(data.accuracy,83);
  assert.deepEqual(data.subjects.map(s=>s.accuracy),[50,100,null]);
  assert.equal(data.subjects[2].assisted,1);
});
test('zero correct answers means zero accuracy, unlike missing data',()=>{
  const data=summarizePractice([{id:'math',correct:false}],bank);
  assert.equal(data.subjects[0].accuracy,0);assert.equal(data.subjects[1].accuracy,null);
});
test('chart uses latest 500 answers, skips unavailable questions, and does not mutate the record',()=>{
  const records=[{id:'math',correct:true},...Array.from({length:500},()=>({id:'reading',correct:false}))];
  const copy=structuredClone(records);const data=summarizePractice(records,bank);
  assert.equal(data.attempts,500);assert.equal(data.subjects[0].attempts,0);assert.equal(data.accuracy,0);assert.deepEqual(records,copy);
  assert.equal(summarizePractice([{id:'archived',correct:true},null,{id:'math',correct:'yes'}],bank).attempts,0);
});
