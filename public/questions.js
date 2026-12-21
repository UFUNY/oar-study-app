import {extended} from './extended.js';
import {generated, expanded, supplemental} from './bank.js';
import {extraQuestions} from './curriculum.js';
export let questions=[];function add(s,q,options,a,e){questions.push({id:'q'+questions.length,s,q,options,a,e});}
for(let n=2;n<=9;n++){add(0,`Solve the linear equation: ${n}x + ${n} = ${n*6}`,['4','5','6','7'],1,`Subtract ${n} from both sides, then divide by ${n}: x = 5.`);add(0,`A vehicle travels ${n*30} miles in 3 hours. Its average speed is:`,[`${n*10} mph`,`${n*30} mph`,`${n*90} mph`,`${n*5} mph`],0,`Convert the rate using speed = distance / time: ${n*30} miles / 3 hours = ${n*10} mph. Check: ${n*10} × 3 = ${n*30} miles.`);add(2,`An ideal lever balances a ${n*20} N load 1 m from its pivot. What effort is needed 4 m from the pivot?`,[`${n*20} N`,`${n*10} N`,`${n*5} N`,`${n*80} N`],2,`Balance torques: effort × 4 m = ${n*20} N × 1 m. Divide by 4 m: effort = ${n*5} N. The longer effort arm reduces the force by a factor of four.`);}
add(0,'A bag has 3 red and 5 blue balls. Probability of drawing red?',['3/5','3/8','5/8','1/3'],1,'There are 8 equally likely balls, of which 3 are red.');add(0,'A right triangle has legs 6 and 8. Its hypotenuse is:',['10','14','48','7'],0,'Apply the Pythagorean theorem to the two perpendicular legs: c² = 6² + 8² = 36 + 64 = 100. Take the positive square root: c = 10. A length must be positive.');add(0,'A $120 item is discounted 25%. Final price?',['$30','$95','$90','$100'],2,'25% of 120 is 30. Subtract 30 from 120.');
add(2,'Two gears mesh directly. Gear A turns clockwise. Gear B turns:',['Clockwise','Counterclockwise','It does not move','Direction cannot be known'],1,'Directly meshed external gears rotate in opposite directions.');add(2,'An ideal pulley has four supporting rope segments. Effort to lift 200 N?',['800 N','200 N','100 N','50 N'],3,'Ideal mechanical advantage is 4; effort = 200/4 = 50 N.');add(2,'A 12 V source powers a 4 Ω resistor. Current?',['3 A','48 A','8 A','0.33 A'],0,'Use Ohm’s law V = IR. Divide voltage by resistance: I = 12 V / 4 Ω = 3 A. Check that 3 A × 4 Ω returns the 12 V supply.');add(2,'The same force acts over half the area. Pressure:',['Halves','Doubles','Stays constant','Becomes zero'],1,'Pressure is force divided by area. Halving the denominator doubles pressure.');
const passages=[['A harbor introduced appointment slots for deliveries. Average waiting time fell the following month. Fuel prices also declined during that period.','Which conclusion is supported?',['Appointments alone caused the decline.','Waiting time fell after slots were introduced.','Fuel prices determine waiting time.','All deliveries arrived on time.'],1,'The sequence is stated; causation and universal claims are not established.'],['All inspection teams submit a report. Some reports recommend repairs. The passage does not identify which teams recommended repairs.','Which statement must be true?',['Every team recommended repairs.','No team recommended repairs.','Each inspection team submits a report.','Most teams recommended repairs.'],2,'The first sentence directly supports this statement. Some does not imply all or most.'],['A pump performed reliably in cool water. Engineers recommended additional testing before using it in warmer water.','Why did engineers recommend more testing?',['The pump had failed.','Performance in warmer water was not yet established.','Warm water always damages pumps.','Testing is unnecessary.'],1,'The recommendation reflects an evidence gap; the passage does not report failure.'],['The library extended its evening hours during examinations. Evening visits increased, while morning visits remained unchanged.','What is the main finding?',['All students prefer evenings.','Morning attendance fell.','Evening visits increased during the extended schedule.','Longer hours improved exam scores.'],2,'Only the increase in evening visits is reported. Exam outcomes are not discussed.']];passages.forEach(x=>add(1,x[0]+'\n\n'+x[1],x[2],x[3],x[4]));
extraQuestions.forEach(q=>add(...q));


questions.push(...generated);

questions.push(...extended);

questions.push(...expanded);

questions.push(...supplemental);

// Subject performance uses the same recent-answer window retained by the server.
// It is learning feedback, not an official or predicted OAR score.
export function summarizePractice(records, bank = questions) {
  const index = new Map(bank.map(question => [question.id, question.s]));
  const subjects = [0,1,2].map(subject => ({subject,attempts:0,unassisted:0,assisted:0,correct:0,accuracy:null}));
  for (const record of records.slice(-500)) {
    if (!record || typeof record.correct !== 'boolean') continue;
    const subject = index.get(record.id);
    if (!Number.isInteger(subject) || subject < 0 || subject > 2) continue;
    const row = subjects[subject];
    row.attempts++;
    if (record.assisted === true) row.assisted++;
    else {
      row.unassisted++;
      if (record.correct) row.correct++;
    }
  }
  for (const row of subjects) if (row.unassisted) row.accuracy = Math.round(row.correct/row.unassisted*100);
  const total = subjects.reduce((sum,row) => ({attempts:sum.attempts+row.attempts,unassisted:sum.unassisted+row.unassisted,assisted:sum.assisted+row.assisted,correct:sum.correct+row.correct}),{attempts:0,unassisted:0,assisted:0,correct:0});
  return {...total,accuracy:total.unassisted?Math.round(total.correct/total.unassisted*100):null,subjects};
}
