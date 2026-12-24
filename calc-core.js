
(function(g){'use strict';
let ANGLE='DEG';const toRad=x=>ANGLE==='DEG'?x*Math.PI/180:ANGLE==='GRAD'?x*Math.PI/200:x,fromRad=x=>ANGLE==='DEG'?x*180/Math.PI:ANGLE==='GRAD'?x*200/Math.PI:x;
const F={sin:x=>Math.sin(toRad(x)),cos:x=>Math.cos(toRad(x)),tan:x=>Math.tan(toRad(x)),asin:x=>fromRad(Math.asin(x)),acos:x=>fromRad(Math.acos(x)),atan:x=>fromRad(Math.atan(x)),sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,asinh:Math.asinh,acosh:Math.acosh,atanh:Math.atanh,ln:Math.log,log:Math.log10,log2:Math.log2,sqrt:Math.sqrt,cbrt:Math.cbrt,abs:Math.abs,exp:Math.exp,floor:Math.floor,ceil:Math.ceil,round:Math.round};
function tokenize(s){s=s.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/π/g,'pi');let t=[],i=0;while(i<s.length){let c=s[i];if(/\s/.test(c)){i++;continue}if(/[0-9.]/.test(c)){let j=i;while(j<s.length&&/[0-9.]/.test(s[j]))j++;t.push({t:'n',v:parseFloat(s.slice(i,j))});i=j;continue}if(/[a-z]/i.test(c)){let j=i;while(j<s.length&&/[a-z0-9]/i.test(s[j]))j++;t.push({t:'id',v:s.slice(i,j).toLowerCase()});i=j;continue}if('+-*/^%(),!'.includes(c)){t.push({t:c});i++;continue}throw new Error('Bad character '+c)}return t}
function evaluate(expr,vars={}){let toks=tokenize(expr),p=0,steps=[];const peek=()=>toks[p],eat=x=>{if(peek()&&peek().t===x){p++;return true}return false};
function parseExpr(){let v=parseTerm();while(peek()&&(peek().t==='+'||peek().t==='-')){let op=toks[p++].t,r=parseTerm(),old=v;v=op==='+'?v+r:v-r;steps.push(`${fmt(old)} ${op} ${fmt(r)} = ${fmt(v)}`)}return v}
function parseTerm(){let v=parsePow();while(peek()&&(peek().t==='*'||peek().t==='/'||peek().t==='%')){let op=toks[p++].t,r=parsePow(),old=v;if(op==='/'&&r===0)throw new Error('Cannot divide by zero');v=op==='*'?v*r:op==='/'?v/r:v%r;steps.push(`${fmt(old)} ${op} ${fmt(r)} = ${fmt(v)}`)}return v}
function parsePow(){let v=parseUnary();if(eat('^')){let r=parsePow(),old=v;v=Math.pow(v,r);steps.push(`${fmt(old)} ^ ${fmt(r)} = ${fmt(v)}`)}return v}
function parseUnary(){if(eat('-'))return -parseUnary();if(eat('+'))return parseUnary();return parsePost()}
function parsePost(){let v=parseAtom();while(eat('!')){v=factorial(v);steps.push(`factorial = ${fmt(v)}`)}return v}
function parseAtom(){let tk=toks[p++];if(!tk)throw new Error('Incomplete');if(tk.t==='n')return tk.v;if(tk.t==='('){let v=parseExpr();if(!eat(')'))throw new Error('Missing )');return v}if(tk.t==='id'){if(tk.v==='pi')return Math.PI;if(tk.v==='e')return Math.E;if(tk.v==='ans')return vars.ans||0;if(CONST[tk.v]!=null)return CONST[tk.v];if(tk.v in vars)return vars[tk.v];if(F[tk.v]||F2[tk.v]){if(!eat('('))throw new Error(tk.v+' needs (');let args=[parseExpr()];while(eat(','))args.push(parseExpr());if(!eat(')'))throw new Error('Missing )');let v=F2[tk.v]?F2[tk.v](...args):F[tk.v](args[0]);steps.push(`${tk.v}(${args.map(fmt).join(', ')}) = ${fmt(v)}`);return v}throw new Error('Unknown '+tk.v)}throw new Error('Unexpected '+tk.t)}
let v=parseExpr();if(p<toks.length)throw new Error('Extra input');if(!isFinite(v))throw new Error('Result is not finite');return{value:v,steps}}
function factorial(n){if(n<0||!Number.isInteger(n))throw new Error('Factorial needs whole number ≥0');let r=1;for(let i=2;i<=n;i++)r*=i;return r}
function fmt(n){if(Object.is(n,-0))n=0;return String(Math.round(n*1e10)/1e10)}

const CONST={c:299792458,g:9.80665,h:6.62607015e-34,na:6.02214076e23,kb:1.380649e-23,me:9.1093837e-31,mp:1.67262192e-27,au:149597870700,ly:9460730472580800,pc:3.0856775814913673e16,atm:101325,r:8.314462618,phi:(1+Math.sqrt(5))/2};
function gcd(a,b){a=Math.abs(Math.trunc(a));b=Math.abs(Math.trunc(b));while(b)[a,b]=[b,a%b];return a}
function nCr(n,r){if(r<0||r>n)return 0;return factorial(n)/(factorial(r)*factorial(n-r))}
function nPr(n,r){if(r<0||r>n)return 0;return factorial(n)/factorial(n-r)}
const F2={logb:(x,b)=>Math.log(x)/Math.log(b),ncr:nCr,npr:nPr,gcd:(a,b)=>gcd(a,b),lcm:(a,b)=>Math.abs(a*b)/gcd(a,b),min:Math.min,max:Math.max,mod:(a,b)=>((a%b)+b)%b,root:(x,n)=>Math.pow(x,1/n),hypot:Math.hypot};
function setAngle(m){ANGLE=m;return ANGLE}function getAngle(){return ANGLE}
function toFraction(x,maxD=10000){let sign=x<0?-1:1;x=Math.abs(x);let a=Math.floor(x),h1=a,h2=1,k1=1,k2=0,frac=x-a;while(frac>1e-10&&k1<=maxD){let inv=1/frac,t=Math.floor(inv),h=t*h1+h2,k=t*k1+k2;if(k>maxD)break;h2=h1;h1=h;k2=k1;k1=k;frac=inv-t}return{n:sign*h1,d:k1,text:(sign*h1)+'/'+k1}}
function eng(x){if(!x)return'0';let e=Math.floor(Math.log10(Math.abs(x))/3)*3;return (x/10**e).toPrecision(6).replace(/\.?0+$/,'')+'×10^'+e}
function stats(a){let n=a.length,sum=a.reduce((s,v)=>s+v,0),mean=sum/n,sorted=[...a].sort((x,y)=>x-y),med=n%2?sorted[(n-1)/2]:(sorted[n/2-1]+sorted[n/2])/2,variance=a.reduce((s,v)=>s+(v-mean)**2,0)/n;return{n,sum,mean,median:med,min:sorted[0],max:sorted[n-1],range:sorted[n-1]-sorted[0],sd:Math.sqrt(variance),variance,q1:sorted[Math.floor((n-1)/4)],q3:sorted[Math.ceil(3*(n-1)/4)]}}
function solveQuadratic(a,b,c){let d=b*b-4*a*c;if(d<0)return{discriminant:d,complex:true,real:-b/(2*a),imag:Math.sqrt(-d)/(2*a)};return{discriminant:d,x1:(-b+Math.sqrt(d))/(2*a),x2:(-b-Math.sqrt(d))/(2*a)}}
function solveLinear2(a,b,c,d,e,f){let det=a*e-b*d;if(!det)throw new Error('No unique solution');return{x:(c*e-b*f)/det,y:(a*f-c*d)/det}}
function table(expr,start,end,step){let out=[];for(let x=start;x<=end+1e-12;x+=step)out.push([+x.toFixed(10),evaluate(expr,{x}).value]);return out}
function derivative(expr,x,h=1e-6){let old=ANGLE;ANGLE='RAD';try{return (evaluate(expr,{x:x+h}).value-evaluate(expr,{x:x-h}).value)/(2*h)}finally{ANGLE=old}}
function integral(expr,a,b,n=1000){let old=ANGLE;ANGLE='RAD';try{if(n%2)n++;let h=(b-a)/n,s=evaluate(expr,{x:a}).value+evaluate(expr,{x:b}).value;for(let i=1;i<n;i++)s+=(i%2?4:2)*evaluate(expr,{x:a+i*h}).value;return s*h/3}finally{ANGLE=old}}
function polar(x,y){return{r:Math.hypot(x,y),theta:fromRad(Math.atan2(y,x))}}
function rect(r,th){let a=toRad(th);return{x:r*Math.cos(a),y:r*Math.sin(a)}}
function dms(x){let d=Math.trunc(x),m=Math.trunc(Math.abs(x-d)*60),s=(Math.abs(x-d)*60-m)*60;return{d,m,s:+s.toFixed(4),text:`${d}° ${m}' ${s.toFixed(2)}"`}}
const RATES_DATE='24 December 2026';
const RATES={NGN:1398.91711,USD:1,GBP:0.784152,EUR:0.936496,GHS:12.045815,KES:130.175028,ZAR:17.792883,CAD:1.436984,AUD:1.538821,JPY:161.81486,CNY:6.711443,INR:92.913407,AED:3.6725,CHF:0.865858,XOF:614.300256,EGP:53.897434,MAD:10.310874,BRL:5.652547};
function validRates(r){if(!r||typeof r!=='object')return null;let out={USD:1};Object.keys(RATES).forEach(c=>{let v=Number(r[c]);if(Number.isFinite(v)&&v>0)out[c]=v});return out.NGN&&Object.keys(out).length>=10?out:null}
function parseErRates(j){if(!j||j.result!=='success')throw new Error('ExchangeRate-API not usable');let rates=validRates(j.rates);if(!rates)throw new Error('ExchangeRate-API rates incomplete');return{rates,source:'ExchangeRate-API',sourceUpdatedUtc:j.time_last_update_utc||null,nextUpdateUtc:j.time_next_update_utc||null}}
function parseFrankRates(j){if(!Array.isArray(j))throw new Error('Frankfurter not usable');let raw={USD:1},date=null;j.forEach(row=>{if(row&&row.base==='USD'&&row.quote in RATES){raw[row.quote]=row.rate;if(row.quote==='NGN')date=row.date||date}});let rates=validRates(raw);if(!rates)throw new Error('Frankfurter rates incomplete');return{rates,source:'Frankfurter (central banks)',sourceUpdatedUtc:date,nextUpdateUtc:null}}
function mergeRates(er,frank){if(!er&&!frank)throw new Error('Rate sources unavailable');let rates=Object.assign({},frank?frank.rates:{},er?er.rates:{}),primary=er||frank;return{rates,source:er&&frank?'ExchangeRate-API + Frankfurter fill':primary.source,sourceUpdatedUtc:primary.sourceUpdatedUtc,nextUpdateUtc:primary.nextUpdateUtc||null}}
function convertCurrency(amount,from,to,rates=RATES){if(!(from in rates)||!(to in rates))throw new Error('Unknown currency');return amount/rates[from]*rates[to]}
const UNITS={length:{m:1,km:1000,cm:.01,mm:.001,mi:1609.344,yd:.9144,ft:.3048,in:.0254},weight:{kg:1,g:.001,lb:.453592,oz:.0283495,t:1000},temp:{C:1,F:1,K:1},data:{B:1,KB:1024,MB:1048576,GB:1073741824,TB:1099511627776},speed:{'km/h':1,'m/s':3.6,mph:1.60934}};
function convertUnit(v,cat,from,to){if(cat==='temp'){let c=from==='C'?v:from==='F'?(v-32)*5/9:v-273.15;return to==='C'?c:to==='F'?c*9/5+32:c+273.15}let u=UNITS[cat];return v*u[from]/u[to]}
function dateDiff(a,b){return Math.round((new Date(b)-new Date(a))/86400000)}
function bases(n){n=Math.trunc(n);return{hex:n.toString(16).toUpperCase(),dec:String(n),oct:n.toString(8),bin:n.toString(2)}}
function graphPoints(expr,xmin=-10,xmax=10,n=81){let old=ANGLE;ANGLE='RAD';let pts=[];for(let i=0;i<n;i++){let x=xmin+(xmax-xmin)*i/(n-1);try{pts.push([x,evaluate(expr,{x}).value])}catch(e){pts.push([x,null])}}ANGLE=old;return pts}
function evaluateEquation(raw,vars={}){let parts=String(raw).split('=');if(parts.length>2)throw new Error('Only one = in an equation');let lhs=parts[0].trim();if(!lhs)throw new Error('Enter an equation first');let r=evaluate(lhs,vars),steps=r.steps.slice(),note='',rhs=null,equal=null;if(parts.length===2&&parts[1].trim()){let rr=evaluate(parts[1].trim(),vars);rhs=rr.value;steps=steps.concat(rr.steps);equal=Math.abs(r.value-rr.value)<1e-9;steps.push(fmt(r.value)+(equal?' = ':' \u2260 ')+fmt(rr.value));note=equal?' \u2713 equals '+fmt(rr.value):' \u2717 not equal to '+fmt(rr.value)}return{value:r.value,steps,note,rhs,equal}}
g.CalcCore={evaluate,evaluateEquation,fmt,RATES,RATES_DATE,validRates,parseErRates,parseFrankRates,mergeRates,convertCurrency,UNITS,convertUnit,dateDiff,bases,graphPoints,factorial,setAngle,getAngle,toFraction,eng,stats,solveQuadratic,solveLinear2,table,derivative,integral,polar,rect,dms,nCr,nPr,gcd,CONST};
if(typeof module!=='undefined')module.exports=g.CalcCore;
})(typeof window!=='undefined'?window:globalThis);
