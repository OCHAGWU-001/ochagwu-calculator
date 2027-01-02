const C=require('../calc-core.js');let n=0;function eq(a,b,m){n++;if(Math.abs(a-b)>1e-9)throw new Error(m+' '+a+'!='+b)}
eq(C.evaluate('2+3*4').value,14,'precedence');eq(C.evaluate('(2+3)*4').value,20,'paren');eq(C.evaluate('2^3^2').value,512,'pow');eq(C.evaluate('sqrt(16)+5!').value,124,'fn');eq(C.evaluate('10%3').value,1,'mod');eq(C.evaluate('-5+3').value,-2,'unary');C.setAngle('RAD');eq(C.evaluate('sin(pi/2)').value,1,'sin');C.setAngle('DEG');eq(C.convertCurrency(100,'USD','NGN'),139891.711,'ngn');eq(C.convertCurrency(1398.91711,'NGN','USD'),1,'usd');eq(C.convertUnit(1,'length','km','m'),1000,'km');eq(C.convertUnit(100,'temp','C','F'),212,'temp');eq(C.convertUnit(1,'data','GB','MB'),1024,'gb');eq(C.dateDiff('2026-12-23','2026-12-25'),2,'date');if(C.bases(255).hex!=='FF')throw Error('hex');if(C.graphPoints('x^2').length!==81)throw Error('graph');if(!C.evaluate('2+3*4').steps.length)throw Error('steps');try{C.evaluate('1/0');throw Error('div')}catch(e){n++}
console.log(n+' tests pass');
// v1.1 scientific
C.setAngle('DEG');eq(C.evaluate('sin(30)').value,.5,'deg');eq(C.evaluate('asin(0.5)').value,30,'asin');C.setAngle('RAD');eq(C.evaluate('sin(pi/2)').value,1,'rad');C.setAngle('GRAD');eq(C.evaluate('sin(100)').value,1,'grad');C.setAngle('DEG');
eq(C.evaluate('logb(8,2)').value,3,'logb');eq(C.evaluate('nCr(5,2)').value,10,'ncr');eq(C.evaluate('nPr(5,2)').value,20,'npr');eq(C.evaluate('gcd(12,18)').value,6,'gcd');eq(C.evaluate('sinh(0)').value,0,'sinh');eq(C.evaluate('cbrt(27)').value,3,'cbrt');
if(C.toFraction(.75).text!=='3/4')throw Error('frac');eq(C.stats([1,2,3,4]).mean,2.5,'stats');eq(C.solveQuadratic(1,-5,6).x1,3,'quad');eq(C.solveLinear2(1,1,3,1,-1,1).x,2,'lin');eq(C.table('x^2',0,2,1)[2][1],4,'table');eq(C.derivative('x^2',3),6,'deriv');if(Math.abs(C.integral('x^2',0,1)-1/3)>1e-6)throw Error('integral');eq(C.polar(3,4).r,5,'polar');if(!C.eng(123456).includes('×10^3'))throw Error('eng');
console.log('v1.1 scientific tests pass');
// derivative/integral/graph must restore the user's angle mode, even on error
C.setAngle('DEG');eq(C.derivative('x^2',3),6,'deriv keeps DEG');if(C.getAngle()!=='DEG')throw Error('angle after derivative');
try{C.derivative('sqrt(x)',0);throw Error('deriv should throw')}catch(e){n++;if(C.getAngle()!=='DEG')throw Error('angle leaked after derivative error: '+C.getAngle())}
eq(C.evaluate('sin(30)').value,.5,'sin(30) still degrees after failed derivative');
try{C.integral('sqrt(x)',-1,1);throw Error('integral should throw')}catch(e){n++;if(C.getAngle()!=='DEG')throw Error('angle leaked after integral error')}
// table: step 0 used to loop forever; descending tables returned nothing
try{C.table('x',0,2,0);throw Error('step 0 should throw')}catch(e){n++;if(!/non-zero step/.test(e.message))throw e}
try{C.table('x',0,2,NaN);throw Error('NaN step should throw')}catch(e){n++}
try{C.table('x',0,1,1e-9);throw Error('huge table should throw')}catch(e){n++;if(!/too large/.test(e.message))throw e}
eq(C.table('x^2',2,0,-1).length,3,'descending table rows');eq(C.table('x^2',2,0,-1)[2][1],0,'descending table last value');
eq(C.table('x',0,1,0.25).length,5,'fractional step rows');
console.log('angle-mode restore tests pass');
// odd roots of negatives are real (26 Dec 2026): Math.pow(-8, 1/3) is NaN
eq(C.evaluate('root(-8,3)').value,-2,'cube root of -8');eq(C.evaluate('root(-32,5)').value,-2,'5th root of -32');
eq(C.evaluate('root(-8,-3)').value,-0.5,'negative odd root');eq(C.evaluate('root(16,2)').value,4,'square root unchanged');
try{C.evaluate('root(-16,2)');throw Error('even root of negative should throw')}catch(e){n++;if(!/not finite/.test(e.message))throw e}
console.log('odd-root tests pass, total checks '+n);
// input-length / factorial caps (1 Jan 2027): huge input fails fast, not hangs
try{C.evaluate('1+'.repeat(600)+'1');throw Error('over-long should throw')}catch(e){n++;if(!/too long/.test(e.message))throw e}
try{C.evaluate('1000!');throw Error('huge factorial should throw')}catch(e){n++;if(!/too large/.test(e.message))throw e}
eq(C.evaluate('5!').value,120,'normal factorial intact');
// malformed numbers (2 Jan 2027): 1.2.3 must not silently mean 1.2
try{C.evaluate('1.2.3');throw Error('multi-dot should throw')}catch(e){n++;if(!/Bad number/.test(e.message))throw e}
try{C.evaluate('.+1');throw Error('lone dot should throw')}catch(e){n++;if(!/Bad number/.test(e.message))throw e}
eq(C.evaluate('.5+.5').value,1,'leading-dot decimal intact');
eq(C.evaluate('1.25*4').value,5,'normal decimal intact');
console.log('input-cap tests pass, total checks '+n);
