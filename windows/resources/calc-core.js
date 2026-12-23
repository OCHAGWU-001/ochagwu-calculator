
(function(g){'use strict';
const F={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,ln:Math.log,log:Math.log10,sqrt:Math.sqrt,abs:Math.abs,exp:Math.exp};
function tokenize(s){s=s.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/π/g,'pi');let t=[],i=0;while(i<s.length){let c=s[i];if(/\s/.test(c)){i++;continue}if(/[0-9.]/.test(c)){let j=i;while(j<s.length&&/[0-9.]/.test(s[j]))j++;t.push({t:'n',v:parseFloat(s.slice(i,j))});i=j;continue}if(/[a-z]/i.test(c)){let j=i;while(j<s.length&&/[a-z0-9]/i.test(s[j]))j++;t.push({t:'id',v:s.slice(i,j).toLowerCase()});i=j;continue}if('+-*/^%(),!'.includes(c)){t.push({t:c});i++;continue}throw new Error('Bad character '+c)}return t}
function evaluate(expr,vars={}){let toks=tokenize(expr),p=0,steps=[];const peek=()=>toks[p],eat=x=>{if(peek()&&peek().t===x){p++;return true}return false};
function parseExpr(){let v=parseTerm();while(peek()&&(peek().t==='+'||peek().t==='-')){let op=toks[p++].t,r=parseTerm(),old=v;v=op==='+'?v+r:v-r;steps.push(`${fmt(old)} ${op} ${fmt(r)} = ${fmt(v)}`)}return v}
function parseTerm(){let v=parsePow();while(peek()&&(peek().t==='*'||peek().t==='/'||peek().t==='%')){let op=toks[p++].t,r=parsePow(),old=v;if(op==='/'&&r===0)throw new Error('Cannot divide by zero');v=op==='*'?v*r:op==='/'?v/r:v%r;steps.push(`${fmt(old)} ${op} ${fmt(r)} = ${fmt(v)}`)}return v}
function parsePow(){let v=parseUnary();if(eat('^')){let r=parsePow(),old=v;v=Math.pow(v,r);steps.push(`${fmt(old)} ^ ${fmt(r)} = ${fmt(v)}`)}return v}
function parseUnary(){if(eat('-'))return -parseUnary();if(eat('+'))return parseUnary();return parsePost()}
function parsePost(){let v=parseAtom();while(eat('!')){v=factorial(v);steps.push(`factorial = ${fmt(v)}`)}return v}
function parseAtom(){let tk=toks[p++];if(!tk)throw new Error('Incomplete');if(tk.t==='n')return tk.v;if(tk.t==='('){let v=parseExpr();if(!eat(')'))throw new Error('Missing )');return v}if(tk.t==='id'){if(tk.v==='pi')return Math.PI;if(tk.v==='e')return Math.E;if(tk.v in vars)return vars[tk.v];if(F[tk.v]){if(!eat('('))throw new Error(tk.v+' needs (');let a=parseExpr();if(!eat(')'))throw new Error('Missing )');let v=F[tk.v](a);steps.push(`${tk.v}(${fmt(a)}) = ${fmt(v)}`);return v}throw new Error('Unknown '+tk.v)}throw new Error('Unexpected '+tk.t)}
let v=parseExpr();if(p<toks.length)throw new Error('Extra input');if(!isFinite(v))throw new Error('Result is not finite');return{value:v,steps}}
function factorial(n){if(n<0||!Number.isInteger(n))throw new Error('Factorial needs whole number ≥0');let r=1;for(let i=2;i<=n;i++)r*=i;return r}
function fmt(n){if(Object.is(n,-0))n=0;return String(Math.round(n*1e10)/1e10)}
const RATES={NGN:1550,USD:1,GBP:.79,EUR:.92,GHS:15.2,KES:129,ZAR:18.2,CAD:1.36,AUD:1.52,JPY:155,CNY:7.2,INR:84,AED:3.67,CHF:.88,XOF:600,EGP:48,MAD:10,BRL:5.1};
function convertCurrency(amount,from,to,rates=RATES){if(!(from in rates)||!(to in rates))throw new Error('Unknown currency');return amount/rates[from]*rates[to]}
const UNITS={length:{m:1,km:1000,cm:.01,mm:.001,mi:1609.344,yd:.9144,ft:.3048,in:.0254},weight:{kg:1,g:.001,lb:.453592,oz:.0283495,t:1000},temp:{C:1,F:1,K:1},data:{B:1,KB:1024,MB:1048576,GB:1073741824,TB:1099511627776},speed:{'km/h':1,'m/s':3.6,mph:1.60934}};
function convertUnit(v,cat,from,to){if(cat==='temp'){let c=from==='C'?v:from==='F'?(v-32)*5/9:v-273.15;return to==='C'?c:to==='F'?c*9/5+32:c+273.15}let u=UNITS[cat];return v*u[from]/u[to]}
function dateDiff(a,b){return Math.round((new Date(b)-new Date(a))/86400000)}
function bases(n){n=Math.trunc(n);return{hex:n.toString(16).toUpperCase(),dec:String(n),oct:n.toString(8),bin:n.toString(2)}}
function graphPoints(expr,xmin=-10,xmax=10,n=81){let pts=[];for(let i=0;i<n;i++){let x=xmin+(xmax-xmin)*i/(n-1);try{pts.push([x,evaluate(expr,{x}).value])}catch(e){pts.push([x,null])}}return pts}
g.CalcCore={evaluate,fmt,RATES,convertCurrency,UNITS,convertUnit,dateDiff,bases,graphPoints,factorial};
if(typeof module!=='undefined')module.exports=g.CalcCore;
})(typeof window!=='undefined'?window:globalThis);
