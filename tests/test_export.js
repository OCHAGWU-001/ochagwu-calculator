const E=require('../export.js'),fs=require('fs'),{execSync}=require('child_process');
const steps=['3 * 4 = 12','12 + 12 = 24'],hist=['2+3=5 = 5 ✓ equals 5','3*4+12 = 24'];
const pdf=E.buildPdf('OCHAGWU Calculator — Tape',steps,hist);
if(Buffer.from(pdf.slice(0,5)).toString()!=='%PDF-')throw new Error('pdf magic');
if(!Buffer.from(pdf).toString().includes('3 * 4 = 12'))throw new Error('pdf content');
fs.writeFileSync('/tmp/tape-test.pdf',pdf);
for(const [name,bytes,inner] of [['docx',E.buildDocx('Tape',steps,hist),'word/document.xml'],['xlsx',E.buildXlsx('Tape',steps,hist),'xl/worksheets/sheet1.xml']]){
  if(bytes[0]!==0x50||bytes[1]!==0x4b)throw new Error(name+' zip magic');
  fs.writeFileSync('/tmp/tape-test.'+name,bytes);
  const list=execSync('unzip -l /tmp/tape-test.'+name).toString();
  if(!list.includes(inner))throw new Error(name+' missing '+inner);
  const content=execSync('unzip -p /tmp/tape-test.'+name+' '+inner).toString();
  if(!content.includes('3 * 4 = 12'))throw new Error(name+' content missing working');
  execSync('unzip -t /tmp/tape-test.'+name); // CRC check
}
const r=E.rows(steps,hist); if(r[1][1]!=='2+3=5'||!r[1][2].startsWith('5'))throw new Error('xlsx rows parse '+JSON.stringify(r[1]));
console.log('export PDF/Word/Excel tests pass');
