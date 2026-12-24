const V=require('../voice.js'),C=require('../calc-core.js'),fs=require('fs');
function eq(a,b,m){if(JSON.stringify(a)!==JSON.stringify(b))throw new Error(m+': '+JSON.stringify(a)+' != '+JSON.stringify(b))}
eq(V.speechKeys('3 * 4 = 12'),['three','times','four','equals','twelve'],'basic');
eq(V.speechKeys('-5 + 3 = -2'),['negative','five','plus','three','equals','negative','two'],'negative');
eq(V.speechKeys('sin(30) = 0.5'),['sine','open_bracket','thirty','close_bracket','equals','zero','point','five'],'func');
eq(V.speechKeys('1000000 / 4 = 250000'),['one','million','divided_by','four','equals','two','hundred','fifty','thousand'],'scale');
eq(V.speechKeys('5 ≠ 6'),['five','not_equals','six'],'neq');
if(V.voiceId!=='avocado_v2:vdc_31875')throw new Error('voice id');
// every key the parser can emit for sample workings has an Isaac clip; no generic TTS in UI
const clips=new Set([...fs.readFileSync(__dirname+'/../voice-clips.js','utf8').matchAll(/"([a-z_0-9]+)":/g)].map(m=>m[1]));
['2+3*4','sin(30)+sqrt(16)','logb(8,2)','10%3','2^10','5!','1/4','123456789+1'].forEach(e=>{
  C.evaluate(e).steps.forEach(st=>V.speechKeys(st).forEach(k=>{if(!clips.has(k))throw new Error('missing clip '+k+' for '+st)}))});
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
if(html.includes('speechSynthesis'))throw new Error('generic speechSynthesis still present');
if(!html.includes('Neutralino.window.setFullScreen')||!html.includes('exitFullScreen'))throw new Error('native fullscreen missing');
if(!html.includes('id="insertEq"')||!html.includes('insertEquals()'))throw new Error('insert equals button missing');
// manually entered = in equation
let r=C.evaluateEquation('2+3=');eq(r.value,5,'trailing =');eq(r.equal,null,'trailing equal null');
r=C.evaluateEquation('2+3=5');eq(r.value,5,'eq value');eq(r.equal,true,'eq true');
r=C.evaluateEquation('2+3=6');eq(r.equal,false,'eq false');if(!r.steps.join(' ').includes('≠'))throw new Error('neq step');
try{C.evaluateEquation('1=1=1');throw new Error('double = accepted')}catch(e){if(!/Only one/.test(e.message))throw e}
eq(C.evaluateEquation('3*4').value,12,'plain still works');
console.log('voice + fullscreen + insert-equals tests pass ('+clips.size+' Isaac clips)');
