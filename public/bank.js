// Original parameterized exercises. Families are disclosed, not represented as unique exam items.
export const generated=[];
function item(s,topic,q,value,unit,solution,family,inputs){const answer=String(value)+unit;let values=[value,value+1,value+3,value*2+7];const opts=[...new Set(values.map(v=>String(v)+unit))];while(opts.length<4)opts.push(String(value+opts.length+11)+unit);const rotation=generated.length%4;for(let i=0;i<rotation;i++)opts.push(opts.shift());generated.push({id:`bank-${family}-${inputs[0]}`,s,topic,q,options:opts,a:opts.indexOf(answer),e:solution,family,inputs,value});}
for(let k=1;k<=8;k++){
let n=k+2;
item(0,'Arithmetic',`Evaluate ${n} + 4 × ${n+1}.`,n+4*(n+1),'',`Multiply first: 4 × ${n+1} = ${4*(n+1)}. Add ${n} to obtain ${n+4*(n+1)}.`,'order',[k,n]);
item(0,'Fractions',`What is 1/${n} + 2/${n}, expressed as a decimal? Round to three decimal places.`,Number((3/n).toFixed(3)),'',`With equal denominators, add numerators: 1/${n} + 2/${n} = 3/${n}. Divide 3 by ${n} and round: ${Number((3/n).toFixed(3))}.`,'fraction',[k,n]);
item(0,'Percentages',`A $${n*20} tool is discounted 15%. What is its sale price?`,n*17,' dollars',`The discount is 0.15 × ${n*20} = ${n*3}. Subtract it: ${n*20} − ${n*3} = ${n*17} dollars.`,'discount',[k,n]);
item(0,'Ratios',`A class has instructors and students in ratio 2:5. There are ${n*7} people. How many students?`,n*5,'',`The whole has 2 + 5 = 7 parts. One part is ${n*7}/7 = ${n}. Students occupy 5 parts: 5 × ${n} = ${n*5}.`,'ratio',[k,n]);
item(0,'Algebra',`Solve 3(x − ${n}) = ${n*6}.`,n*3,'',`Divide by 3: x − ${n} = ${n*2}. Add ${n}: x = ${n*3}. Substitution gives 3(${n*3} − ${n}) = ${n*6}.`,'linear',[k,n]);
item(0,'Exponents',`Evaluate 2^${k} × 2².`,2**(k+2),'',`For the same base, add exponents: 2^(${k} + 2) = 2^${k+2} = ${2**(k+2)}.`,'power',[k,n]);
item(0,'Roots',`What is the nonnegative square root of ${n*n}?`,n,'',`A square root asks which nonnegative number multiplied by itself produces ${n*n}. Since ${n} × ${n} = ${n*n}, the principal root is ${n}.`,'root',[k,n]);
item(0,'Distance & time',`A vehicle covers ${n*45} miles in 90 minutes. What is its average speed?`,n*30,' mph',`90 minutes is 90/60 = 1.5 hours. Speed = distance/time = ${n*45}/1.5 = ${n*30} mph.`,'speed',[k,n]);
item(0,'Combined work',`Two identical pumps each fill a tank in ${n*2} hours. How long do both pumps take together?`,n,' hours',`Each rate is 1/${n*2} tank/hour. Combined rate is 2/${n*2} = 1/${n}. One tank therefore takes ${n} hours.`,'work',[k,n]);
item(0,'Geometry',`A triangle has base ${n*2} cm and perpendicular height 7 cm. What is its area?`,n*7,' cm²',`Area = base × height / 2 = ${n*2} × 7 / 2 = ${n*7} cm². The perpendicular height is required.`,'triangle',[k,n]);
item(0,'Geometry',`A rectangle is ${n+4} m long and ${n} m wide. What is its perimeter?`,4*n+8,' m',`Add all four sides: 2(length + width) = 2(${n+4} + ${n}) = ${4*n+8} m.`,'perimeter',[k,n]);
item(0,'Angles',`Two angles of a triangle are ${n*5}° and 50°. What is the third angle?`,130-n*5,' degrees',`The interior angles sum to 180°. Subtract the known angles: 180 − ${n*5} − 50 = ${130-n*5}°.`,'angle',[k,n]);
item(0,'Data analysis',`Find the mean of ${n}, ${n+2}, ${n+4}, ${n+6}.`,n+3,'',`Add the values: ${4*n+12}. Divide by the count 4: ${4*n+12}/4 = ${n+3}.`,'mean',[k,n]);
item(0,'Probability',`A bag contains ${n} red and ${n*3} blue balls. What percentage of equally likely single draws are red?`,25,'%',`Total balls = ${n} + ${n*3} = ${n*4}. Red probability = ${n}/${n*4} = 1/4 = 25%.`,'probability',[k,n]);
item(0,'Volume',`A rectangular container measures ${n} cm × 3 cm × 4 cm. What is its volume?`,n*12,' cm³',`Volume = length × width × height = ${n} × 3 × 4 = ${n*12} cubic centimeters.`,'volume',[k,n]);
item(0,'Unit conversion',`Convert ${n*3} hours to minutes.`,n*180,' minutes',`There are 60 minutes in one hour. Multiply ${n*3} by 60 to obtain ${n*180} minutes.`,'units',[k,n]);
item(2,'Forces',`A ${n} kg cart has a net horizontal force of ${n*4} N. What is its acceleration?`,4,' m/s²',`Newton’s second law: F = ma. Divide the net force by mass: ${n*4}/${n} = 4 m/s².`,'force',[k,n]);
item(2,'Torque',`A perpendicular ${n*10} N force acts ${n} m from a pivot. What torque does it produce?`,n*n*10,' N·m',`Torque = force × perpendicular arm = ${n*10} × ${n} = ${n*n*10} N·m.`,'torque',[k,n]);
item(2,'Levers',`A balanced ideal lever supports ${n*60} N at 1 m from its pivot. Effort acts at 3 m. Required effort?`,n*20,' N',`Equal opposing moments require effort × 3 = ${n*60} × 1. Effort = ${n*60}/3 = ${n*20} N.`,'lever',[k,n]);
item(2,'Pulleys',`An ideal moving load of ${n*80} N is supported by four vertical rope segments with equal tension. What tension is needed?`,n*20,' N',`The four supporting tensions sum to the load: 4T = ${n*80}. Therefore T = ${n*20} N. Friction and rope weight are neglected.`,'pulley',[k,n]);
item(2,'Gears',`A 12-tooth driver rotates at ${n*90} rpm and meshes with a 36-tooth gear. What is the driven speed magnitude?`,n*30,' rpm',`Tooth count × rotation rate is equal: driven speed = ${n*90} × 12/36 = ${n*30} rpm. External gears rotate in opposite directions.`,'gear',[k,n]);
item(2,'Work',`A constant ${n*5} N force moves a crate 4 m in the force direction. How much work does this force do?`,n*20,' J',`Work = force × distance along the force = ${n*5} × 4 = ${n*20} joules.`,'energy',[k,n]);
item(2,'Power',`A motor does ${n*150} J of work in 5 s. What is its average power?`,n*30,' W',`Power = work/time = ${n*150}/5 = ${n*30} watts.`,'power-mech',[k,n]);
item(2,'Hydraulics',`An ideal hydraulic piston has area 2 cm² and an applied force of ${n*10} N. The output piston area is 8 cm². Output force?`,n*40,' N',`Equal transmitted pressure gives F₂ = F₁ A₂/A₁ = ${n*10} × 8/2 = ${n*40} N. The force increases by 4 while output travel decreases.`,'hydraulic',[k,n]);
item(2,'Gases',`An ideal gas at ${n*100} kPa occupies 6 L. At constant temperature it expands to 12 L. New absolute pressure?`,n*50,' kPa',`Boyle’s law: P₁V₁ = P₂V₂. P₂ = ${n*100} × 6/12 = ${n*50} kPa. Doubling volume halves pressure.`,'gas',[k,n]);
item(2,'Electricity',`A ${n*6} V supply is connected across a 6 Ω resistor. Current?`,n,' A',`Ohm’s law: I = V/R = ${n*6}/6 = ${n} amperes.`,'current',[k,n]);
item(2,'Series circuits',`Two resistors, ${n} Ω and ${n+4} Ω, are connected in series. Equivalent resistance?`,n*2+4,' Ω',`Series resistances add: ${n} + ${n+4} = ${n*2+4} Ω. The same current passes through both.`,'series',[k,n]);
item(2,'Buoyancy',`A stationary floating object displaces ${n*2} kg of water. Use g = 10 m/s². What is the object's weight?`,n*20,' N',`Displaced water weighs mass × g = ${n*2} × 10 = ${n*20} N. At floating equilibrium, buoyancy balances the object’s weight.`,'buoyancy',[k,n]);
}
const sites=['a harbor maintenance unit','a coastal weather station','a logistics center','a research vessel','a training school','a rescue coordination office','a warehouse team','a water-testing laboratory'];
function reading(k,topic,text,prompt,choices,a,e){generated.push({id:`reading-${k}-${topic}`,s:1,topic,q:text+'\n\n'+prompt,options:choices,a,e,family:topic,inputs:[k]});}
sites.forEach((site,k)=>{
const name=['Ada','Ben','Cora','Devin','Eli','Farah','Gus','Hana'][k];
reading(k,'Necessary conditions',`At ${site}, only staff who have completed safety training may operate the hoist. ${name} operated the hoist in compliance with this rule. The report says nothing about other duties.`,`Which conclusion follows?`,[`${name} completed safety training.`,`Everyone with safety training operates the hoist.`,`${name} teaches the safety course.`,`${name} operates the hoist every day.`],0,'Compliant operation requires safety training, so this operator has completed it. Training does not imply operation, teaching, or a daily schedule.');
reading(k,'Causal limits',`At ${site}, average processing time fell after a new checklist was introduced. Staffing also increased that week. The review did not separate the effects of these changes.`,`Which statement is best supported?`,['The checklist alone caused the improvement.','Increasing staff always reduces processing time.','Processing time fell, but the report does not isolate the cause.','The checklist had no effect.'],2,'The passage reports an observed change but names two simultaneous changes and no causal separation. Neither sole causation nor no effect is established.');
reading(k,'Quantifiers',`At ${site}, every inspected storage unit had a seal. Some storage units were not inspected. The report does not describe their seals.`,`What must be true?`,['Every unit had a seal.','No uninspected unit had a seal.','At least one inspected unit lacked a seal.','Any inspected unit had a seal.'],3,'The universal statement concerns inspected units only. It supports a seal on any inspected unit but tells us nothing about uninspected units.');
reading(k,'Comparison',`At ${site}, method A used less fuel per trip than method B, but method B completed trips sooner. No cost was assigned to staff time, and total operating costs were not calculated.`,`What cannot be determined from this passage?`,['Which method used less fuel per trip','Which method completed trips sooner','Which method had lower total operating cost','Whether the methods differed in fuel use'],2,'Fuel and trip duration are explicitly compared. Without costs or a full cost calculation, lower total operating cost cannot be determined.');
reading(k,'Author purpose',`A report for ${site} describes two scheduling systems, explains how each assigns shifts, and lists advantages and disadvantages of both. It ends by calling for a trial before any system is selected.`,`The report primarily:`,['Announces a permanent selection','Compares alternatives before a decision','Argues that both systems are illegal','Describes a completed trial'],1,'The report compares mechanisms and tradeoffs, then requests a trial. It neither selects a system nor reports a completed trial or legal violation.');
reading(k,'Contrapositive',`At ${site}, whenever the backup pump runs, the status light is on. During the observation the status light was off. Assume the stated rule held during the observation.`,`What follows?`,['The backup pump was running.','The backup pump was not running.','The status light was broken.','The pump never runs.'],1,'If pump running implies light on, light off implies pump not running at that time. No malfunction or claim about all times follows.');
reading(k,'Evidence gap',`At ${site}, a sensor was accurate in fresh water during a small trial. The team recommended testing it in salt water before coastal deployment. No salt-water results were provided.`,`Which conclusion is supported?`,['The sensor is inaccurate in salt water.','Salt water always damages sensors.','The trial proves accuracy in all water.','Salt-water performance remains unestablished by this report.'],3,'Fresh-water results do not establish salt-water performance. The recommendation addresses an evidence gap rather than a demonstrated failure.');
reading(k,'Scope of conclusion',`At ${site}, some trainees requested a morning review session. Every requested morning review session was scheduled. The passage does not state whether any trainee attended.`,`Which statement must be true?`,['All trainees attended a review.','At least one requested morning review session was scheduled.','Morning sessions improved scores.','No evening sessions were scheduled.'],1,'Some requests exist, and all requested sessions were scheduled, so at least one requested session was scheduled. Attendance, scores and evenings are unspecified.');
});

// Expansion v2: stable IDs and multiple unknowns within each learning family.
// These are original practice variations, not a calibrated or official test bank.
export const expanded = [];
const rounded = (value, precision = 3) => Number(value.toFixed(precision));
function placeChoices(id, correct, wrong) {
  const choices = [correct, ...wrong.filter(x => x !== correct)];
  const unique = [...new Set(choices)].slice(0, 4);
  if (unique.length !== 4) throw new Error(`Four distinct options required: ${id}`);
  const position = [...id].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 0) % 4;
  unique.splice(0, 1);
  unique.splice(position, 0, correct);
  return { options: unique, a: position };
}
function numeric(subject, family, variant, topic, prompt, value, unit, explanation, p, wrong = []) {
  const id = `v2-${subject}-${family}-${variant}`;
  const precision = unit === ' dollars' ? 2 : 3;
  const format = n => String(rounded(n, precision)) + unit;
  const correct = format(value);
  const candidates = [...wrong, value * 2, value / 2, value + 1, value - 1, value + 3, value + 7, -value].filter(Number.isFinite).map(format);
  const choices = placeChoices(id, correct, candidates);
  const rounding = Number.isInteger(value) ? '' : ` Round to ${precision === 2 ? 'two' : 'three'} decimal places.`;
  expanded.push({id, s: subject, family: `v2-${family}`, topic, q: prompt + rounding, ...choices,
    e: `${explanation}\nAnswer: ${correct}.${rounding ? ' ' + rounding.trim() : ''}`, value, precision,
    variation: ['Direct calculation', 'Rearranged problem', 'Transfer practice'][p.mode], verification: {family, ...p}});
}
for (let v = 0; v < 60; v++) {
  const mode = v % 3, a = 2 + Math.floor(v / 3), b = 2 + (v * 7) % 9, c = 3 + (v * 11) % 8, d = 1 + v % 5;
  const p = {mode, a, b, c, d};
  const add = (family, topic, prompt, answer, unit, solution, wrong) => numeric(0, family, v, topic, prompt, answer, unit, solution, p, wrong);
  if (mode === 0) add('order-v2','Arithmetic',`Evaluate ${a} + ${b} × ${c}.`,a+b*c,'',`Multiplication comes before addition. First ${b} × ${c} = ${b*c}. Then add ${a}: ${a} + ${b*c} = ${a+b*c}.`,[(a+b)*c]);
  if (mode === 1) add('order-v2','Arithmetic',`Evaluate (${a} + ${b}) × ${c}.`,(a+b)*c,'',`Parentheses come first: ${a} + ${b} = ${a+b}. Multiply that entire result by ${c}: ${a+b} × ${c} = ${(a+b)*c}.`,[a+b*c]);
  if (mode === 2) add('order-v2','Arithmetic',`Evaluate ${a*b+c} − ${a} × ${b}.`,c,'',`Perform the multiplication first: ${a} × ${b} = ${a*b}. Subtract from ${a*b+c}: the result is ${c}.`,[(a*b+c-a)*b]);
  if (mode === 0) add('signed-v2','Signed arithmetic',`Evaluate −${a} + ${b}.`,b-a,'',`Combine a negative and a positive by comparing their magnitudes. Starting at −${a}, move ${b} units right to reach ${b-a}.`,[a+b,a-b]);
  if (mode === 1) add('signed-v2','Signed arithmetic',`Evaluate −${a} − (−${b}).`,b-a,'',`Subtracting a negative adds its opposite: −${a} − (−${b}) = −${a} + ${b} = ${b-a}.`,[-a-b,a+b]);
  if (mode === 2) add('signed-v2','Signed arithmetic',`Evaluate (−${a})(−${b}) − ${c}.`,a*b-c,'',`Two negative factors multiply to a positive: (−${a})(−${b}) = ${a*b}. Subtract ${c}: ${a*b-c}.`,[-a*b-c,a*b+c]);
  if (mode === 0) add('fractions-v2','Fractions',`Compute ${a}/${b} + ${c}/${b}. Give a decimal answer.`,(a+c)/b,'',`The denominators match. Add the numerators: (${a} + ${c})/${b} = ${a+c}/${b}. Divide the numerator by ${b} to express the result as a decimal.`,[(a+c)/(2*b)]);
  if (mode === 1) add('fractions-v2','Fractions',`Compute ${a}/${b} × ${b}/${c}. Give a decimal answer.`,a/c,'',`Multiply numerators and denominators: (${a} × ${b})/(${b} × ${c}). Cancel the nonzero common factor ${b}, leaving ${a}/${c}.`,[(a+b)/(b+c)]);
  if (mode === 2) add('fractions-v2','Fractions',`Compute (${a}/${b}) ÷ (${c}/${b}). Give a decimal answer.`,a/c,'',`Division by ${c}/${b} means multiplication by its reciprocal ${b}/${c}. Thus (${a}/${b})(${b}/${c}) = ${a}/${c}.`,[a*c/(b*b),c/a]);
  const price = a*20, rate = d*5, sale = price*(1-rate/100);
  if (mode === 0) add('percent-v2','Percentages',`A $${price} equipment case is discounted ${rate}%. What is the sale price?`,sale,' dollars',`Discount = ${price} × ${rate}/100 = ${price*rate/100}. Sale price = original minus discount = ${price} − ${price*rate/100}.`,[price*rate/100,price*(1+rate/100)]);
  if (mode === 1) add('percent-v2','Percentages',`After a ${rate}% discount, an equipment case costs $${rounded(sale,2)}. What was its original price?`,price,' dollars',`Let P be the original price. The remaining fraction is ${1-rate/100}, so ${1-rate/100}P = ${rounded(sale,2)}. Divide the sale price by ${1-rate/100} to recover P.`,[sale*(1+rate/100)]);
  if (mode === 2) add('percent-v2','Percentages',`A fee increases from $${price} to $${price+a*d}. What is the percentage increase?`,d*5,'%',`The increase is ${a*d}. Divide by the original ${price}, not the final amount, and multiply by 100: ${a*d}/${price} × 100 = ${d*5}%.`,[100*a*d/(price+a*d)]);
  if (mode === 0) add('ratio-v2','Ratios',`A workshop has supervisors and trainees in ratio ${b}:${c}. There are ${a*(b+c)} people. How many are trainees?`,a*c,'',`There are ${b+c} ratio parts. Each represents ${a*(b+c)}/${b+c} = ${a} people. Trainees occupy ${c} parts, giving ${a*c}.`,[a*b]);
  if (mode === 1) add('ratio-v2','Ratios',`A mixture uses concentrate and water in ratio ${b}:${c}. If it contains ${a*b} L of concentrate, how much water does it contain?`,a*c,' L',`The ${b} concentrate parts total ${a*b} L, so each part is ${a} L. Water occupies ${c} parts: ${c} × ${a} = ${a*c} L.`,[a*(b+c)]);
  if (mode === 2) add('ratio-v2','Ratios',`Two groups are in ratio ${b}:${c}. The first has ${a*b} members. How many members are there altogether?`,a*(b+c),'',`The first ${b} parts represent ${a*b} members; each part is ${a}. The whole has ${b+c} parts, so its size is ${a*(b+c)}.`,[a*c]);
  if (mode === 0) add('linear-v2','Algebra',`Solve ${b}x + ${c} = ${a*b+c}.`,a,'',`Subtract ${c} from both sides: ${b}x = ${a*b}. Divide by ${b}: x = ${a}. Substitution restores the stated total.`,[(a*b+c)/b]);
  if (mode === 1) add('linear-v2','Algebra',`Solve ${b}(x − ${c}) = ${a*b}.`,a+c,'',`Divide both sides by ${b}: x − ${c} = ${a}. Add ${c}: x = ${a+c}. The factor applies to the entire parenthesis.`,[a-c]);
  if (mode === 2) add('linear-v2','Algebra',`Solve ${b+1}x + ${c} = ${b}x + ${a+c}.`,a,'',`Subtract ${b}x from both sides: x + ${c} = ${a+c}. Subtract ${c} to isolate x = ${a}.`,[a+c]);
  const exp = 2 + d;
  if (mode === 0) add('exponents-v2','Exponents',`Evaluate ${a}² × ${a}.`,a**3,'',`Multiplying the same base adds exponents: ${a}² × ${a}¹ = ${a}³ = ${a**3}.`,[a**2+a,a**2*2]);
  if (mode === 1) add('exponents-v2','Exponents',`Evaluate ${a}³ ÷ ${a}².`,a,'',`Divide powers with the same nonzero base by subtracting exponents: ${a}^(3 − 2) = ${a}.`,[1,a**5]);
  if (mode === 2) add('exponents-v2','Exponents',`Evaluate 2^${exp} + ${a}.`,2**exp+a,'',`Evaluate the power first: 2^${exp} = ${2**exp}. Then add ${a} to obtain ${2**exp+a}. An exponent is not ordinary multiplication.`,[2*exp+a]);
  if (mode === 0) add('roots-v2','Roots',`Evaluate √${a*a} + ${b}.`,a+b,'',`The principal square root of ${a*a} is ${a}. Then ${a} + ${b} = ${a+b}. The radical covers only ${a*a}.`,[Math.sqrt(a*a+b)]);
  if (mode === 1) add('roots-v2','Roots',`The nonnegative number x satisfies x² = ${a*a}. Find x.`,a,'',`The equation has algebraic roots ${a} and −${a}, but the stated nonnegative condition selects ${a}. Check ${a} × ${a} = ${a*a}.`,[-a,a*a]);
  if (mode === 2) add('roots-v2','Roots',`Evaluate √(${a*a} × ${b*b}).`,a*b,'',`The product inside the radical is (${a} × ${b})². The nonnegative square root is ${a*b}. You may also take the positive roots separately and multiply.`,[a+b,a*a*b*b]);
  if (mode === 0) add('right-triangle-v2','Geometry',`A right triangle has legs ${3*a} cm and ${4*a} cm. Find the hypotenuse.`,5*a,' cm',`Pythagoras gives c² = (${3*a})² + (${4*a})² = ${25*a*a}. Its positive square root is ${5*a} cm, the longest side.`,[7*a]);
  if (mode === 1) add('right-triangle-v2','Geometry',`A right triangle has hypotenuse ${5*a} m and one leg ${3*a} m. Find the other leg.`,4*a,' m',`Subtract the known leg's square from the hypotenuse's square: b² = ${25*a*a} − ${9*a*a} = ${16*a*a}. Thus b = ${4*a} m.`,[2*a]);
  if (mode === 2) add('right-triangle-v2','Geometry',`A right triangle has perpendicular legs ${3*a} m and ${4*a} m. Find its area.`,6*a*a,' m²',`The legs are perpendicular, so they can serve as base and height. Area = (${3*a} × ${4*a})/2 = ${6*a*a} m².`,[12*a*a]);
  if (mode === 0) add('travel-v2','Distance & time',`A vehicle covers ${a*b*5} miles in ${b} hours. Find its average speed.`,a*5,' mph',`Speed = total distance/total time = ${a*b*5}/${b} = ${a*5} mph. Use the entire elapsed time.`,[a*b*5*b]);
  if (mode === 1) add('travel-v2','Distance & time',`A van travels steadily at ${a*5} mph for ${b} hours. How far does it travel?`,a*b*5,' miles',`Distance = speed × time = ${a*5} × ${b} = ${a*b*5} miles. Hours cancel the per-hour unit.`,[a*5/b]);
  if (mode === 2) add('travel-v2','Distance & time',`A boat covers ${a*b*5} miles at a steady ${a*5} mph. How long does the trip take?`,b,' hours',`Time = distance/speed = ${a*b*5}/${a*5} = ${b} hours. Multiplying speed by this time recovers the distance.`,[a*b*5*a*5]);
  if (mode === 0) add('combined-work-v2','Combined work',`One pump fills a tank in ${a} hours; another fills it in ${b} hours. Both work at constant rates. How long together?`,a*b/(a+b),' hours',`Add task rates: 1/${a} + 1/${b} = ${a+b}/${a*b} tank/hour. Invert that combined rate to obtain ${a*b}/${a+b} hours.`,[a+b,(a+b)/2]);
  if (mode === 1) add('combined-work-v2','Combined work',`An inlet fills a tank in ${a} hours. A drain empties the same tank in ${a+b} hours. How long to fill it with both open?`,a*(a+b)/b,' hours',`Subtract the drain rate: 1/${a} − 1/${a+b} = ${b}/${a*(a+b)} tank/hour. The reciprocal is the filling time. The drain makes filling slower.`,[a*(a+b)/(2*a+b)]);
  if (mode === 2) add('combined-work-v2','Combined work',`${b} identical machines each complete a job in ${a*b} hours alone. How long for all of them together?`,a,' hours',`Each machine completes 1/${a*b} job/hour. Multiply by ${b} to get 1/${a} job/hour. One job therefore takes ${a} hours.`,[a*b*b]);
  if (mode === 0) add('rectangle-v2','Geometry',`A rectangle has length ${a+b} cm and width ${b} cm. Find its perimeter.`,2*(a+2*b),' cm',`Perimeter is twice the sum of length and width: 2(${a+b} + ${b}) = ${2*(a+2*b)} cm.`,[(a+b)*b]);
  if (mode === 1) add('rectangle-v2','Geometry',`A rectangle has perimeter ${2*(a+2*b)} m and width ${b} m. Find its length.`,a+b,' m',`Half the perimeter is length + width = ${a+2*b}. Subtract width ${b} to obtain length ${a+b} m.`,[2*(a+2*b)-b]);
  if (mode === 2) add('rectangle-v2','Geometry',`A rectangle has area ${a*b} cm² and width ${b} cm. Find its length.`,a,' cm',`Area = length × width. Divide ${a*b} cm² by ${b} cm to get ${a} cm. A length uses linear units.`,[a*b*b]);
  if (mode === 0) add('triangle-v2','Geometry',`A triangle has base ${2*a} m and perpendicular height ${b} m. Find its area.`,a*b,' m²',`Area = base × perpendicular height / 2 = ${2*a} × ${b}/2 = ${a*b} m².`,[2*a*b]);
  if (mode === 1) add('triangle-v2','Geometry',`A triangle has area ${a*b} cm² and base ${2*a} cm. Find its perpendicular height.`,b,' cm',`Rearrange A = bh/2 to h = 2A/b. Thus h = 2(${a*b})/${2*a} = ${b} cm.`,[b/2]);
  if (mode === 2) add('triangle-v2','Geometry',`A triangle has area ${a*b} m² and perpendicular height ${2*b} m. Find its base.`,a,' m',`Rearrange A = bh/2 to b = 2A/h. Substitute: 2(${a*b})/${2*b} = ${a} m.`,[a/2]);
  if (mode === 0) add('angles-v2','Angles',`A triangle has angles ${a+20}° and ${b+40}°. Find the third angle.`,120-a-b,' degrees',`Triangle angles total 180°. Subtract ${a+20}° and ${b+40}°: 180 − ${a+20} − ${b+40} = ${120-a-b}°.`,[60-a-b]);
  if (mode === 1) add('angles-v2','Angles',`Two adjacent angles form a straight line. One is ${a*3+20}°. Find the other.`,160-3*a,' degrees',`A straight angle totals 180°. The other angle is 180 − ${a*3+20} = ${160-3*a}°.`,[360-(a*3+20)]);
  if (mode === 2) add('angles-v2','Angles',`A right triangle has one acute angle of ${a+10}°. Find its other acute angle.`,80-a,' degrees',`The right angle uses 90° of the triangle's 180°. The two acute angles total 90°, so the other is 90 − ${a+10} = ${80-a}°.`,[170-a]);
  if (mode === 0) add('data-v2','Data analysis',`Find the mean of ${a}, ${a+b}, and ${a+2*b}.`,a+b,'',`Their sum is ${3*a+3*b}. Divide by the count 3: mean = ${a+b}. The values are equally spaced about this center.`,[3*a+3*b]);
  if (mode === 1) add('data-v2','Data analysis',`Four scores have mean ${a+b}. Three are ${a}, ${a+b}, and ${a+2*b}. Find the fourth.`,a+b,'',`A mean of ${a+b} across four scores requires sum ${4*(a+b)}. The three stated scores total ${3*(a+b)}. Subtract to find the missing ${a+b}.`,[4*(a+b)-a]);
  if (mode === 2) add('data-v2','Data analysis',`Find the median of ${a+3*b}, ${a}, ${a+2*b}, ${a+b}, and ${a+4*b}.`,a+2*b,'',`Sort the five values: ${a}, ${a+b}, ${a+2*b}, ${a+3*b}, ${a+4*b}. The median is the third value, ${a+2*b}; it is not the unsorted middle by position.`,[a+3*b]);
  if (mode === 0) add('probability-v2','Probability',`A bag has ${a} red and ${b} blue balls. What is the probability of one red draw? Give a decimal.`,a/(a+b),'',`There are ${a+b} equally likely balls and ${a} favorable red outcomes. Probability = ${a}/${a+b}.`,[a/b]);
  if (mode === 1) add('probability-v2','Probability',`A bag has ${a} red and ${b} blue balls. What is the probability of two red draws without replacement? Give a decimal.`,a*(a-1)/((a+b)*(a+b-1)),'',`First red probability is ${a}/${a+b}. Without replacement, the next red probability is ${a-1}/${a+b-1}. Multiply the two fractions.`,[(a/(a+b))**2]);
  if (mode === 2) add('probability-v2','Probability',`A fair coin and a fair ${a*2}-sided numbered die are independent. What is the probability of heads and the die showing 1? Give a decimal.`,1/(4*a),'',`Heads has probability 1/2, and one specified die face has probability 1/${a*2}. Independence permits multiplication: (1/2)(1/${a*2}) = 1/${a*4}.`,[1/(a*2)]);
  if (mode === 0) add('volume-v2','Volume',`A rectangular box measures ${a} cm × ${b} cm × ${c} cm. Find its volume.`,a*b*c,' cm³',`Multiply all three perpendicular dimensions: ${a} × ${b} × ${c} = ${a*b*c} cm³. Volume has cubic units.`,[2*(a+b+c)]);
  if (mode === 1) add('volume-v2','Volume',`A rectangular tank has volume ${a*b*c} m³, length ${a} m, and width ${b} m. Find its height.`,c,' m',`From V = lwh, solve h = V/(lw). Substitute ${a*b*c}/(${a} × ${b}) = ${c} m.`,[a*b*c/(a+b)]);
  if (mode === 2) add('volume-v2','Volume',`A cube has edge length ${a} cm. What is its volume?`,a**3,' cm³',`For a cube all three dimensions equal ${a}. Volume = ${a} × ${a} × ${a} = ${a**3} cm³.`,[a*a,6*a*a]);
  if (mode === 0) add('units-v2','Unit conversion',`Convert ${a} hours and ${b} minutes to minutes.`,a*60+b,' minutes',`Convert hours first: ${a} × 60 = ${a*60} minutes. Add the remaining ${b} minutes to obtain ${a*60+b}.`,[a+b]);
  if (mode === 1) add('units-v2','Unit conversion',`Convert ${a*60+b} minutes to hours as a decimal.`,a+b/60,' hours',`Divide total minutes by 60. The ${a*60} minutes give ${a} full hours; the remaining ${b} minutes give ${b}/60 hour.`,[a+b/100]);
  if (mode === 2) add('units-v2','Unit conversion',`Convert ${a} meters and ${b} centimeters to centimeters.`,a*100+b,' cm',`Each meter contains 100 cm. Thus ${a} m = ${a*100} cm, and adding ${b} cm gives ${a*100+b} cm.`,[a*10+b]);
  if (mode === 0) add('mixture-v2','Mixtures & proportions',`A solution has volume ${a*10} L and is ${b*5}% concentrate by volume. How much concentrate is present?`,a*b/2,' L',`Concentrate volume = total volume × concentration fraction = ${a*10} × ${b*5}/100 = ${a*b/2} L.`,[a*10*b*5]);
  if (mode === 1) add('mixture-v2','Mixtures & proportions',`${a} batches of ${b} L of pure concentrate are diluted to a total volume of ${a*b*4} L. What percentage is concentrate?`,25,'%',`The concentrate is ${a*b} of ${a*b*4} total liters. Fraction = 1/4; multiply by 100 to obtain 25%. Water added is not the same as total final volume.`,[75]);
  if (mode === 2) add('mixture-v2','Mixtures & proportions',`A mixture has ${a} L of concentrate and ${b} L of water. How much more water is needed so concentrate is half its current fraction?`,a+b,' L',`With concentrate unchanged, halving its fraction requires doubling the total volume. The current total is ${a+b} L, so add another ${a+b} L of water.`,[a,b]);
  if (mode === 0) add('systems-v2','Algebra',`Solve for x: x + y = ${a+b}, and x − y = ${a-b}.`,a,'',`Add the equations to cancel y: 2x = ${2*a}. Divide by 2 to obtain x = ${a}. Then y = ${b} satisfies both equations.`,[2*a]);
  if (mode === 1) add('systems-v2','Algebra',`Solve for y: x + y = ${a+b}, and x − y = ${a-b}.`,b,'',`Subtract the second equation from the first: 2y = ${2*b}. Divide by 2 to get y = ${b}. The corresponding x is ${a}.`,[-b]);
  if (mode === 2) add('systems-v2','Algebra',`Two identical adult tickets and one child ticket cost $${2*a+b}. One adult ticket and one child ticket cost $${a+b}. Find the adult ticket price.`,a,' dollars',`Subtract the one-adult total from the two-adult total. The identical child-ticket costs cancel: ${2*a+b} − ${a+b} = ${a}.`,[b,a+b]);
}
for (let v = 0; v < 60; v++) {
  const mode = v % 3, a = 2 + Math.floor(v / 3), b = 2 + (v * 7) % 9, c = 3 + (v * 11) % 8, d = 1 + v % 5;
  const p = {mode, a, b, c, d};
  const add = (family, topic, prompt, answer, unit, solution, wrong) => numeric(2, family, v, topic, prompt, answer, unit, solution, p, wrong);
  if (mode === 0) add('force-v2','Forces',`A ${a} kg cart accelerates at ${b} m/s². What net horizontal force acts on it?`,a*b,' N',`Use Newton's second law F = ma. Multiply ${a} kg by ${b} m/s² to obtain ${a*b} N of net force.`,[a/b]);
  if (mode === 1) add('force-v2','Forces',`A ${a} kg cart has net horizontal force ${a*b} N. Find its acceleration.`,b,' m/s²',`Rearrange F = ma to a = F/m. Divide ${a*b} N by ${a} kg to obtain ${b} m/s². Use net force, after opposing forces are combined.`,[a*a*b]);
  if (mode === 2) add('force-v2','Forces',`A cart accelerates at ${b} m/s² under a net force of ${a*b} N. Find its mass.`,a,' kg',`Rearrange F = ma to m = F/a. Substitute ${a*b}/${b} = ${a} kg. Mass is not the same quantity as weight.`,[a*b*b]);
  if (mode === 0) add('weight-v2','Mass & weight',`An object has mass ${a} kg. Use g = 10 m/s². Find its weight.`,a*10,' N',`Weight is gravitational force W = mg. Multiply ${a} kg by 10 m/s² to obtain ${a*10} N downward.`,[a]);
  if (mode === 1) add('weight-v2','Mass & weight',`An object weighs ${a*10} N where g = 10 m/s². Find its mass.`,a,' kg',`From W = mg, m = W/g. Divide ${a*10} N by 10 m/s² to obtain ${a} kg.`,[a*100]);
  if (mode === 2) add('weight-v2','Mass & weight',`A ${a} kg object moves from a location with g = 10 m/s² to one with g = 5 m/s². What is its new weight?`,a*5,' N',`Its mass remains ${a} kg. New weight = mass × new g = ${a} × 5 = ${a*5} N. Changing gravity changes weight, not mass.`,[a*10,a]);
  if (mode === 0) add('torque-v2','Torque',`A perpendicular ${a*10} N force acts ${b} m from a pivot. Find its torque magnitude.`,a*b*10,' N·m',`Torque = force × perpendicular moment arm = ${a*10} × ${b} = ${a*b*10} N·m.`,[a*10/b]);
  if (mode === 1) add('torque-v2','Torque',`A perpendicular force produces ${a*b*10} N·m of torque at a ${b} m arm. Find the force.`,a*10,' N',`Rearrange torque = force × arm. Force = ${a*b*10}/${b} = ${a*10} N. The stated arm is perpendicular to the force.`,[a*b*b*10]);
  if (mode === 2) add('torque-v2','Torque',`A perpendicular ${a*10} N force produces torque ${a*b*10} N·m. Find the moment-arm length.`,b,' m',`The perpendicular arm is torque/force = ${a*b*10}/${a*10} = ${b} m. Check by multiplying force and arm.`,[a*a*b*100]);
  if (mode === 0) add('lever-v2','Levers',`An ideal balanced lever has a ${a*20} N load ${b} m from its pivot. Effort acts ${b+c} m away on the other side. Find the effort.`,a*20*b/(b+c),' N',`Balance opposing moments: effort × ${b+c} = ${a*20} × ${b}. Divide the load moment by the effort arm. Because that arm is longer, effort is smaller than the load.`,[a*20*(b+c)/b]);
  if (mode === 1) add('lever-v2','Levers',`A balanced lever has a ${a*20} N load and ${a*10} N effort. The effort arm is ${2*b} m. Find the load arm.`,b,' m',`Equal moments require ${a*20} × load arm = ${a*10} × ${2*b}. Dividing by ${a*20} gives ${b} m.`,[4*b]);
  if (mode === 2) add('lever-v2','Levers',`A balanced ideal lever holds ${a*20} N at a ${b} m load arm. An effort of ${a*5} N acts on the opposite side. Find the effort arm.`,4*b,' m',`Effort arm = load × load arm / effort = (${a*20} × ${b})/${a*5} = ${4*b} m. The smaller effort requires a longer arm.`,[b/4]);
  const segments = d+2;
  if (mode === 0) add('pulley-v2','Pulleys',`An ideal pulley supports a ${a*60} N load with ${segments} vertical rope segments of equal tension. Find rope tension.`,a*60/segments,' N',`The ${segments} supporting tensions add to the load: ${segments}T = ${a*60}. Divide the load by the supporting segment count. Neglect rope weight and friction.`,[a*60*segments]);
  if (mode === 1) add('pulley-v2','Pulleys',`An ideal moving load is supported by ${segments} equal-tension vertical rope segments. Each tension is ${a*5} N. Find the supported load.`,a*5*segments,' N',`Add the supporting forces: load = ${segments} × ${a*5} = ${a*5*segments} N. Count supporting segments, not simply pulley wheels.`,[a*5/segments]);
  if (mode === 2) add('pulley-v2','Pulleys',`An ideal pulley lifts a ${a*60} N load by ${b} m using ${segments} supporting rope segments. How much free-end rope must be pulled?`,b*segments,' m',`The ideal distance ratio equals the supporting segment count. Rope distance = ${segments} × load rise ${b} = ${b*segments} m. Force is reduced by the same factor, conserving work.`,[b/segments]);
  const driver = b*10, driven = c*20, inRpm = a*c*10, outRpm = a*b*5;
  if (mode === 0) add('gear-v2','Gears',`A ${driver}-tooth gear at ${inRpm} rpm directly drives a ${driven}-tooth external gear. Find driven speed magnitude.`,outRpm,' rpm',`Teeth × speed match across the mesh. Output speed = ${inRpm} × ${driver}/${driven} = ${outRpm} rpm. External gears reverse direction.`,[inRpm*driven/driver]);
  if (mode === 1) add('gear-v2','Gears',`A ${driver}-tooth driver meshes with a ${driven}-tooth gear rotating at ${outRpm} rpm. Find driver speed magnitude.`,inRpm,' rpm',`Driver speed = driven speed × driven teeth / driver teeth = ${outRpm} × ${driven}/${driver} = ${inRpm} rpm.`,[outRpm*driver/driven]);
  if (mode === 2) add('gear-v2','Gears',`A ${driver}-tooth driver rotates at ${inRpm} rpm. Its directly meshed external gear turns at ${outRpm} rpm. How many teeth does the driven gear have?`,driven,' teeth',`Driver teeth × driver speed = driven teeth × driven speed. Driven teeth = ${driver} × ${inRpm}/${outRpm} = ${driven}.`,[driver*outRpm/inRpm]);
  if (mode === 0) add('work-v2','Work & energy',`A constant ${a*5} N force moves a crate ${b} m along the force. Find the work done by that force.`,a*b*5,' J',`Work = force × distance in the force direction = ${a*5} × ${b} = ${a*b*5} J.`,[a*5/b]);
  if (mode === 1) add('work-v2','Work & energy',`A constant force does ${a*b*5} J of work while a crate moves ${b} m in its direction. Find the force.`,a*5,' N',`Force = work/distance = ${a*b*5}/${b} = ${a*5} N. This assumes the force and displacement are parallel.`,[a*b*b*5]);
  if (mode === 2) add('work-v2','Work & energy',`A ${a*5} N force does ${a*b*5} J of work in its own direction. How far did the object move?`,b,' m',`Distance = work/force = ${a*b*5}/${a*5} = ${b} m. Multiplying by the force returns the stated work.`,[a*a*b*25]);
  if (mode === 0) add('power-v2','Power',`A motor transfers ${a*b*20} J in ${b} s. Find its average power.`,a*20,' W',`Power = energy/time = ${a*b*20}/${b} = ${a*20} J/s, or watts.`,[a*b*b*20]);
  if (mode === 1) add('power-v2','Power',`A motor delivers a constant ${a*20} W for ${b} s. How much energy does it transfer?`,a*b*20,' J',`Energy = power × time = ${a*20} × ${b} = ${a*b*20} J. One watt equals one joule per second.`,[a*20/b]);
  if (mode === 2) add('power-v2','Power',`A motor delivers ${a*b*20} J at constant power ${a*20} W. How long does the transfer take?`,b,' s',`Time = energy/power = ${a*b*20}/${a*20} = ${b} seconds.`,[a*a*b*400]);
  if (mode === 0) add('pressure-v2','Pressure',`A ${a*20} N force acts evenly over ${b} cm². Find pressure in N/cm².`,a*20/b,' N/cm²',`Pressure = force/area = ${a*20}/${b} N/cm². The requested unit uses square centimeters, so do not silently switch to square meters.`,[a*20*b]);
  if (mode === 1) add('pressure-v2','Pressure',`A force of ${a*b*20} N produces pressure ${a*20} N/cm². Find the contact area.`,b,' cm²',`Area = force/pressure = ${a*b*20}/${a*20} = ${b} cm².`,[a*a*b*400]);
  if (mode === 2) add('pressure-v2','Pressure',`A piston experiences pressure ${a*20} N/cm² over ${b} cm². Find the force.`,a*b*20,' N',`Force = pressure × area = ${a*20} × ${b} = ${a*b*20} N. The area units cancel.`,[a*20/b]);
  if (mode === 0) add('hydraulic-v2','Hydraulics',`An ideal hydraulic input piston of area ${b} cm² is pushed with ${a*10} N. Output area is ${b*c} cm². Find output force.`,a*c*10,' N',`Equal transmitted pressure gives F₂ = F₁A₂/A₁ = ${a*10} × ${b*c}/${b} = ${a*c*10} N. Real losses are neglected.`,[a*10/c]);
  if (mode === 1) add('hydraulic-v2','Hydraulics',`An ideal hydraulic output piston of area ${b*c} cm² exerts ${a*c*10} N. Input area is ${b} cm². Find input force.`,a*10,' N',`Equal pressures give input force = output force × input area / output area = ${a*c*10} × ${b}/${b*c} = ${a*10} N.`,[a*c*c*10]);
  if (mode === 2) add('hydraulic-v2','Hydraulics',`An ideal hydraulic input piston has area ${b} cm² and force ${a*10} N. Output force is ${a*c*10} N. Find the output area.`,b*c,' cm²',`Output area = input area × output force / input force = ${b} × ${a*c*10}/${a*10} = ${b*c} cm².`,[b/c]);
  if (mode === 0) add('gas-v2','Gases',`At constant temperature, an ideal gas at ${a*100} kPa occupies ${b} L. It expands to ${2*b} L. Find new absolute pressure.`,a*50,' kPa',`Boyle's law keeps PV constant. P₂ = ${a*100} × ${b}/${2*b} = ${a*50} kPa. Doubling volume halves absolute pressure.`,[a*200]);
  if (mode === 1) add('gas-v2','Gases',`An ideal gas expands isothermally from ${b} L to ${2*b} L. Its final absolute pressure is ${a*50} kPa. Find initial absolute pressure.`,a*100,' kPa',`From P₁V₁ = P₂V₂, initial pressure = ${a*50} × ${2*b}/${b} = ${a*100} kPa.`,[a*25]);
  if (mode === 2) add('gas-v2','Gases',`At constant temperature, an ideal gas starts at ${a*100} kPa and ${b} L. Its absolute pressure falls to ${a*50} kPa. Find final volume.`,2*b,' L',`V₂ = P₁V₁/P₂ = ${a*100} × ${b}/${a*50} = ${2*b} L. Halving pressure doubles volume for the fixed amount of gas.`,[b/2]);
  if (mode === 0) add('ohm-v2','Electricity',`A ${a*b} V source powers a ${b} Ω resistor. Find current.`,a,' A',`Ohm's law is V = IR. Current = voltage/resistance = ${a*b}/${b} = ${a} A.`,[a*b*b]);
  if (mode === 1) add('ohm-v2','Electricity',`A ${b} Ω resistor carries ${a} A. Find its voltage drop.`,a*b,' V',`Use V = IR: ${a} A × ${b} Ω = ${a*b} V.`,[a/b]);
  if (mode === 2) add('ohm-v2','Electricity',`A resistor carries ${a} A when ${a*b} V is applied. Find resistance.`,b,' Ω',`Rearrange V = IR to R = V/I. Divide ${a*b} V by ${a} A to obtain ${b} Ω.`,[a*a*b]);
  if (mode === 0) add('series-v2','Series circuits',`Resistors ${a} Ω, ${b} Ω, and ${c} Ω are in series. Find total resistance.`,a+b+c,' Ω',`Series resistances add directly: ${a} + ${b} + ${c} = ${a+b+c} Ω.`,[1/(1/a+1/b+1/c)]);
  if (mode === 1) add('series-v2','Series circuits',`Three series resistors total ${a+b+c} Ω. Two have resistances ${b} Ω and ${c} Ω. Find the third.`,a,' Ω',`Subtract known series resistances from the total: ${a+b+c} − ${b} − ${c} = ${a} Ω.`,[a+2*(b+c)]);
  if (mode === 2) add('series-v2','Series circuits',`A ${c*(a+b)} V ideal source powers ${a} Ω and ${b} Ω in series. Find total current.`,c,' A',`Total resistance is ${a+b} Ω. Current = ${c*(a+b)}/${a+b} = ${c} A, shared by both series resistors.`,[c*(a+b)/(a*b)]);
  if (mode === 0) add('parallel-v2','Parallel circuits',`${b} identical ${a*b} Ω resistors are connected in parallel. Find equivalent resistance.`,a,' Ω',`For n equal parallel resistors, equivalent resistance is R/n. Divide ${a*b} Ω by ${b} to obtain ${a} Ω.`,[a*b*b]);
  if (mode === 1) add('parallel-v2','Parallel circuits',`Two resistors, ${2*a} Ω and ${2*b} Ω, are in parallel. Find equivalent resistance.`,2*a*b/(a+b),' Ω',`For two parallel resistors, R = R₁R₂/(R₁+R₂). Substitute (${2*a} × ${2*b})/(${2*a}+${2*b}) = ${2*a*b}/${a+b} Ω. The result is below either branch resistance.`,[2*a+2*b]);
  if (mode === 2) add('parallel-v2','Parallel circuits',`A ${a*6} V source powers parallel branches of ${b} Ω and ${c} Ω. Find total current.`,a*6/b+a*6/c,' A',`Each branch sees the full ${a*6} V. Branch currents are ${a*6}/${b} A and ${a*6}/${c} A. Add them for total current, using unrounded branch values.`,[a*6/(b+c)]);
  if (mode === 0) add('buoyancy-v2','Buoyancy',`A floating object in equilibrium displaces ${a} kg of water. Use g = 10 m/s². Find its weight.`,a*10,' N',`Displaced water weighs ${a} × 10 = ${a*10} N. Buoyant force equals this displaced-fluid weight and balances the floating object's weight.`,[a]);
  if (mode === 1) add('buoyancy-v2','Buoyancy',`An object of weight ${a*10} N floats at rest in water. Use g = 10 m/s². What mass of water does it displace?`,a,' kg',`Buoyant force must balance ${a*10} N. Since displaced-fluid weight is mass × 10, its mass is ${a*10}/10 = ${a} kg.`,[a*100]);
  if (mode === 2) add('buoyancy-v2','Buoyancy',`A submerged object has weight ${a*30} N and buoyant force ${a*20} N. Neglect other forces at release. Find the magnitude of its net downward force.`,a*10,' N',`Weight acts down and buoyancy up. Subtract the opposing forces: ${a*30} − ${a*20} = ${a*10} N downward.`,[a*50]);
  if (mode === 0) add('flow-v2','Fluids',`Steady incompressible flow enters a pipe of area ${2*b} cm² at ${a} m/s. The pipe narrows to ${b} cm². Find exit speed.`,a*2,' m/s',`Continuity gives A₁v₁ = A₂v₂. Exit speed = ${2*b} × ${a}/${b} = ${2*a} m/s. Matching area units cancel.`,[a/2]);
  if (mode === 1) add('flow-v2','Fluids',`Steady incompressible flow exits a ${b} cm² section at ${2*a} m/s. Its inlet area is ${2*b} cm². Find inlet speed.`,a,' m/s',`Inlet speed = exit area × exit speed / inlet area = ${b} × ${2*a}/${2*b} = ${a} m/s.`,[a*4]);
  if (mode === 2) add('flow-v2','Fluids',`An incompressible steady flow has inlet area ${2*b} cm² and speed ${a} m/s. Exit speed is ${2*a} m/s. Find exit area.`,b,' cm²',`Continuity requires exit area = inlet area × inlet speed / exit speed = ${2*b} × ${a}/${2*a} = ${b} cm².`,[4*b]);
}
const readingSettings = [
  ['coastal laboratory','sample processing','samples'],['training center','course scheduling','sessions'],
  ['repair depot','repair scheduling','repairs'],['harbor office','delivery processing','deliveries'],
  ['weather station','report preparation','reports'],['public archive','document digitization','documents'],
  ['supply warehouse','order processing','orders'],['survey office','map preparation','maps'],
  ['equipment workshop','equipment testing','devices'],['transport terminal','departure scheduling','departures']
];
const readingNames = ['Alex','Morgan','Sam','Jordan','Casey'];
function readingVariant(family, variant, topic, passage, prompt, options, correct, explanation, model) {
  const id = `v2-reading-${family}-${variant}`;
  const answer = options[correct];
  expanded.push({id,s:1,topic,family:`v2-reading-${family}`,variation:'Passage reasoning',
    q:passage+'\n\n'+prompt,...placeChoices(id,answer,options.filter((_,i)=>i!==correct)),
    e:`Supported answer: ${answer}\n${explanation}`,readingModel:model});
}
for(let v=0;v<50;v++) {
  const [site,work,objects]=readingSettings[v%readingSettings.length];
  const name=readingNames[Math.floor(v/10)], sample=12+v, first=25+v, second=first-5-v%4;
  const period=3+v%7;
  const add=(family,topic,text,prompt,options,key,why,model)=>readingVariant(family,v,topic,text,prompt,options,key,why,model);
  add('necessary','Necessary conditions',
    `A ${site} uses a written rule for access to a restricted records room: only staff who have completed the records course may enter without an escort. ${name} entered the room without an escort in compliance with that rule. The course is open to staff with several different jobs, and completion does not assign a person to work in the room. During this ${period}-week reporting period, the supervisor recorded compliant visits but did not list the duties of every visitor. The report did not say that every person who completed the course entered the room or that completing the course was sufficient for every other kind of access.`,
    'Which conclusion must follow?',
    [`${name} completed the records course.`,`Everyone who completed the course entered the room.`,`${name} works in the room every day.`,`${name} teaches the records course.`],0,
    'Compliant unescorted entry requires course completion, so the requirement applies to this visitor. The reverse implication is not stated. Neither job assignment nor teaching follows from having completed the course.',{kind:'implication',premise:'entry',required:'course',observed:'entry',conclusion:'course'});
  add('contrapositive','Conditional reasoning',
    `At a ${site}, the trial procedure states that whenever the backup system is running, its status light is on. The rule is assumed to hold throughout the observations. During observation ${sample}, ${name} recorded that the status light was off. A separate log describes routine ${work}, but it contains no additional information about the backup system at that moment. The passage gives no exception to the light rule and reports no equipment fault. It also does not say that the light can be on only when the backup system is running; other conditions may turn it on.`,
    'What can be concluded about the recorded moment?',
    ['The backup system was not running.','The backup system was running.','The light was broken.','The backup system never runs.'],0,
    'Use the contrapositive: running implies light on, so light off implies not running at that moment. A fault and a claim about all times are unstated. The converse is not licensed.',{kind:'contrapositive',premise:'running',required:'light',observedFalse:'light',conclusionFalse:'running'});
  add('some-all','Quantifiers',
    `A ${site} compiled a ${period}-week review of its staff. Some members of the ${name} team were assigned as mentors. Every mentor had completed the briefing course before taking that role. Other staff roles were described in separate records that were not part of this review. The reviewer did not count how many team members were mentors, say that all course graduates became mentors, or claim that only mentors took the course. The review was intended to document the minimum qualifications of assigned mentors, rather than to describe every qualification held by everyone on the team.`,
    'Which statement is necessarily supported?',
    [`Some members of the ${name} team completed the briefing course.`,`All members of the ${name} team were mentors.`,'Everyone who completed the course became a mentor.','No nonmentor completed the course.'],0,
    'At least one team member is a mentor, and every mentor completed the course. Therefore at least one team member completed it. The passage does not establish all team members, a converse rule, or an exclusion of other course attendees.',{kind:'some-all'});
  add('cause','Causal limits',
    `A ${site} changed its process for ${work}. In the ${period} weeks after a new checklist was introduced, the average queue fell from ${first} entries to ${second}. Staffing increased during the same period, and the incoming workload also changed. The review did not use a comparison group or measure the separate contribution of each change. ${name}, who wrote the report, described the smaller queue as encouraging and recommended continued monitoring. The report did not dismiss the checklist; it cautioned that an improvement observed after several simultaneous changes could not be assigned to one change from these observations alone.`,
    'Which interpretation stays within the evidence?',
    ['The queue fell while several relevant conditions changed.','The checklist alone caused the queue to fall.','The checklist had no effect on the queue.','More staff always causes shorter queues.'],0,
    'The before-and-after observation and simultaneous changes are stated. Without isolating them, neither sole causation nor no effect follows. A universal claim about staffing goes beyond this review.',{kind:'causal-limit'});
  add('comparison','Comparison',
    `A ${site} compared methods A and B for ${work} over ${period} weeks. Method A used ${sample} fewer sheets of paper per batch, while method B required less staff time for each batch. Both methods completed the required task. The team did not assign prices to the paper or staff time and did not calculate total cost. ${name} noted that the preferred choice could depend on the relative value assigned to the two resources. The report described a resource tradeoff rather than identifying one method as universally better. It supplied no evidence that the same difference would hold at every site or for every future workload.`,
    'What cannot be determined from this report?',
    ['Which method had lower total cost.','Which method used less paper per batch.','Whether both methods completed the task.','Which method required less staff time per batch.'],0,
    'Total cost requires information about resource values and quantities that the report does not provide. The paper comparison, time comparison and completion of the task are explicitly stated.',{kind:'comparison-gap'});
  add('sample','Sample scope',
    `A ${site} checked ${sample} ${objects} chosen for an initial review. Every checked item met the stated review standard. Another ${sample+8} items were outside the reviewed group, and no outcome was reported for them. ${name} recommended examining a wider selection before characterizing the entire collection. The report described the checked sample rather than guaranteeing that all existing or future items would satisfy the standard. It did not state that any unchecked item failed, identify a failure rate for the collection, or explain whether the checked group was representative. The successful initial results therefore had a clearly limited scope.`,
    'Which conclusion is established?',
    ['Every item in the checked group met the standard.','All items in the full collection met the standard.','At least one unchecked item failed.','No further review could be useful.'],0,
    'The universal success claim is explicitly limited to the checked group. An unchecked item could pass or fail without contradicting the passage; neither outcome is established for that group.',{kind:'sample-scope'});
  add('purpose','Author purpose',
    `A report for a ${site} describes two approaches to ${work}. It explains how each approach operates, notes one potential benefit and one potential cost of each, and discusses how changing workloads could affect their usefulness. ${name} concludes by recommending a ${period}-week pilot before a permanent choice is made. The report does not announce a selected approach or present results from the proposed pilot. Its practical objective is to help decision makers understand alternatives and decide what evidence to collect next, rather than to defend a choice that has already been adopted or to claim one option is best in every circumstance.`,
    'The primary purpose of the report is to:',
    ['Compare alternatives and recommend testing before choosing.','Announce a permanent decision already made.','Present the completed pilot results.','Prove both approaches are unusable.'],0,
    'The structure compares approaches and ends with a proposed pilot. A selected policy and completed results are expressly absent. Listing costs does not show that both options are unusable.',{kind:'purpose'});
  add('two-conditions','Necessary conditions',
    `A fictional ${site} has a rule for a training exercise: a request can be marked ready only if its form is complete and a reviewer has checked it. Request ${sample}, submitted by ${name}, was marked ready in compliance with the rule. The record does not state whether work on the request started or whether any completed form was later rejected for another reason. A ready label is a recorded status, not a promise of completion by a particular date. The passage supplies the prerequisites for that label but does not say those prerequisites alone are sufficient to ensure that every request receives it.`,
    'What must be true of the request?',
    ['Its form was complete and a reviewer checked it.','Work on it was already finished.','Every complete form was marked ready.','It will be finished by tomorrow.'],0,
    'A compliant ready label requires both stated conditions, so both hold. No rule connects that label to completed work, a deadline, or a guarantee that all complete forms become ready.',{kind:'conjunction'});
  add('definition','Definitions in context',
    `For a ${period}-week analysis at a ${site}, the report defines a late item as one completed after its assigned due date. ${name} completed item ${sample} one day after that item's assigned due date. Another section discusses the causes of delay, but this item was not assigned a cause. The definition does not distinguish short delays from long ones and does not say that late items necessarily failed a quality check. Its purpose is to provide a consistent timing category for the analysis. The report does not establish that a particular category of staff, equipment fault, or level of effort explains this item’s timing.`,
    'Under the report’s stated definition, which conclusion follows?',
    ['The item is classified as late.','The item failed a quality check.','The delay was caused by faulty equipment.','The staff member did not make an effort.'],0,
    'Completion after the assigned due date satisfies the report’s definition of late. The cause of delay and quality of the completed item are separate issues for which no result is supplied.',{kind:'definition'});
  add('sequence','Sequence & evidence',
    `At a ${site}, the ${name} group recorded three stages for a new ${work} process. The form was drafted first. A review meeting occurred ${period} days after the draft was finished. A pilot began only after that review meeting had ended. The report supplies the sequence but does not say that the review approved every feature, how long the pilot lasted, or whether the process was ultimately adopted. It also does not equate an event happening after a meeting with that meeting being the sole cause of the event. The stated schedule is sufficient to place the three recorded stages in order.`,
    'Which order is supported?',
    ['Draft, then review meeting, then pilot.','Pilot, then draft, then review meeting.','Review meeting, then pilot, then draft.','Draft and pilot began at the same time.'],0,
    'The review follows completion of the draft, and the pilot begins only after the review has ended. Those two relations give draft → review → pilot. Approval, causation and eventual adoption are not established.',{kind:'sequence'});
  add('generalization','Evidence gaps',
    `A ${site} tried a new procedure for ${work} during ${period} quiet shifts. The procedure met the timing target in those shifts. Busy shifts were not included, and the review supplied no results under higher workloads. ${name} recommended testing during busy periods before extending the timing claim to them. The recommendation did not declare the procedure unsuitable for busy shifts; it recognized that the initial observations came from a narrower setting. Nor did the review claim that quiet-shift performance predicts the outcome under every possible workload or that a future busy-shift trial was certain to succeed or fail.`,
    'Which statement is supported?',
    ['The reported trial does not establish timing performance on busy shifts.','The procedure is certain to fail on busy shifts.','The procedure meets the target under every workload.','No quiet shift met the target.'],0,
    'The observed setting was quiet shifts only. Missing busy-shift evidence leaves that performance open; it is neither proven successful nor proven unsuccessful. The last choice contradicts the reported quiet-shift result.',{kind:'generalization-gap'});
  add('counterexample','Scope of claims',
    `A ${site} tracked ${objects} over ${period} weeks. Of ${first} recorded items, ${second} met the timing target and ${first-second} did not. ${name} emphasized that the report described this set of observations and did not identify a cause for every outcome. The report neither guaranteed future performance nor stated that the observations represented all other sites. A summary claiming that every recorded item met the target would therefore conflict with the recorded exceptions, even though most of the items in this particular set did meet it. The distinction between most and all matters when writing the summary.`,
    'Which proposed summary contradicts the report?',
    ['Every recorded item met the timing target.','Some recorded items did not meet the timing target.','Some recorded items met the timing target.','The report did not explain the cause of every outcome.'],0,
    `The ${first-second} recorded exceptions directly refute “every.” Both the met and unmet groups are nonempty, and the passage explicitly limits its causal explanation. Most is not equivalent to all.`,{kind:'counterexample',total:first,met:second});
}

export const expansionSummary = {
  numericFamilies: 36, numericalVariants: 2160,
  readingFamilies: 12, readingVariants: 600,
  note: 'Original parameterized practice, including repeated reasoning patterns; not official exam items.'
};

// Rotate through subjects and families before reusing a family in a session.
export function selectPracticeQuestions(pool, count, random = Math.random) {
  const shuffled = input => {
    const copy = [...input];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const groups = new Map();
  for (const question of pool) {
    if (!groups.has(question.s)) groups.set(question.s, new Map());
    const families = groups.get(question.s);
    const key = question.family || question.topic || 'Fundamentals';
    if (!families.has(key)) families.set(key, []);
    families.get(key).push(question);
  }
  const subjects = shuffled([...groups.values()].map(families => ({
    queues: shuffled([...families.values()].map(shuffled)), cursor: 0
  })));
  const selected = [];
  while (selected.length < Math.min(count, pool.length)) {
    let added = false;
    for (const subject of subjects) {
      subject.queues = subject.queues.filter(queue => queue.length);
      if (!subject.queues.length) continue;
      subject.cursor %= subject.queues.length;
      selected.push(subject.queues[subject.cursor].pop());
      subject.cursor++;
      added = true;
      if (selected.length === Math.min(count, pool.length)) break;
    }
    if (!added) break;
  }
  return selected;
}

// Supplemental coverage: algebra/geometry/data and broader introductory physics.
export const supplemental=[];
function supplement(s,family,v,topic,prompt,value,unit,explanation,p,extra={}) {
  numeric(s,family,v,topic,prompt,value,unit,explanation,p);
  const question=expanded.pop();
  supplemental.push({...question,...extra});
}
for(let v=0;v<24;v++) {
  const mode=v%3,a=2+Math.floor(v/3),b=2+(v*7)%9,c=3+(v*11)%8,d=1+v%5;
  const p={mode,a,b,c,d};
  const math=(f,t,q,n,u,e,extra)=>supplement(0,f,v,t,q,n,u,e,p,extra);
  const mech=(f,t,q,n,u,e,extra)=>supplement(2,f,v,t,q,n,u,e,p,extra);
  const inequalities=[
    [`Complete the equivalent inequality: x + ${b} > ${a+b} becomes x > __.`,a,`Subtract ${b} from both sides. The direction stays unchanged, so x > ${a}. The number ${a} is the boundary and is not included.`],
    [`Complete the equivalent inequality: −${b}x < −${a*b} becomes x > __.`,a,`Divide both sides by −${b}. Dividing by a negative reverses the inequality, producing x > ${a}.`],
    [`Complete the equivalent inequality: ${b}x + ${c} ≤ ${a*b+c} becomes x ≤ __.`,a,`Subtract ${c}: ${b}x ≤ ${a*b}. Divide by positive ${b}; the inequality stays ≤, giving x ≤ ${a}. The boundary is included.`]
  ][mode];math('inequality-supp','Inequalities',inequalities[0],inequalities[1],'',inequalities[2]);
  const quadratic=[
    [`Find the larger real root of x² − ${a+b}x + ${a*b} = 0.`,Math.max(a,b),`Factor as (x − ${a})(x − ${b}) = 0. The roots are ${a} and ${b}; choose the larger, ${Math.max(a,b)}.`],
    [`Find the smaller real root of x² − ${a+b}x + ${a*b} = 0.`,Math.min(a,b),`Factor as (x − ${a})(x − ${b}) = 0. Each factor can equal zero, giving roots ${a} and ${b}. The smaller is ${Math.min(a,b)}.`],
    [`Find the positive real root of x² + (${b-a})x − ${a*b} = 0.`,a,`Factor as (x − ${a})(x + ${b}) = 0. The roots are ${a} and −${b}; the positive root is ${a}.`]
  ][mode];math('quadratic-supp','Quadratics',quadratic[0],quadratic[1],'',quadratic[2]);
  const factoring=[
    [`Expand (x + ${a})(x + ${b}). What is the coefficient of x?`,a+b,`Multiply each term: x² + ${b}x + ${a}x + ${a*b}. Combining the linear terms gives coefficient ${a+b}.`],
    [`Expand (x + ${a})(x + ${b}). What is the constant term?`,a*b,`The term without x is the product of the constants: ${a} × ${b} = ${a*b}. The complete expansion is x² + ${a+b}x + ${a*b}.`],
    [`Expand (x + ${a})². What is the coefficient of x?`,2*a,`Use (x + a)² = x² + 2ax + a². Here the two cross terms are each ${a}x, so the x coefficient is ${2*a}.`]
  ][mode];math('factoring-supp','Factoring',factoring[0],factoring[1],'',factoring[2]);
  const circle=[
    [`A circle has diameter ${2*a} cm. Find its area in multiples of π.`,a*a,'π cm²',`Radius is half diameter, so r = ${a} cm. Area = πr² = ${a*a}π cm². Do not square the diameter.`],
    [`A circle has radius ${a} cm. Find its circumference in multiples of π.`,2*a,'π cm',`Circumference = 2πr = 2π × ${a} = ${2*a}π cm. This is a length, not an area.`],
    [`A circle has circumference ${2*a}π cm. Find its radius.`,a,' cm',`Set 2πr = ${2*a}π. Divide both sides by 2π to obtain r = ${a} cm.`]
  ][mode];math('circle-supp','Circles',circle[0],circle[1],circle[2],circle[3]);
  const surface=[
    [`Find the total surface area of a rectangular box with dimensions ${a} cm, ${b} cm and ${c} cm.`,2*(a*b+a*c+b*c),' cm²',`There are three pairs of equal faces. Add 2(lw + lh + wh) = 2(${a*b} + ${a*c} + ${b*c}) = ${2*(a*b+a*c+b*c)} cm².`],
    [`A cube has edge length ${a} m. Find its total surface area.`,6*a*a,' m²',`Each of six faces has area ${a}² = ${a*a} m². Multiply by six to obtain ${6*a*a} m². Volume would use a cube, not six squares.`],
    [`A closed cylinder has radius ${a} cm and height ${b} cm. Find its total surface area in multiples of π.`,2*a*(a+b),'π cm²',`Add both circular ends and the curved side: 2πr² + 2πrh = 2π(${a*a}) + 2π(${a*b}) = ${2*a*(a+b)}π cm².`]
  ][mode];math('surface-supp','Surface area',surface[0],surface[1],surface[2],surface[3]);
  const rows=[['Monday',a+b],['Tuesday',2*a+b],['Wednesday',a+2*b]];
  const tablePrompts=[`A team of ${a} staff recorded the deliveries in the table. How many deliveries were recorded in total?`,`A team of ${a} staff recorded the deliveries in the table. Find the mean daily count.`,`A team of ${a} staff recorded the deliveries in the table. How many more were recorded Tuesday than Monday?`];
  const tableAnswers=[4*(a+b),4*(a+b)/3,a];
  const tableSolutions=[`Add all three counts: ${a+b} + ${2*a+b} + ${a+2*b} = ${4*(a+b)} deliveries.`,`The three daily counts sum to ${4*(a+b)}. Divide by three days, not the number of staff, to find the mean.`,`Compare the requested rows only: Tuesday ${2*a+b} minus Monday ${a+b} equals ${a}.`];
  math('table-supp','Tables & data',tablePrompts[mode],tableAnswers[mode],'',tableSolutions[mode],{table:{caption:'Recorded deliveries',headers:['Day','Deliveries'],rows}});
  const polynomial=[
    [`Evaluate 2x² − ${b}x + ${c} when x = ${a}.`,2*a*a-b*a+c,`Substitute x = ${a}: 2(${a})² − ${b}(${a}) + ${c}. Square first, then multiply and combine: ${2*a*a} − ${b*a} + ${c} = ${2*a*a-b*a+c}.`],
    [`Expand (x + ${a})(x − ${a}). What is its constant term?`,-a*a,`The middle terms cancel. This is a difference of squares: x² − ${a*a}. Therefore the constant coefficient is −${a*a}.`],
    [`Solve x² − ${a*a} = 0. What is the nonnegative root?`,a,`Factor the difference of squares: (x − ${a})(x + ${a}) = 0. The roots are ${a} and −${a}; the nonnegative root is ${a}.`]
  ][mode];math('polynomial-supp','Polynomials',polynomial[0],polynomial[1],'',polynomial[2]);
  const compound=[
    [`A $${20*a} price rises 10% and then falls 10%. Find the final price.`,20*a*.99,`Multiply successive scale factors: ${20*a} × 1.10 × 0.90 = ${20*a*.99}. Equal percentage rises and falls do not cancel because their bases differ.`],
    [`A $${20*a} price falls ${d*5}% and then rises ${d*5}%. Find the final price.`,20*a*(1-(d*.05)**2),`Apply both factors to the changing price: ${20*a}(1 + ${d*.05})(1 − ${d*.05}) = ${20*a}(1 − ${(d*.05)**2}). Round only the final amount.`],
    [`Find the simple interest on $${100*a} at ${b}% per year for ${c} years.`,a*b*c,`For simple interest, I = Prt. Thus I = ${100*a} × ${b}/100 × ${c} = ${a*b*c}. This asks for interest only, not principal plus interest, and does not compound.`]
  ][mode];math('compound-supp','Percent changes & interest',compound[0],compound[1],' dollars',compound[2]);
  const scaled=[
    [`Convert ${a} m² to cm².`,a*10000,' cm²',`Because 1 m = 100 cm, 1 m² = 100² = 10,000 cm². Multiply ${a} by 10,000, not 100.`],
    [`Convert ${a*10000} cm² to m².`,a,' m²',`There are 10,000 cm² in 1 m². Divide ${a*10000} by 10,000 to obtain ${a} m².`],
    [`Convert ${a} m³ to liters.`,a*1000,' L',`One cubic meter contains 1,000 liters. Multiply ${a} by 1,000 to get ${a*1000} L. Cubic and linear conversion factors differ.`]
  ][mode];math('scaled-units-supp','Unit conversion',scaled[0],scaled[1],scaled[2],scaled[3]);
  const momentum=[
    [`A ${a} kg cart moves at ${b} m/s. Find momentum magnitude.`,a*b,' kg·m/s',`Momentum is mass × velocity. Its magnitude is ${a} × ${b} = ${a*b} kg·m/s.`],
    [`A ${a} kg cart has momentum magnitude ${a*b} kg·m/s. Find its speed.`,b,' m/s',`From p = mv, speed = momentum/mass = ${a*b}/${a} = ${b} m/s.`],
    [`A ${a} kg cart moving at ${c} m/s sticks to a stationary ${b} kg cart. Neglect external horizontal impulse. Find their shared final speed.`,a*c/(a+b),' m/s',`Conserve horizontal momentum: initial = ${a} × ${c}; final = (${a}+${b})v. Therefore v = ${a*c}/${a+b} m/s. Kinetic energy need not be conserved in a sticking collision.`]
  ][mode];mech('momentum-supp','Momentum',momentum[0],momentum[1],momentum[2],momentum[3]);
  const friction=[
    [`A sliding surface has kinetic friction coefficient ${d/10} and normal force ${100*a} N. Find friction magnitude.`,10*a*d,' N',`Kinetic friction = coefficient × normal force = ${d/10} × ${100*a} = ${10*a*d} N, opposing sliding.`],
    [`A ${20*a} N horizontal push meets ${5*a} N of opposing friction. Find net forward force.`,15*a,' N',`Opposing forces subtract: ${20*a} − ${5*a} = ${15*a} N forward. Use this net force, not the push alone, for acceleration.`],
    [`Kinetic friction is ${a*d} N and normal force is ${10*a} N. Find the friction coefficient.`,d/10,'',`Rearrange F = μN to μ = F/N = ${a*d}/${10*a} = ${d/10}. The coefficient has no unit.`]
  ][mode];mech('friction-supp','Friction',friction[0],friction[1],friction[2],friction[3]);
  const heat=[
    [`A ${a} kg sample has specific heat 400 J/(kg·K). Its temperature increases by ${b} K. Find heat absorbed, assuming no losses.`,400*a*b,' J',`Use Q = mcΔT. Multiply ${a} × 400 × ${b} to obtain ${400*a*b} J. A temperature change in kelvin has the same size as a change in Celsius degrees.`],
    [`A ${a} kg sample with specific heat 400 J/(kg·K) absorbs ${400*a*b} J with no losses. Find its temperature increase.`,b,' K',`Rearrange Q = mcΔT: ΔT = Q/(mc) = ${400*a*b}/(${a} × 400) = ${b} K.`],
    [`A rod is ${a} m long and has linear expansion coefficient 0.00001 per °C. Its temperature rises by ${10*b} °C. Find its length increase in millimeters.`,a*b/10,' mm',`Expansion ΔL = αLΔT = 0.00001 × ${a} × ${10*b} meters. Multiply by 1,000 to convert meters to millimeters, giving ${a*b/10} mm.`]
  ][mode];mech('heat-supp','Heat & expansion',heat[0],heat[1],heat[2],heat[3]);
  const incline=[
    [`An ideal frictionless ramp is ${a*b} m long and rises ${a} m. Find the force along the ramp needed to move a ${100*c} N load steadily upward.`,100*c/b,' N',`Ideal input work equals weight × rise. Force × ${a*b} = ${100*c} × ${a}. Divide by ramp length to obtain the required force.`],
    [`A ${100*c} N load rises ${a} m along an ideal ramp of length ${a*b} m. Find its increase in gravitational potential energy.`,100*a*c,' J',`Gravitational potential energy gained equals weight × vertical rise = ${100*c} × ${a} = ${100*a*c} J. Use vertical rise, not ramp length.`],
    [`A machine raises a ${100*a} N load by ${b} m using ${100*a*b*(d+1)} J of input work. Find its efficiency as a percentage.`,100/(d+1),'%',`Useful output = ${100*a} × ${b} = ${100*a*b} J. Efficiency = useful output/input × 100 = 100/${d+1}%. Real losses make this less than 100%.`]
  ][mode];mech('incline-supp','Inclined planes & efficiency',incline[0],incline[1],incline[2],incline[3]);
  const circuit=[
    [`A ${12*c} V ideal source and ${a} Ω resistor are in a single series path. The switch in that path is open. Find current.`,0,' A',`An open switch breaks the only conducting path. In the ideal circuit no steady current flows, regardless of the resistor value.`],
    [`A ${12*c} V ideal source supplies parallel branches R1 = ${a} Ω and R2 = ${b} Ω. The R2 branch switch is open; R1 remains connected. Find total current.`,12*c/a,' A',`The open R2 branch carries zero current. R1 still has the full ${12*c} V, so total current is ${12*c}/${a} A.`],
    [`A ${12*c} V ideal source supplies parallel branches R1 = ${a} Ω and R2 = ${b} Ω. Both branch switches are closed. Find total current.`,12*c/a+12*c/b,' A',`Both branches see the source voltage. Add their currents: ${12*c}/${a} + ${12*c}/${b} A. Use unrounded values for the sum.`]
  ][mode];mech('switch-supp','Switches & circuits',circuit[0],circuit[1],circuit[2],circuit[3]);
  const balance=[
    [`Point masses of ${a} kg and ${b} kg lie at x = 0 m and x = ${c} m. Find their center-of-mass coordinate.`,b*c/(a+b),' m',`Use the mass-weighted average: x = (${a} × 0 + ${b} × ${c})/(${a}+${b}) = ${b*c}/${a+b} m, between the two positions.`],
    [`Two equal ${a} kg masses lie at x = ${b} m and x = ${b+2*c} m. Find their center-of-mass coordinate.`,b+c,' m',`Equal masses have their center of mass at the midpoint: (${b} + ${b+2*c})/2 = ${b+c} m.`],
    [`A weightless beam of length ${c} m is supported at both ends. A ${100*a} N load acts one-quarter of the way from the left end. Find the right support's upward force.`,25*a,' N',`Take moments about the left end: right force × ${c} = ${100*a} × (${c}/4). Thus right force = ${25*a} N. The left support carries the remaining ${75*a} N.`]
  ][mode];mech('balance-supp','Center of gravity & supports',balance[0],balance[1],balance[2],balance[3]);
}
