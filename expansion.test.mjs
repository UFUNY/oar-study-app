import {test} from 'node:test';
import assert from 'node:assert/strict';
import {expanded, expansionSummary, selectPracticeQuestions} from './public/bank.js';
import {questions} from './public/questions.js';
const expected = ({family,mode,a,b,c,d}) => {
  const values = {
    'order-v2':[a+b*c,(a+b)*c,c], 'signed-v2':[b-a,b-a,a*b-c],
    'fractions-v2':[(a+c)/b,a/c,a/c], 'percent-v2':[20*a*(1-.05*d),20*a,5*d],
    'ratio-v2':[a*c,a*c,a*(b+c)], 'linear-v2':[a,a+c,a],
    'exponents-v2':[a**3,a,2**(d+2)+a], 'roots-v2':[a+b,a,a*b],
    'right-triangle-v2':[5*a,4*a,6*a*a], 'travel-v2':[5*a,5*a*b,b],
    'combined-work-v2':[1/(1/a+1/b),1/(1/a-1/(a+b)),a],
    'rectangle-v2':[2*(a+2*b),a+b,a], 'triangle-v2':[a*b,b,a],
    'angles-v2':[120-a-b,160-3*a,80-a], 'data-v2':[a+b,a+b,a+2*b],
    'probability-v2':[a/(a+b),(a/(a+b))*((a-1)/(a+b-1)),.5/(2*a)],
    'volume-v2':[a*b*c,c,a**3], 'units-v2':[a*60+b,(a*60+b)/60,a*100+b],
    'mixture-v2':[a*b/2,25,a+b], 'systems-v2':[a,b,a],
    'force-v2':[a*b,b,a], 'weight-v2':[10*a,a,5*a], 'torque-v2':[10*a*b,10*a,b],
    'lever-v2':[20*a*b/(b+c),b,4*b], 'pulley-v2':[60*a/(d+2),5*a*(d+2),b*(d+2)],
    'gear-v2':[5*a*b,10*a*c,20*c], 'work-v2':[5*a*b,5*a,b],
    'power-v2':[20*a,20*a*b,b], 'pressure-v2':[20*a/b,b,20*a*b],
    'hydraulic-v2':[10*a*c,10*a,b*c], 'gas-v2':[50*a,100*a,2*b],
    'ohm-v2':[a,a*b,b], 'series-v2':[a+b+c,a,c],
    'parallel-v2':[a,1/(1/(2*a)+1/(2*b)),6*a/b+6*a/c],
    'buoyancy-v2':[10*a,a,10*a], 'flow-v2':[2*a,a,b]
  };
  assert.ok(values[family],`Missing independent evaluator: ${family}`);
  return values[family][mode];
};

test('2,160 new numerical variations have independently calculated keys and correct displayed rounding',()=>{
  const rows=expanded.filter(q=>q.verification);
  assert.equal(rows.length,2160);
  const families=new Map();
  for(const q of rows){
    const answer=expected(q.verification);
    assert.ok(Number.isFinite(answer),q.id);
    assert.ok(Math.abs(answer-q.value)<1e-7,`${q.id}: ${answer} vs ${q.value}`);
    assert.equal(parseFloat(q.options[q.a]),Number(answer.toFixed(q.precision)),q.id);
    assert.ok(q.e.includes(q.options[q.a]),q.id);
    if(q.s===2)assert.ok(answer>0,q.id);
    if(q.verification.family==='probability-v2')assert.ok(answer>0&&answer<=1,q.id);
    if(q.verification.family==='angles-v2')assert.ok(answer>0&&answer<180,q.id);
    if(!families.has(q.family))families.set(q.family,new Set());
    families.get(q.family).add(q.verification.mode);
  }
  assert.equal(families.size,36);
  for(const modes of families.values())assert.equal(modes.size,3);
});

test('600 reading variations have paragraph context, explanations, stable families and nonempty counterexamples',()=>{
  const rows=expanded.filter(q=>q.s===1);
  assert.equal(rows.length,600);
  const familyCounts=new Map();
  for(const q of rows){
    assert.ok(q.q.split(/\s+/).length>=90,q.id);
    assert.ok(q.e.includes(q.options[q.a]),q.id);
    assert.ok(q.e.length>130,q.id);
    assert.ok(q.readingModel?.kind,q.id);
    const supported={
      implication:/completed the records course\.$/,
      contrapositive:/^The backup system was not running\.$/,
      'some-all':/^Some members of the .* team completed the briefing course\.$/,
      'causal-limit':/^The queue fell while several relevant conditions changed\.$/,
      'comparison-gap':/^Which method had lower total cost\.$/,
      'sample-scope':/^Every item in the checked group met the standard\.$/,
      purpose:/^Compare alternatives and recommend testing before choosing\.$/,
      conjunction:/^Its form was complete and a reviewer checked it\.$/,
      definition:/^The item is classified as late\.$/,
      sequence:/^Draft, then review meeting, then pilot\.$/,
      'generalization-gap':/^The reported trial does not establish timing performance on busy shifts\.$/,
      counterexample:/^Every recorded item met the timing target\.$/
    };
    assert.match(q.options[q.a],supported[q.readingModel.kind],q.id);
    if(q.readingModel.kind==='counterexample'){
      assert.ok(q.readingModel.met>q.readingModel.total/2);
      assert.ok(q.readingModel.met<q.readingModel.total);
    }
    familyCounts.set(q.family,(familyCounts.get(q.family)||0)+1);
  }
  assert.equal(familyCounts.size,12);
  for(const count of familyCounts.values())assert.equal(count,50);
});

test('conditional reading models entail only the supported logical conclusion',()=>{
  const booleans=[false,true];
  const worlds=booleans.flatMap(p=>booleans.map(q=>({p,q})));
  assert.ok(worlds.filter(w=>(!w.p||w.q)&&w.p).every(w=>w.q));
  assert.ok(worlds.filter(w=>(!w.p||w.q)&&!w.q).every(w=>!w.p));
  const readyWorlds=booleans.flatMap(ready=>booleans.flatMap(complete=>booleans.map(reviewed=>({ready,complete,reviewed}))));
  assert.ok(readyWorlds.filter(w=>(!w.ready||(w.complete&&w.reviewed))&&w.ready).every(w=>w.complete&&w.reviewed));
  // Exhaust all two-person memberships: some team members are mentors, all mentors took the course.
  for(let bits=0;bits<64;bits++){
    const people=[0,1].map(i=>({team:Boolean(bits&(1<<(i*3))),mentor:Boolean(bits&(1<<(i*3+1))),course:Boolean(bits&(1<<(i*3+2)))}));
    if(people.some(p=>p.team&&p.mentor)&&people.every(p=>!p.mentor||p.course))assert.ok(people.some(p=>p.team&&p.course));
  }
});

test('new answer locations vary, expansion counts reconcile, and old progress IDs remain available',()=>{
  assert.equal(expanded.length,2760);
  assert.equal(expansionSummary.numericalVariants+expansionSummary.readingVariants,expanded.length);
  const positions=[0,0,0,0];for(const q of expanded)positions[q.a]++;
  for(const count of positions)assert.ok(count>expanded.length*.2&&count<expanded.length*.3);
  for(const id of ['q0','q63','bank-order-1','reading-0-Necessary conditions','passage-marsh-0','diagram-lever'])assert.ok(questions.some(q=>q.id===id),id);
});

test('mixed sessions balance available subjects and do not repeat question IDs',()=>{
  const copy=questions.map(q=>q.id);
  const selected=selectPracticeQuestions(questions,30,()=>.37);
  assert.equal(selected.length,30);
  assert.equal(new Set(selected.map(q=>q.id)).size,30);
  assert.deepEqual([0,1,2].map(s=>selected.filter(q=>q.s===s).length),[10,10,10]);
  assert.deepEqual(questions.map(q=>q.id),copy);
});

test('single-subject sessions rotate question families; empty and short filters work',()=>{
  const rows=expanded.filter(q=>q.s===0);
  const selected=selectPracticeQuestions(rows,20,()=>.37);
  assert.equal(new Set(selected.map(q=>q.family)).size,20);
  assert.deepEqual(selectPracticeQuestions([],10),[]);
  assert.equal(selectPracticeQuestions(rows.slice(0,2),10).length,2);
});
import {supplemental} from './public/bank.js';
import {curriculum} from './public/curriculum.js';
import {teaching} from './public/teaching.js';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

test('360 supplemental algebra, geometry, data and physics answers match independent calculations',()=>{
  assert.equal(supplemental.length,360);
  const counts=new Map();
  for(const q of supplemental){
    const {family,mode,a,b,c,d}=q.verification;
    const evaluations={
      'inequality-supp':[a,a,a], 'quadratic-supp':[Math.max(a,b),Math.min(a,b),a],
      'factoring-supp':[a+b,a*b,2*a], 'circle-supp':[a*a,2*a,a],
      'surface-supp':[2*(a*b+a*c+b*c),6*a*a,2*a*(a+b)],
      'table-supp':[4*(a+b),4*(a+b)/3,a],
      'polynomial-supp':[2*a*a-b*a+c,-a*a,a],
      'compound-supp':[20*a*1.1*.9,20*a*(1-d*.05)*(1+d*.05),a*b*c],
      'scaled-units-supp':[a*10000,a,a*1000],
      'momentum-supp':[a*b,b,a*c/(a+b)], 'friction-supp':[10*a*d,15*a,d/10],
      'heat-supp':[400*a*b,b,a*b/10], 'incline-supp':[100*c/b,100*a*c,100/(d+1)],
      'switch-supp':[0,12*c/a,12*c/a+12*c/b], 'balance-supp':[b*c/(a+b),b+c,25*a]
    };
    assert.ok(evaluations[family],family);
    const answer=evaluations[family][mode];
    assert.ok(Math.abs(q.value-answer)<1e-7,q.id);
    assert.equal(parseFloat(q.options[q.a]),Number(answer.toFixed(q.precision)),q.id);
    if(q.table){assert.equal(q.table.rows.length,3);assert.equal(q.table.headers.length,2);}
    counts.set(family,(counts.get(family)||0)+1);
  }
  assert.equal(counts.size,15);for(const count of counts.values())assert.equal(count,24);
});

test('26 guides align with teaching sequences and include supporting topic gaps',()=>{
  assert.equal(curriculum.length,26);assert.equal(teaching.length,26);
  assert.equal(new Set(curriculum.map(l=>l.title)).size,26);
  for(let i=0;i<curriculum.length;i++){
    assert.ok(curriculum[i].body.length>100);
    assert.equal(teaching[i].steps.length,3);
    assert.equal(teaching[i].examples.length,2);
    assert.ok(curriculum[i].example.length>40);
  }
});

test('practice shows correct/wrong answers distinctly while exam grading stays deferred',()=>{
  const source=readFileSync(new URL('./public/app.js',import.meta.url),'utf8');
  const pureFunction=source.slice(source.indexOf('function answerPresentation('),source.indexOf('function showQuestion('));
  const present=runInNewContext(`(${pureFunction})`);
  const q={a:2};
  assert.equal(present(q,null,2,false).className,'');
  const wrong={choice:0,correct:false,assisted:false};
  assert.equal(present(q,wrong,0,false).className,'answer-incorrect');
  assert.equal(present(q,wrong,2,false).className,'answer-correct');
  assert.match(present(q,wrong,0,false).label,/incorrect/);
  const right={choice:2,correct:true,assisted:false};
  assert.equal(present(q,right,2,false).className,'answer-correct');
  assert.equal(present(q,wrong,0,true).className,'answer-recorded');
  assert.equal(present(q,wrong,2,true).className,'');
  assert.equal(present(q,right,2,true).className,'answer-recorded');
  assert.match(present(q,{choice:null,assisted:true},2,false).label,/revealed/);
});
